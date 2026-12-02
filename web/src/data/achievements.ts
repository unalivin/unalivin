import type {
   Achievement,
   Certification,
   CodingPlatformStats,
   LearningBadge,
} from "@/types";
import achievementsData from "../../data/achievements.json";

export const getCertifications = (): Certification[] =>
   achievementsData.certifications as Certification[];
const learningBadges = achievementsData.learning_badges ?? [];
export const getLearningBadges = (): LearningBadge[] =>
   learningBadges as LearningBadge[];
export const getAchievements = (): Achievement[] =>
   achievementsData.achievements as Achievement[];
export const getCodingPlatformStats = (): CodingPlatformStats =>
   (achievementsData.coding_platform_stats ??
      {}) as unknown as CodingPlatformStats;
