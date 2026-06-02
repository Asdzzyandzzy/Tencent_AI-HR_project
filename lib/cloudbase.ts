export {
  saveUserProfile,
  getUserProfiles,
  saveGrowthPlan,
  getGrowthPlans,
  saveGrowthMap,
  getGrowthMaps,
  getGrowthMapByProfile,
  calculateGrowthMapProgress,
  saveMentorFeedback,
  getMentorFeedbacks,
  deleteNewcomerData,
  getCurrentStorageMode,
  isCloudBaseAvailable,
} from "./storage";

export const cloudbaseCollections = {
  userProfiles: "user_profiles",
  growthPlans: "growth_plans",
  growthMaps: "growth_maps",
  mentorFeedbacks: "mentor_feedbacks",
} as const;
