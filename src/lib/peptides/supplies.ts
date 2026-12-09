// Supply planning: how much to have on hand before a run starts.
//
// The arithmetic is simple, but the thing that catches people is not volume —
// it is time. A 10 mg vial at 250 mcg a day holds 40 doses, which looks like
// 40 days of supply. Reconstituted in bacteriostatic water it is good for
// about 28. Those last 12 doses were never going to be used, and planning
// around the volume figure under-orders by a vial or more over a long cycle.
//
// So every result here is limited by whichever runs out first, the peptide or
// the clock, and says which one it was.
//
// SAFETY (CLAUDE.md § Health & safety): this plans around a dose the user
// enters. It does not propose one. `dosePerInjection` is always an input.

import {
  UNITS_PER_ML,
  formatNumber,
  type TargetUnit,
  type VialUnit,
} from "@/lib/peptides/reconstitution";

/**
 * Default beyond-use period for a vial reconstituted in bacteriostatic water,
 * refrigerated. Sterile water and PBS have no preservative and are far
 * shorter; see `SOLVENT_BEYOND_USE_DAYS`.
 */
export const DEFAULT_BEYOND_USE_DAYS = 28;

export const SOLVENT_BEYOND_USE_DAYS: { label: string; days: number }[] = [
  { label: "Bacteriostatic water (preserved)", days: 28 },
  { label: "Sterile water or PBS (no preservative)", days: 3 },
];

export interface SuppliesInput {
  vialStrength: number;
  vialUnit: VialUnit;
  solventMl: number;
  dosePerInjection: number;
  doseUnit: TargetUnit;
  injectionsPerWeek: number;
  weeks: number;
  /** How long a reconstituted vial stays usable. */
  beyondUseDays?: number;
}

/** Which constraint decided how many doses come out of one vial. */
export type LimitingFactor = "volume" | "shelf-life";

export interface SuppliesResult {
  totalInjections: number;
  /** Doses the vial physically holds. */
  dosesPerVialByVolume: number | null;
  /** Doses reachable before the vial expires at this cadence. */
  dosesPerVialByShelfLife: number | null;
  /** The lower of the two — what you actually get. */
  dosesPerVial: number | null;
  limitingFactor: LimitingFactor | null;
  vialsNeeded: number | null;
  /** One syringe per injection; needles dull immediately and are single-use. */
  syringesNeeded: number;
  bacWaterMl: number | null;
  /** Days one vial covers at this cadence, ignoring shelf life. */
  daysOfSupplyPerVial: number | null;
  /** Doses paid for but unreachable before expiry, across the whole run. */
  wastedDoses: number;
  syringeUnitsPerDose: number | null;
  unitMismatch: string | null;
  notes: string[];
}

/** Converts a target amount into the vial's own unit, or NaN if incompatible. */
function toVialUnit(
  amount: number,
  doseUnit: TargetUnit,
  vialUnit: VialUnit
): number {
  if (vialUnit === "iu") return doseUnit === "iu" ? amount : Number.NaN;
  if (doseUnit === "mg") return amount;
  if (doseUnit === "mcg") return amount / 1000;
  return Number.NaN;
}

export function planSupplies(input: SuppliesInput): SuppliesResult {
  const {
    vialStrength,
    vialUnit,
    solventMl,
    dosePerInjection,
    doseUnit,
    injectionsPerWeek,
    weeks,
    beyondUseDays = DEFAULT_BEYOND_USE_DAYS,
  } = input;

  const totalInjections =
    injectionsPerWeek > 0 && weeks > 0
      ? Math.ceil(injectionsPerWeek * weeks)
      : 0;

  const empty: SuppliesResult = {
    totalInjections,
    dosesPerVialByVolume: null,
    dosesPerVialByShelfLife: null,
    dosesPerVial: null,
    limitingFactor: null,
    vialsNeeded: null,
    syringesNeeded: totalInjections,
    bacWaterMl: null,
    daysOfSupplyPerVial: null,
    wastedDoses: 0,
    syringeUnitsPerDose: null,
    unitMismatch: null,
    notes: [],
  };

  if (!(vialStrength > 0) || !(solventMl > 0) || totalInjections === 0) {
    return empty;
  }

  const doseInVialUnit = toVialUnit(dosePerInjection, doseUnit, vialUnit);
  if (!(doseInVialUnit > 0)) {
    return {
      ...empty,
      unitMismatch:
        vialUnit === "iu"
          ? "This vial is measured in IU, so the dose has to be in IU as well. IU measures activity, not mass, and does not convert."
          : "This vial is measured in mg, so the dose has to be in mg or mcg.",
    };
  }

  const concentration = vialStrength / solventMl;
  const syringeUnitsPerDose = doseInVialUnit / (concentration / UNITS_PER_ML);

  const dosesPerVialByVolume = Math.floor(vialStrength / doseInVialUnit);
  const daysBetweenDoses = 7 / injectionsPerWeek;
  const daysOfSupplyPerVial = dosesPerVialByVolume * daysBetweenDoses;

  // A vial opened on day 0 is dead on day `beyondUseDays`, whatever is left in
  // it. Doses land every `daysBetweenDoses`, so this is how many are reachable.
  const dosesPerVialByShelfLife = Math.max(
    1,
    Math.floor(beyondUseDays / daysBetweenDoses)
  );

  const dosesPerVial = Math.min(dosesPerVialByVolume, dosesPerVialByShelfLife);
  const limitingFactor: LimitingFactor =
    dosesPerVialByShelfLife < dosesPerVialByVolume ? "shelf-life" : "volume";

  const vialsNeeded = Math.ceil(totalInjections / dosesPerVial);
  const bacWaterMl = vialsNeeded * solventMl;

  // Only the vials that actually get opened and time out waste anything, and
  // the final vial is usually part-used rather than expired.
  const wastedDoses =
    limitingFactor === "shelf-life"
      ? Math.max(0, vialsNeeded * dosesPerVialByVolume - totalInjections)
      : 0;

  const notes: string[] = [];
  if (limitingFactor === "shelf-life") {
    notes.push(
      `Shelf life is the binding constraint, not volume. Each vial holds ${dosesPerVialByVolume} doses but only ${dosesPerVialByShelfLife} land inside ${beyondUseDays} days at this cadence. Mixing into less solvent does not help — the clock is the same. A smaller vial would waste less.`
    );
  }
  if (syringeUnitsPerDose > 0 && syringeUnitsPerDose < 2) {
    notes.push(
      `Each dose is ${formatNumber(
        syringeUnitsPerDose,
        1
      )} units, right at the bottom of the syringe where small plunger errors matter most. More solvent spreads the same amount over a wider, easier-to-read volume.`
    );
  }
  if (syringeUnitsPerDose > UNITS_PER_ML) {
    notes.push(
      `Each dose is ${formatNumber(
        syringeUnitsPerDose,
        1
      )} units — more than one full syringe, so it takes two draws or a more concentrated mix.`
    );
  }

  return {
    totalInjections,
    dosesPerVialByVolume,
    dosesPerVialByShelfLife,
    dosesPerVial,
    limitingFactor,
    vialsNeeded,
    syringesNeeded: totalInjections,
    bacWaterMl,
    daysOfSupplyPerVial,
    wastedDoses,
    syringeUnitsPerDose,
    unitMismatch: null,
    notes,
  };
}

/** Common bacteriostatic water vial sizes, for turning mL into things to buy. */
export const BAC_WATER_VIAL_ML = [10, 30] as const;

/** How many bacteriostatic water vials cover a given volume. */
export function bacWaterVials(totalMl: number, vialMl: number): number {
  return Math.ceil(totalMl / vialMl);
}

/** Injections per week, from the cadences the library actually describes. */
export const CADENCE_PRESETS: { label: string; perWeek: number }[] = [
  { label: "Once weekly", perWeek: 1 },
  { label: "Twice weekly", perWeek: 2 },
  { label: "Three times weekly", perWeek: 3 },
  { label: "Every other day", perWeek: 3.5 },
  { label: "Once daily", perWeek: 7 },
  { label: "Twice daily", perWeek: 14 },
  { label: "Three times daily", perWeek: 21 },
];
