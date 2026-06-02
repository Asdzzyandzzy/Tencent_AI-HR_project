import type { GrowthArchive, GrowthMapRecord, GrowthPath, MentorFeedback, Milestone, NewcomerProfile } from "./types";
import { assessGrowthRisk } from "./risk";
import cloudbase from "@cloudbase/js-sdk";

// ==================== localStorage Keys ====================
const PROFILE_KEY = "growthQuest.profile";
const PROFILES_LIST_KEY = "growthQuest.profilesList";
const PLANS_LIST_KEY = "growthQuest.plansList";
const FEEDBACK_KEY = "growthQuest.mentorFeedbacks";
const GROWTH_MAPS_KEY = "growthQuest.growthMaps";
const STORAGE_MODE_KEY = "growthQuest.storageMode";

// ==================== Helpers ====================
function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && Boolean(window.sessionStorage);
}

type StorageMode = "cloud" | "local" | "unknown";

function getStoredMode(): StorageMode {
  if (canUseLocalStorage()) {
    const mode = localStorage.getItem(STORAGE_MODE_KEY);
    if (mode === "cloud" || mode === "local") return mode;
  }
  return "unknown";
}

function setStorageMode(mode: StorageMode) {
  if (canUseLocalStorage()) {
    localStorage.setItem(STORAGE_MODE_KEY, mode);
  }
}

// ==================== CloudBase SDK（顶层导入，避免动态import问题） ====================
let _app: ReturnType<typeof cloudbase.init> | null = null;
let _db: ReturnType<ReturnType<typeof cloudbase.init>["database"]> | null = null;
let _initDone = false;
let _initOk = false;

function isCloudBaseConfigured(): boolean {
  if (typeof window === "undefined") return false;
  return process.env.NEXT_PUBLIC_USE_CLOUDBASE === "true" && Boolean(process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID);
}

async function initCloudBase(): Promise<boolean> {
  if (_initDone) return _initOk;
  _initDone = true;

  if (!isCloudBaseConfigured()) {
    console.log("[CloudBase] 环境变量未配置 CloudBase，跳过初始化");
    return false;
  }

  const envId = process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID!;
  console.log("[CloudBase] 🔄 正在初始化，环境ID:", envId);

  try {
    // Step 1: 初始化 app
    const app = cloudbase.init({
      env: envId,
    });
    console.log("[CloudBase] ✅ app.init() 成功");

    // Step 2: 匿名登录
    const auth = app.auth({ persistence: "local" });
    console.log("[CloudBase] 正在匿名登录...");
    await auth.anonymousAuthProvider().signIn();
    console.log("[CloudBase] ✅ 匿名登录成功");

    // Step 3: 获取数据库引用
    const db = app.database();
    console.log("[CloudBase] ✅ 获取数据库引用成功");

    _app = app;
    _db = db;
    _initOk = true;
    setStorageMode("cloud");
    console.log("[CloudBase] 🎉 CloudBase 初始化完成！环境:", envId);
    return true;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[CloudBase] ❌ 初始化失败:", msg);
    console.error("[CloudBase] 完整错误:", err);
    _initOk = false;
    setStorageMode("local");
    return false;
  }
}

function getDb() {
  return _db;
}

export function isCloudBaseAvailable(): boolean {
  return _initOk;
}

// ==================== 本地存储辅助函数 ====================

function saveProfilesToLocal(profiles: Array<NewcomerProfile & { id: string; createdAt: string; updatedAt: string }>) {
  if (!canUseLocalStorage()) return;
  localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(profiles));
  if (profiles.length > 0) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles[0]));
  } else {
    localStorage.removeItem(PROFILE_KEY);
  }
}

function loadProfilesFromLocal(): Array<NewcomerProfile & { id: string; createdAt: string; updatedAt: string }> {
  if (!canUseLocalStorage()) return [];
  const rawList = localStorage.getItem(PROFILES_LIST_KEY);
  if (rawList) {
    try {
      const list = JSON.parse(rawList);
      if (Array.isArray(list) && list.length > 0) return list;
    } catch { /* ignore */ }
  }
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return [];
  try {
    return [JSON.parse(raw)];
  } catch {
    return [];
  }
}

function savePlansToLocal(plans: Array<GrowthPath & { createdAt: string; updatedAt: string }>) {
  if (!canUseLocalStorage()) return;
  localStorage.setItem(PLANS_LIST_KEY, JSON.stringify(plans));
  if (plans.length === 0 && canUseSessionStorage()) {
    sessionStorage.removeItem("growthPath");
  }
}

function loadPlansFromLocal(): Array<GrowthPath & { createdAt: string; updatedAt: string }> {
  if (!canUseLocalStorage()) return [];
  const rawList = localStorage.getItem(PLANS_LIST_KEY);
  if (rawList) {
    try {
      const list = JSON.parse(rawList);
      if (Array.isArray(list) && list.length > 0) return list;
    } catch { /* ignore */ }
  }
  return [];
}

function normalizeMilestones(milestones: Milestone[]): Milestone[] {
  return milestones
    .map((item, index) => ({
      ...item,
      id: item.id || `milestone-${item.day}-${index}-${item.title.slice(0, 12)}`,
    }))
    .sort((a, b) => a.day - b.day);
}

function loadGrowthMapsFromLocal(): GrowthMapRecord[] {
  if (!canUseLocalStorage()) return [];
  const raw = localStorage.getItem(GROWTH_MAPS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      milestones: normalizeMilestones(item.milestones || []),
    })) as GrowthMapRecord[];
  } catch {
    return [];
  }
}

function saveGrowthMapsToLocal(maps: GrowthMapRecord[]) {
  if (!canUseLocalStorage()) return;
  localStorage.setItem(GROWTH_MAPS_KEY, JSON.stringify(maps));
}

// ==================== User Profile ====================

export async function saveUserProfile(profile: NewcomerProfile & { id?: string }): Promise<void> {
  const now = new Date().toISOString();
  const id = profile.id || `profile-${Date.now()}`;
  const doc = { ...profile, id, createdAt: now, updatedAt: now };

  console.log("[Storage] 📝 开始保存画像:", doc.name, "id:", id);

  // 始终保存到 localStorage
  if (canUseLocalStorage()) {
    const existing = loadProfilesFromLocal();
    const idx = existing.findIndex(p => p.name === profile.name);
    if (idx >= 0) {
      existing[idx] = doc;
    } else {
      existing.unshift(doc);
    }
    saveProfilesToLocal(existing);
    console.log("[Storage] 💾 已保存到本地 localStorage，共", existing.length, "条");
  }

  // CloudBase 写入
  const ok = await initCloudBase();
  if (!ok) {
    console.warn("[CloudBase] ⚠️ 云端未连接，仅保存到本地");
    return;
  }

  try {
    const db = getDb()!;
    const collection = db.collection("user_profiles");

    // 查找同名记录
    const existingResult = await collection.where({ name: profile.name }).get();
    const existingData = existingResult?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
    console.log("[CloudBase] 查询现有画像:", existingData?.length || 0, "条");

    if (existingData && existingData.length > 0) {
      const existingId = existingData[0]._id;
      await collection.doc(existingId).update({ ...doc, updatedAt: now });
      console.log("[CloudBase] ✅ 画像已更新到云端, _id:", existingId);
    } else {
      const addResult = await collection.add(doc as Record<string, unknown>);
      console.log("[CloudBase] ✅ 画像已新增到云端, 结果:", JSON.stringify(addResult));
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[CloudBase] ❌ 画像云端保存失败:", msg);
    console.error("[CloudBase] 完整错误:", err);
  }
}

export async function getUserProfiles(): Promise<(NewcomerProfile & { id: string; createdAt: string; updatedAt: string })[]> {
  console.log("[Storage] 🔍 开始加载画像列表...");

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("user_profiles");
      const result = await collection.orderBy("createdAt", "desc").get();
      const data = result?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      console.log("[CloudBase] 查询画像结果:", data?.length || 0, "条");

      if (data && data.length > 0) {
        const profiles = data.map((item) => {
          const { _id, ...rest } = item;
          return { ...rest, id: (rest.id as string) || _id } as NewcomerProfile & { id: string; createdAt: string; updatedAt: string };
        });
        console.log(`[CloudBase] ✅ 从云端加载了 ${profiles.length} 条画像记录`);
        saveProfilesToLocal(profiles);
        return profiles;
      }
      console.log("[CloudBase] 云端无画像数据，回退本地");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 读取画像列表失败:", msg);
      console.error("[CloudBase] 完整错误:", err);
    }
  }

  const localProfiles = loadProfilesFromLocal();
  console.log("[Storage] 📂 从本地加载了", localProfiles.length, "条画像");
  return localProfiles;
}

export async function getLatestUserProfile(): Promise<(NewcomerProfile & { id: string; createdAt: string; updatedAt: string }) | null> {
  const profiles = await getUserProfiles();
  return profiles.length > 0 ? profiles[0] : null;
}

export async function deleteUserProfile(id: string): Promise<boolean> {
  console.log("[Storage] 🗑️ 删除画像:", id);
  let cloudDeleted = false;
  let localDeleted = false;

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("user_profiles");
      const allDocs = await collection.get();
      const data = allDocs?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data) {
        for (const doc of data) {
          if (doc.id === id || doc._id === id) {
            await collection.doc(doc._id).remove();
            cloudDeleted = true;
            console.log("[CloudBase] ✅ 已从云端删除画像:", doc._id);
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 删除画像失败:", msg);
    }
  }

  if (canUseLocalStorage()) {
    const existing = loadProfilesFromLocal();
    const filtered = existing.filter(p => p.id !== id);
    saveProfilesToLocal(filtered);
    localDeleted = filtered.length < existing.length;
    if (localDeleted && canUseSessionStorage()) {
      const active = sessionStorage.getItem("newcomerProfile");
      if (active) {
        try {
          const parsed = JSON.parse(active) as NewcomerProfile & { id?: string };
          if (parsed.id === id || existing.some((p) => p.id === id && p.name === parsed.name)) {
            sessionStorage.removeItem("newcomerProfile");
          }
        } catch {
          sessionStorage.removeItem("newcomerProfile");
        }
      }
    }
    console.log("[Storage] 本地删除画像:", localDeleted);
  }

  return cloudDeleted || localDeleted;
}

// ==================== 兼容旧接口 ====================
export function saveProfile(profile: NewcomerProfile): void {
  saveUserProfile(profile).catch(err => console.warn("[Storage] saveProfile 异步保存失败:", err));
}

export function loadProfile(): NewcomerProfile | null {
  if (!canUseLocalStorage()) return null;
  const raw = localStorage.getItem(PROFILE_KEY) || (canUseSessionStorage() ? sessionStorage.getItem("newcomerProfile") : null);
  return raw ? (JSON.parse(raw) as NewcomerProfile) : null;
}

// ==================== Growth Plan ====================

export async function saveGrowthPlan(plan: GrowthPath): Promise<void> {
  const now = new Date().toISOString();
  const profileName = plan.profile?.name || "";
  const doc = { ...plan, profileName, createdAt: plan.generatedAt || now, updatedAt: now };

  console.log("[Storage] 📝 开始保存成长计划:", plan.profile?.name);

  if (canUseLocalStorage()) {
    const existing = loadPlansFromLocal();
    const idx = existing.findIndex(p => (p.profile?.name || "") === profileName);
    if (idx >= 0) {
      existing[idx] = doc;
    } else {
      existing.unshift(doc);
    }
    savePlansToLocal(existing);
    console.log("[Storage] 💾 已保存计划到本地，共", existing.length, "条");
  }

  const ok = await initCloudBase();
  if (!ok) {
    console.warn("[CloudBase] ⚠️ 云端未连接，仅保存到本地");
    return;
  }

  try {
    const db = getDb()!;
    const collection = db.collection("growth_plans");
    const existingResult = await collection.where({ profileName }).get();
    const data = existingResult?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
    console.log("[CloudBase] 查询现有计划:", data?.length || 0, "条");

    if (data && data.length > 0) {
      const existingId = data[0]._id;
      await collection.doc(existingId).update(doc as Record<string, unknown>);
      console.log("[CloudBase] ✅ 成长计划已更新到云端, _id:", existingId);
    } else {
      const addResult = await collection.add(doc as Record<string, unknown>);
      console.log("[CloudBase] ✅ 成长计划已新增到云端, 结果:", JSON.stringify(addResult));
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[CloudBase] ❌ 成长计划云端保存失败:", msg);
    console.error("[CloudBase] 完整错误:", err);
  }
}

export async function getGrowthPlans(): Promise<(GrowthPath & { _id?: string; createdAt: string; updatedAt: string })[]> {
  console.log("[Storage] 🔍 开始加载成长计划列表...");

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("growth_plans");
      const result = await collection.orderBy("createdAt", "desc").get();
      const data = result?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      console.log("[CloudBase] 查询计划结果:", data?.length || 0, "条");

      if (data && data.length > 0) {
        const plans = data.map((item) => {
          const { _id, ...rest } = item;
          return { ...rest, _id } as GrowthPath & { _id?: string; createdAt: string; updatedAt: string };
        });
        console.log(`[CloudBase] ✅ 从云端加载了 ${plans.length} 条成长计划`);
        savePlansToLocal(plans as Array<GrowthPath & { createdAt: string; updatedAt: string }>);
        return plans;
      }
      console.log("[CloudBase] 云端无计划数据，回退本地");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 读取成长计划列表失败:", msg);
      console.error("[CloudBase] 完整错误:", err);
    }
  }

  const localPlans = loadPlansFromLocal();
  console.log("[Storage] 📂 从本地加载了", localPlans.length, "条计划");
  return localPlans;
}

export async function getLatestGrowthPlan(): Promise<(GrowthPath & { _id?: string; createdAt: string; updatedAt: string }) | null> {
  const plans = await getGrowthPlans();
  return plans.length > 0 ? plans[0] : null;
}

export async function deleteGrowthPlan(profileName: string): Promise<boolean> {
  console.log("[Storage] 🗑️ 删除成长计划:", profileName);
  let cloudDeleted = false;
  let localDeleted = false;

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("growth_plans");
      const allDocs = await collection.get();
      const data = allDocs?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data) {
        for (const doc of data) {
          const nestedProfile = doc.profile as { name?: string } | undefined;
          if (doc.profileName === profileName || nestedProfile?.name === profileName) {
            await collection.doc(doc._id).remove();
            cloudDeleted = true;
            console.log("[CloudBase] ✅ 已从云端删除计划:", doc._id);
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 删除计划失败:", msg);
    }
  }

  if (canUseLocalStorage()) {
    const existing = loadPlansFromLocal();
    const filtered = existing.filter(p => (p.profile?.name || "") !== profileName);
    savePlansToLocal(filtered);
    localDeleted = filtered.length < existing.length;
    if (localDeleted && canUseSessionStorage()) {
      const active = sessionStorage.getItem("growthPath");
      if (active) {
        try {
          const parsed = JSON.parse(active) as GrowthPath;
          if (parsed.profile?.name === profileName) {
            sessionStorage.removeItem("growthPath");
          }
        } catch {
          sessionStorage.removeItem("growthPath");
        }
      }
    }
  }

  return cloudDeleted || localDeleted;
}

export async function deleteNewcomerData(profileName: string, profileId: string): Promise<boolean> {
  const profileDeleted = await deleteUserProfile(profileId);
  const planDeleted = await deleteGrowthPlan(profileName);
  let feedbackDeleted = false;
  let growthMapDeleted = false;

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("mentor_feedbacks");
      const allDocs = await collection.get();
      const data = allDocs?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data) {
        for (const doc of data) {
          if (doc.newcomerName === profileName || doc.newcomerId === profileId) {
            await collection.doc(doc._id).remove();
            feedbackDeleted = true;
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 删除关联反馈失败:", msg);
    }

    try {
      const db = getDb()!;
      const collection = db.collection("growth_maps");
      const allDocs = await collection.get();
      const data = allDocs?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data) {
        for (const doc of data) {
          if (doc.profileName === profileName || doc.profileId === profileId) {
            await collection.doc(doc._id).remove();
            growthMapDeleted = true;
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] 删除关联成长地图失败:", msg);
    }
  }

  if (canUseLocalStorage()) {
    const profiles = loadProfilesFromLocal();
    const filteredProfiles = profiles.filter((item) => item.id !== profileId && item.name !== profileName);
    if (filteredProfiles.length < profiles.length) {
      saveProfilesToLocal(filteredProfiles);
    }

    const existing = loadMentorFeedbacksLocal();
    const filtered = existing.filter((item) => item.newcomerName !== profileName && item.newcomerId !== profileId);
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(filtered));
    feedbackDeleted = feedbackDeleted || filtered.length < existing.length;

    const maps = loadGrowthMapsFromLocal();
    const filteredMaps = maps.filter((item) => item.profileName !== profileName && item.profileId !== profileId);
    saveGrowthMapsToLocal(filteredMaps);
    growthMapDeleted = growthMapDeleted || filteredMaps.length < maps.length;
  }

  if (canUseSessionStorage()) {
    const activeProfile = sessionStorage.getItem("newcomerProfile");
    if (activeProfile) {
      try {
        const parsed = JSON.parse(activeProfile) as NewcomerProfile & { id?: string };
        if (parsed.id === profileId || parsed.name === profileName) {
          sessionStorage.removeItem("newcomerProfile");
        }
      } catch {
        sessionStorage.removeItem("newcomerProfile");
      }
    }

    const activePlan = sessionStorage.getItem("growthPath");
    if (activePlan) {
      try {
        const parsed = JSON.parse(activePlan) as GrowthPath;
        if (parsed.profile?.name === profileName) {
          sessionStorage.removeItem("growthPath");
        }
      } catch {
        sessionStorage.removeItem("growthPath");
      }
    }
  }

  return profileDeleted || planDeleted || feedbackDeleted || growthMapDeleted;
}

export function loadGrowthPlan(): GrowthPath | null {
  if (!canUseLocalStorage()) return null;
  const raw = localStorage.getItem(PLANS_LIST_KEY) || (canUseSessionStorage() ? sessionStorage.getItem("growthPath") : null);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed[0] || null : parsed;
  } catch {
    return null;
  }
}

// ==================== Growth Map ====================

export function calculateGrowthMapProgress(milestones: Milestone[]) {
  const totalTasks = milestones.length;
  const completedTasks = milestones.filter((item) => item.status === "completed").length;
  const inProgressTasks = milestones.filter((item) => item.status === "in-progress").length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const sorted = [...milestones].sort((a, b) => a.day - b.day);
  const active = sorted.find((item) => item.status === "in-progress")
    || sorted.find((item) => item.status === "upcoming")
    || sorted[sorted.length - 1];
  const currentDay = active?.day || 1;
  const currentStage =
    currentDay <= 30 ? "新手村 / 认知建模期" :
    currentDay <= 60 ? "协作副本 / 人机协同期" :
    "Boss战 / 独立产出期";

  return { totalTasks, completedTasks, inProgressTasks, progressPercent, currentDay, currentStage };
}

export async function saveGrowthMap(record: GrowthMapRecord): Promise<void> {
  const now = new Date().toISOString();
  const doc: GrowthMapRecord = {
    ...record,
    id: record.id || `growth-map-${record.profileId || Date.now()}`,
    milestones: normalizeMilestones(record.milestones),
    createdAt: record.createdAt || now,
    updatedAt: now,
  };

  if (canUseLocalStorage()) {
    const existing = loadGrowthMapsFromLocal();
    const idx = existing.findIndex((item) => item.profileId === doc.profileId || item.profileName === doc.profileName);
    if (idx >= 0) {
      existing[idx] = doc;
    } else {
      existing.unshift(doc);
    }
    saveGrowthMapsToLocal(existing);
  }

  const ok = await initCloudBase();
  if (!ok) return;

  try {
    const db = getDb()!;
    const collection = db.collection("growth_maps");
    const existingResult = await collection.where({ profileId: doc.profileId }).get();
    const data = existingResult?.data as Array<Record<string, unknown> & { _id: string }> | undefined;

    if (data && data.length > 0) {
      await collection.doc(data[0]._id).update(doc as unknown as Record<string, unknown>);
    } else {
      await collection.add(doc as unknown as Record<string, unknown>);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[CloudBase] 成长地图云端保存失败，已保留本地数据:", msg);
  }
}

export async function getGrowthMaps(): Promise<GrowthMapRecord[]> {
  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const result = await db.collection("growth_maps").orderBy("updatedAt", "desc").get();
      const data = result?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data && data.length > 0) {
        const maps = data.map((item) => {
          const { _id, ...rest } = item;
          return {
            ...rest,
            id: (rest.id as string) || _id,
            milestones: normalizeMilestones((rest.milestones as Milestone[]) || []),
          } as GrowthMapRecord;
        });
        saveGrowthMapsToLocal(maps);
        return maps;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] 成长地图云端读取失败，回退本地:", msg);
    }
  }

  return loadGrowthMapsFromLocal();
}

export async function getGrowthMapByProfile(
  profileId: string,
  profileName: string,
  seedMilestones: Milestone[] = []
): Promise<GrowthMapRecord> {
  const maps = await getGrowthMaps();
  const existing = maps.find((item) => item.profileId === profileId || item.profileName === profileName);
  if (existing) {
    return { ...existing, milestones: normalizeMilestones(existing.milestones) };
  }

  const now = new Date().toISOString();
  const created: GrowthMapRecord = {
    id: `growth-map-${profileId || Date.now()}`,
    profileId,
    profileName,
    milestones: normalizeMilestones(seedMilestones),
    createdAt: now,
    updatedAt: now,
  };
  await saveGrowthMap(created);
  return created;
}

// ==================== Mentor Feedback ====================

export async function saveMentorFeedback(feedback: MentorFeedback): Promise<MentorFeedback[]> {
  const now = new Date().toISOString();
  const doc = { ...feedback, createdAt: feedback.createdAt || now, updatedAt: now };

  console.log("[Storage] 📝 开始保存导师反馈:", feedback.newcomerName);

  let localAll: MentorFeedback[] = [];
  if (canUseLocalStorage()) {
    localAll = [doc, ...loadMentorFeedbacksLocal()];
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(localAll));
    console.log("[Storage] 💾 已保存反馈到本地，共", localAll.length, "条");
  }

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("mentor_feedbacks");
      const addResult = await collection.add(doc as Record<string, unknown>);
      console.log("[CloudBase] ✅ 导师反馈已新增到云端, 结果:", JSON.stringify(addResult));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 导师反馈云端保存失败:", msg);
      console.error("[CloudBase] 完整错误:", err);
    }
  } else {
    console.warn("[CloudBase] ⚠️ 云端未连接，仅保存到本地");
  }

  return localAll;
}

function loadMentorFeedbacksLocal(): MentorFeedback[] {
  if (!canUseLocalStorage()) return [];
  const raw = localStorage.getItem(FEEDBACK_KEY);
  return raw ? (JSON.parse(raw) as MentorFeedback[]) : [];
}

export async function getMentorFeedbacks(planId?: string): Promise<(MentorFeedback & { _id?: string })[]> {
  console.log("[Storage] 🔍 开始加载导师反馈...");

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("mentor_feedbacks");
      let result;
      if (planId) {
        result = await collection.where({ planId }).orderBy("createdAt", "desc").get();
      } else {
        result = await collection.orderBy("createdAt", "desc").get();
      }
      const data = result?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      console.log("[CloudBase] 查询反馈结果:", data?.length || 0, "条");

      if (data && data.length > 0) {
        const feedbacks = data.map((item) => {
          const { _id, ...rest } = item;
          return { ...rest, _id } as MentorFeedback & { _id?: string };
        });
        console.log(`[CloudBase] ✅ 从云端加载了 ${feedbacks.length} 条导师反馈`);
        if (canUseLocalStorage()) {
          localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedbacks));
        }
        return feedbacks;
      }
      console.log("[CloudBase] 云端无反馈数据，回退本地");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 读取导师反馈列表失败:", msg);
      console.error("[CloudBase] 完整错误:", err);
    }
  }

  const local = loadMentorFeedbacksLocal();
  console.log("[Storage] 📂 从本地加载了", local.length, "条反馈");
  return local;
}

export async function deleteMentorFeedback(feedbackId: string): Promise<boolean> {
  console.log("[Storage] 🗑️ 删除导师反馈:", feedbackId);
  let cloudDeleted = false;
  let localDeleted = false;

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;
      const collection = db.collection("mentor_feedbacks");
      const allDocs = await collection.get();
      const data = allDocs?.data as Array<Record<string, unknown> & { _id: string }> | undefined;
      if (data) {
        for (const doc of data) {
          if (doc.id === feedbackId || doc._id === feedbackId) {
            await collection.doc(doc._id).remove();
            cloudDeleted = true;
            console.log("[CloudBase] ✅ 已从云端删除反馈:", doc._id);
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 删除反馈失败:", msg);
    }
  }

  if (canUseLocalStorage()) {
    const existing = loadMentorFeedbacksLocal();
    const filtered = existing.filter(f => f.id !== feedbackId);
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(filtered));
    localDeleted = filtered.length < existing.length;
  }

  return cloudDeleted || localDeleted;
}

export function loadMentorFeedbacks(): MentorFeedback[] {
  return loadMentorFeedbacksLocal();
}

// ==================== 清空演示数据 ====================

export async function deleteDemoData(): Promise<{ cloud: boolean; local: boolean }> {
  const result = { cloud: false, local: false };

  if (canUseLocalStorage()) {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(PROFILES_LIST_KEY);
    localStorage.removeItem(PLANS_LIST_KEY);
    localStorage.removeItem(FEEDBACK_KEY);
    localStorage.removeItem(GROWTH_MAPS_KEY);
    setStorageMode("unknown");
    result.local = true;
  }

  if (canUseSessionStorage()) {
    sessionStorage.removeItem("newcomerProfile");
    sessionStorage.removeItem("growthPath");
  }

  const ok = await initCloudBase();
  if (ok) {
    try {
      const db = getDb()!;

      const profilesRes = await db.collection("user_profiles").get();
      const profileData = profilesRes?.data as Array<{ _id: string }> | undefined;
      if (profileData) {
        for (const doc of profileData) {
          await db.collection("user_profiles").doc(doc._id).remove();
        }
      }

      const plansRes = await db.collection("growth_plans").get();
      const planData = plansRes?.data as Array<{ _id: string }> | undefined;
      if (planData) {
        for (const doc of planData) {
          await db.collection("growth_plans").doc(doc._id).remove();
        }
      }

      const feedbacksRes = await db.collection("mentor_feedbacks").get();
      const fbData = feedbacksRes?.data as Array<{ _id: string }> | undefined;
      if (fbData) {
        for (const doc of fbData) {
          await db.collection("mentor_feedbacks").doc(doc._id).remove();
        }
      }

      const mapsRes = await db.collection("growth_maps").get();
      const mapData = mapsRes?.data as Array<{ _id: string }> | undefined;
      if (mapData) {
        for (const doc of mapData) {
          await db.collection("growth_maps").doc(doc._id).remove();
        }
      }

      result.cloud = true;
      console.log("[CloudBase] ✅ 云端演示数据已清空");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[CloudBase] ❌ 云端数据清空失败:", msg);
    }
  }

  return result;
}

// ==================== Build Archive ====================

export function buildArchive(): GrowthArchive | null {
  const profile = loadProfile();
  if (!profile) return null;
  const latestPlan = loadGrowthPlan() || undefined;
  const mentorFeedbacks = loadMentorFeedbacksLocal().filter((f) => f.newcomerName === profile.name);
  const localMap = loadGrowthMapsFromLocal().find((item) => item.profileName === profile.name || item.profileId === (profile as NewcomerProfile & { id?: string }).id);
  const mapProgress = calculateGrowthMapProgress(localMap?.milestones || []);
  const completionRate = mapProgress.progressPercent;
  const risk = assessGrowthRisk({ profile, completionRate, mentorFeedbacks });

  return {
    profile,
    latestPlan,
    currentStage: mapProgress.currentStage,
    risk,
    mentorFeedbacks,
    trajectory: [
      { date: new Date().toLocaleDateString("zh-CN"), event: "画像创建", detail: "完成新人画像与90天目标定义。" },
      ...(latestPlan
        ? [{ date: new Date(latestPlan.generatedAt).toLocaleDateString("zh-CN"), event: "生成成长副本", detail: `${latestPlan.plan.length}个阶段路径已生成。` }]
        : []),
      ...(localMap
        ? [{ date: new Date(localMap.updatedAt).toLocaleDateString("zh-CN"), event: "成长地图更新", detail: `已完成 ${mapProgress.completedTasks}/${mapProgress.totalTasks} 项任务，当前 ${mapProgress.currentStage}。` }]
        : []),
      ...mentorFeedbacks.slice(0, 3).map((f) => ({
        date: new Date(f.createdAt).toLocaleDateString("zh-CN"),
        event: "导师反馈",
        detail: f.content.slice(0, 48),
      })),
    ],
  };
}

export async function buildArchiveAsync(): Promise<GrowthArchive | null> {
  const profile = await getLatestUserProfile();
  if (!profile) {
    return buildArchive();
  }

  const latestPlan = await getLatestGrowthPlan();
  const mentorFeedbacks = await getMentorFeedbacks();
  const filteredFeedbacks = mentorFeedbacks.filter((f) => f.newcomerName === profile.name);
  const profileMap = await getGrowthMapByProfile(profile.id, profile.name, []);
  const mapProgress = calculateGrowthMapProgress(profileMap.milestones || []);
  const completionRate = mapProgress.progressPercent;
  const risk = assessGrowthRisk({ profile, completionRate, mentorFeedbacks: filteredFeedbacks as MentorFeedback[] });

  return {
    profile,
    latestPlan: latestPlan || undefined,
    currentStage: mapProgress.currentStage,
    risk,
    mentorFeedbacks: filteredFeedbacks as MentorFeedback[],
    trajectory: [
      { date: profile.createdAt ? new Date(profile.createdAt).toLocaleDateString("zh-CN") : new Date().toLocaleDateString("zh-CN"), event: "画像创建", detail: "完成新人画像与90天目标定义。" },
      ...(latestPlan
        ? [{ date: new Date(latestPlan.generatedAt).toLocaleDateString("zh-CN"), event: "生成成长副本", detail: `${latestPlan.plan.length}个阶段路径已生成。` }]
        : []),
      ...(profileMap
        ? [{ date: new Date(profileMap.updatedAt).toLocaleDateString("zh-CN"), event: "成长地图更新", detail: `已完成 ${mapProgress.completedTasks}/${mapProgress.totalTasks} 项任务，当前 ${mapProgress.currentStage}。` }]
        : []),
      ...filteredFeedbacks.slice(0, 3).map((f) => ({
        date: new Date(f.createdAt).toLocaleDateString("zh-CN"),
        event: "导师反馈",
        detail: f.content.slice(0, 48),
      })),
    ],
  };
}

// ==================== 存储状态导出 ====================
export function getCurrentStorageMode(): StorageMode {
  if (isCloudBaseAvailable()) return "cloud";
  const mode = getStoredMode();
  return mode === "unknown" ? "local" : mode;
}
