import { z } from "zod";

// First-time onboarding questionnaire (Phase 5). Screen 1 is required (it
// drives every downstream calculation); everything else is optional/skippable
// and editable later from Profile/Settings. Enum string values mirror the
// text CHECK constraints in prisma/migrations/0013_onboarding.sql.

// ---------------------------------------------------------------------------
// Option sets + human labels (single source of truth for the wizard + editors)
// ---------------------------------------------------------------------------
export const PRIMARY_GOALS = [
  "LOSE_FAT",
  "BUILD_MUSCLE",
  "IMPROVE_PERFORMANCE",
  "GENERAL_HEALTH",
  "RECOVERY_REHAB",
  "MAINTAIN",
] as const;
export type PrimaryGoal = (typeof PRIMARY_GOALS)[number];

export const PRIMARY_GOAL_LABELS: Record<PrimaryGoal, string> = {
  LOSE_FAT: "Lose fat",
  BUILD_MUSCLE: "Build muscle",
  IMPROVE_PERFORMANCE: "Improve performance",
  GENERAL_HEALTH: "General health & longevity",
  RECOVERY_REHAB: "Recovery or rehab",
  MAINTAIN: "Maintain current",
};

// Goals that involve a target bodyweight — the wizard shows the target weight
// field when any of these is selected.
export const WEIGHT_CHANGE_GOALS: PrimaryGoal[] = ["LOSE_FAT", "BUILD_MUSCLE"];

export function anyWeightChangeGoal(goals: PrimaryGoal[]): boolean {
  return goals.some((g) => WEIGHT_CHANGE_GOALS.includes(g));
}

// Collapse a multi-goal selection into the single calorie intent the macro
// calculator understands. Fat-loss + muscle together = body recomposition, so
// we hold at maintenance rather than pick a deficit or surplus the user didn't
// clearly ask for.
export type CalorieIntent = "LOSE" | "MAINTAIN" | "GAIN";
export function resolveCalorieIntent(goals: PrimaryGoal[]): CalorieIntent {
  const lose = goals.includes("LOSE_FAT");
  const gain = goals.includes("BUILD_MUSCLE");
  if (lose && gain) return "MAINTAIN";
  if (lose) return "LOSE";
  if (gain) return "GAIN";
  return "MAINTAIN";
}

export const TRAINING_EXPERIENCES = ["NEW", "SOME", "ADVANCED"] as const;
export type TrainingExperience = (typeof TRAINING_EXPERIENCES)[number];

export const TRAINING_EXPERIENCE_LABELS: Record<TrainingExperience, string> = {
  NEW: "New to training",
  SOME: "Some experience",
  ADVANCED: "Advanced",
};

export const DIETARY_PATTERNS = [
  "NONE",
  "VEGETARIAN",
  "VEGAN",
  "KETO",
  "PALEO",
  "OTHER",
] as const;
export type DietaryPattern = (typeof DIETARY_PATTERNS)[number];

export const DIETARY_PATTERN_LABELS: Record<DietaryPattern, string> = {
  NONE: "No specific pattern",
  VEGETARIAN: "Vegetarian",
  VEGAN: "Vegan",
  KETO: "Keto",
  PALEO: "Paleo",
  OTHER: "Other",
};

export const PEPTIDE_CATEGORIES = [
  "RECOVERY",
  "PERFORMANCE",
  "WEIGHT_MGMT",
  "LONGEVITY",
  "OTHER",
] as const;
export type PeptideCategory = (typeof PEPTIDE_CATEGORIES)[number];

export const PEPTIDE_CATEGORY_LABELS: Record<PeptideCategory, string> = {
  RECOVERY: "Recovery / healing",
  PERFORMANCE: "Performance",
  WEIGHT_MGMT: "Weight management",
  LONGEVITY: "Longevity / anti-aging",
  OTHER: "Other",
};

export const INJURY_FLAGS = [
  "JOINT_BACK",
  "POST_SURGERY",
  "PREGNANCY",
  "OTHER",
] as const;
export type InjuryFlag = (typeof INJURY_FLAGS)[number];

export const INJURY_FLAG_LABELS: Record<InjuryFlag, string> = {
  JOINT_BACK: "Joint or back issue",
  POST_SURGERY: "Post-surgery",
  PREGNANCY: "Pregnancy",
  OTHER: "Other",
};

export const TRAINING_LOCATIONS = [
  "HOME",
  "HOME_GYM",
  "COMMERCIAL_GYM",
  "OUTDOORS",
  "MIXED",
] as const;
export type TrainingLocation = (typeof TRAINING_LOCATIONS)[number];

export const TRAINING_LOCATION_LABELS: Record<TrainingLocation, string> = {
  HOME: "At home, minimal kit",
  HOME_GYM: "Home gym",
  COMMERCIAL_GYM: "Commercial gym",
  OUTDOORS: "Outdoors",
  MIXED: "A mix",
};

export const EQUIPMENT_ACCESS = [
  "BODYWEIGHT",
  "DUMBBELLS",
  "BARBELL_RACK",
  "MACHINES",
  "KETTLEBELLS",
  "BANDS",
  "PULLUP_BAR",
  "CARDIO_MACHINES",
] as const;
export type EquipmentAccess = (typeof EQUIPMENT_ACCESS)[number];

export const EQUIPMENT_ACCESS_LABELS: Record<EquipmentAccess, string> = {
  BODYWEIGHT: "Bodyweight only",
  DUMBBELLS: "Dumbbells",
  BARBELL_RACK: "Barbell + rack",
  MACHINES: "Resistance machines",
  KETTLEBELLS: "Kettlebells",
  BANDS: "Resistance bands",
  PULLUP_BAR: "Pull-up bar",
  CARDIO_MACHINES: "Cardio machines",
};

// Sensible starting selection when the user names a location. The wizard
// pre-ticks these and the user edits from there — picking "commercial gym"
// and then ticking eight boxes by hand is busywork.
export const EQUIPMENT_BY_LOCATION: Record<TrainingLocation, EquipmentAccess[]> = {
  HOME: ["BODYWEIGHT"],
  HOME_GYM: ["BODYWEIGHT", "DUMBBELLS", "BANDS"],
  COMMERCIAL_GYM: [...EQUIPMENT_ACCESS],
  OUTDOORS: ["BODYWEIGHT"],
  MIXED: ["BODYWEIGHT", "DUMBBELLS"],
};

export const MEAL_FREQUENCY_PREFS = [
  "FEWER_LARGER",
  "MORE_FREQUENT_SMALLER",
  "NO_PREFERENCE",
] as const;
export type MealFrequencyPref = (typeof MEAL_FREQUENCY_PREFS)[number];

export const MEAL_FREQUENCY_PREF_LABELS: Record<MealFrequencyPref, string> = {
  FEWER_LARGER: "Fewer, larger meals",
  MORE_FREQUENT_SMALLER: "More frequent, smaller meals",
  NO_PREFERENCE: "No preference",
};

export const FOOD_VARIETY_PREFS = [
  "REPETITIVE_OK",
  "LIKES_VARIETY",
  "NO_PREFERENCE",
] as const;
export type FoodVarietyPref = (typeof FOOD_VARIETY_PREFS)[number];

export const FOOD_VARIETY_PREF_LABELS: Record<FoodVarietyPref, string> = {
  REPETITIVE_OK: "Happy eating the same things",
  LIKES_VARIETY: "I want variety",
  NO_PREFERENCE: "No preference",
};

const SEX_VALUES = ["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"] as const;
const ACTIVITY_VALUES = [
  "SEDENTARY",
  "LIGHT",
  "MODERATE",
  "ACTIVE",
  "VERY_ACTIVE",
] as const;

// ---------------------------------------------------------------------------
// Sensitive health bag (Screen 4). Stored as jsonb on profiles, same pattern
// as notification_prefs. `consentAt` records when the user acknowledged the
// Screen-4 consent line; set server-side, never trusted from the client.
// ---------------------------------------------------------------------------
export const healthProfileSchema = z.object({
  injuryFlags: z.array(z.enum(INJURY_FLAGS)).default([]),
  injuryNotes: z.string().max(1000).default(""),
  conditions: z.string().max(1000).default(""),
  consentAt: z.string().nullable().default(null),
});

export type HealthProfile = z.infer<typeof healthProfileSchema>;
export const DEFAULT_HEALTH_PROFILE: HealthProfile = healthProfileSchema.parse({});

// True when the user actually entered any sensitive health data.
export function hasHealthData(h: HealthProfile): boolean {
  return h.injuryFlags.length > 0 || h.injuryNotes.trim() !== "" || h.conditions.trim() !== "";
}

// ---------------------------------------------------------------------------
// Full onboarding payload. All weights/heights are already normalized to
// metric (kg / cm) by the client before submit; unitSystem records the user's
// display preference. Screen 1 fields are required; the rest are optional.
// ---------------------------------------------------------------------------
export const onboardingSchema = z.object({
  // Screen 1 — Basics (required)
  fullName: z.string().max(120).optional(), // personalizes greeting + coach
  unitSystem: z.enum(["METRIC", "IMPERIAL"]),
  sex: z.enum(SEX_VALUES),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth"),
  heightCm: z.number().positive("Enter your height").max(300),
  currentWeightKg: z.number().positive("Enter your current weight").max(500),

  // Screen 2 — Goals & activity (skippable). Goals are multi-select.
  primaryGoals: z.array(z.enum(PRIMARY_GOALS)).max(6).default([]),
  goalWeightKg: z.number().positive().max(500).optional(),
  activityLevel: z.enum(ACTIVITY_VALUES).optional(),
  trainingExperience: z.enum(TRAINING_EXPERIENCES).optional(),
  trainingDaysPerWeek: z.number().int().min(0).max(7).optional(),
  trainingLocation: z.enum(TRAINING_LOCATIONS).optional(),
  equipmentAccess: z.array(z.enum(EQUIPMENT_ACCESS)).max(8).default([]),

  // Screen 3 — Nutrition & substances (skippable). tracksPeptides always has a
  // value (the wizard defaults it to false) so the gate is never ambiguous.
  // Categories are multi-select; `peptides` are record-only compound names the
  // user selected (or typed) — never doses. Seeded into the Peptides module.
  dietaryPattern: z.enum(DIETARY_PATTERNS).optional(),
  allergies: z.string().max(1000).optional(),
  mealFrequencyPref: z.enum(MEAL_FREQUENCY_PREFS).optional(),
  foodVarietyPref: z.enum(FOOD_VARIETY_PREFS).optional(),
  tracksPeptides: z.boolean(),
  peptideCategories: z.array(z.enum(PEPTIDE_CATEGORIES)).max(5).default([]),
  peptides: z.array(z.string().trim().min(1).max(120)).max(50).default([]),

  // Screen 4 — Optional but valuable (sensitive; skippable)
  healthProfile: healthProfileSchema.optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
