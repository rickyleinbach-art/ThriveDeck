// Turns the reference library's monitoring data into "what is due now",
// against what has actually been logged.
//
// This is the thing a static reference site structurally cannot do. The
// library already says IGF-1 is checked at baseline and again at 8–12 weeks;
// the tracker already knows when a protocol started and when labs were drawn.
// Joining them answers the only question that matters on the day: is anything
// outstanding.
//
// SAFETY (CLAUDE.md § Health & safety): every marker and interval here comes
// from `reference-detail.ts`, which sources them. Nothing is invented, and a
// compound with no recorded monitoring produces no prompts rather than a
// guessed schedule.

import { PEPTIDE_REFERENCE } from "@/lib/peptides/reference";
import { PEPTIDE_DETAIL, type MonitoringMarker } from "@/lib/peptides/reference-detail";
import type { Peptide } from "@/lib/peptides/types";
import type { LabResult } from "@/lib/health/types";

const WEEKS_PER_MONTH = 4.345;

/** What a marker's prose timing actually means as a schedule. */
export interface MarkerSchedule {
  baseline: boolean;
  /** Repeats every N weeks after baseline. */
  everyWeeks?: number;
  /** A single checkpoint N weeks in. */
  atWeeks?: number;
  endOfRun?: boolean;
  /** Drawn only if symptoms appear — never put on the calendar. */
  symptomsOnly?: boolean;
  /** Measured continuously at home rather than by a scheduled draw. */
  continuous?: boolean;
  /** Tied to dose escalation rather than to the calendar. */
  onDoseChange?: boolean;
}

// The timing strings in reference-detail.ts follow a small number of shapes.
// Anything this does not recognise returns null and is shown as prose rather
// than being forced into a schedule it does not fit.
export function parseTiming(timing: string): MarkerSchedule | null {
  const t = timing.toLowerCase();
  const baseline = /\bbaseline\b/.test(t);

  if (/\bsymptom/.test(t)) {
    return { baseline, symptomsOnly: true };
  }
  if (/\bevery\s+(\d+)(?:\s*[–-]\s*\d+)?\s+month/.test(t)) {
    const m = t.match(/\bevery\s+(\d+)(?:\s*[–-]\s*\d+)?\s+month/);
    // Where a range is given, the earlier bound is the one to schedule.
    return { baseline, everyWeeks: Number(m![1]) * WEEKS_PER_MONTH };
  }
  if (/\bevery\s+(\d+)(?:\s*[–-]\s*\d+)?\s+week/.test(t)) {
    const m = t.match(/\bevery\s+(\d+)(?:\s*[–-]\s*\d+)?\s+week/);
    return { baseline, everyWeeks: Number(m![1]) };
  }
  if (/\bannually\b|\bevery\s+year\b/.test(t)) {
    return { baseline, everyWeeks: 52 };
  }
  if (/\bthen\s+(\d+)(?:\s*[–-]\s*\d+)?\s+week/.test(t)) {
    const m = t.match(/\bthen\s+(\d+)(?:\s*[–-]\s*\d+)?\s+week/);
    return { baseline, atWeeks: Number(m![1]) };
  }
  if (/\bthen\s+(\d+)\s+month/.test(t)) {
    const m = t.match(/\bthen\s+(\d+)\s+month/);
    return { baseline, atWeeks: Number(m![1]) * WEEKS_PER_MONTH };
  }
  if (/end of (a )?(run|course)/.test(t)) {
    return { baseline, endOfRun: true };
  }
  if (/\bdose step\b|\bstep up\b|\bdose change\b|\btitration\b/.test(t)) {
    return { baseline, onDoseChange: true };
  }
  if (/\bweekly\b|\bongoing\b|\bperiodically\b|\bfrequently\b/.test(t)) {
    return { baseline, continuous: true };
  }
  return baseline ? { baseline: true } : null;
}

export interface LabMarkerDef {
  id: string;
  label: string;
  /** Lowercase fragments matched against a free-text lab test name. */
  aliases: string[];
  /** False for things measured at home or in a clinic room, not by a draw. */
  isBloodDraw: boolean;
}

// Canonical markers. The library writes some as pairs ("TSH and free T4"),
// which is right for reading but wrong for matching a lab result, so these
// are atomic and `canonicalMarkers` splits the prose onto them.
export const LAB_MARKERS: LabMarkerDef[] = [
  { id: "igf1", label: "IGF-1", aliases: ["igf-1", "igf1", "insulin-like growth factor"], isBloodDraw: true },
  { id: "hba1c", label: "HbA1c", aliases: ["hba1c", "a1c", "glycated haemoglobin", "glycated hemoglobin"], isBloodDraw: true },
  { id: "glucose", label: "Fasting glucose", aliases: ["fasting glucose", "glucose"], isBloodDraw: true },
  { id: "insulin", label: "Fasting insulin", aliases: ["fasting insulin", "insulin"], isBloodDraw: true },
  { id: "cmp", label: "Comprehensive metabolic panel", aliases: ["comprehensive metabolic", "cmp", "metabolic panel"], isBloodDraw: true },
  { id: "cbc", label: "CBC with differential", aliases: ["cbc", "complete blood count"], isBloodDraw: true },
  { id: "haematocrit", label: "Haematocrit", aliases: ["haematocrit", "hematocrit", "hct"], isBloodDraw: true },
  { id: "lipids", label: "Lipid panel", aliases: ["lipid", "cholesterol", "ldl", "hdl", "triglyceride"], isBloodDraw: true },
  { id: "tsh", label: "TSH", aliases: ["tsh", "thyroid stimulating"], isBloodDraw: true },
  { id: "ft4", label: "Free T4", aliases: ["free t4", "ft4", "thyroxine"], isBloodDraw: true },
  { id: "testosterone", label: "Testosterone", aliases: ["testosterone"], isBloodDraw: true },
  { id: "estradiol", label: "Oestradiol", aliases: ["oestradiol", "estradiol", "e2"], isBloodDraw: true },
  { id: "lh", label: "LH", aliases: ["lh", "luteinizing", "luteinising"], isBloodDraw: true },
  { id: "fsh", label: "FSH", aliases: ["fsh", "follicle stimulating"], isBloodDraw: true },
  { id: "psa", label: "PSA", aliases: ["psa", "prostate specific"], isBloodDraw: true },
  { id: "prolactin", label: "Prolactin", aliases: ["prolactin"], isBloodDraw: true },
  { id: "cortisol", label: "Cortisol", aliases: ["cortisol"], isBloodDraw: true },
  { id: "lipase", label: "Lipase", aliases: ["lipase", "amylase"], isBloodDraw: true },
  { id: "liver", label: "Liver panel", aliases: ["liver", "alt", "ast", "bilirubin", "hepatic"], isBloodDraw: true },
  { id: "crp", label: "CRP or ESR", aliases: ["crp", "c-reactive", "esr", "sedimentation"], isBloodDraw: true },
  { id: "ck", label: "Creatine kinase", aliases: ["creatine kinase", "ck", "cpk"], isBloodDraw: true },
  { id: "bp", label: "Blood pressure", aliases: ["blood pressure"], isBloodDraw: false },
  { id: "hr", label: "Resting heart rate", aliases: ["heart rate", "pulse"], isBloodDraw: false },
  // No "waist" alias here: it would also fire on "Visceral adipose tissue
  // (CT or waist)", which is its own marker below.
  { id: "weight", label: "Weight and waist", aliases: ["weight"], isBloodDraw: false },
  { id: "skin", label: "Skin examination", aliases: ["skin examination", "skin exam", "dermatolog"], isBloodDraw: false },
  { id: "vat", label: "Visceral fat", aliases: ["visceral", "vat"], isBloodDraw: false },
];

const BY_ID = new Map(LAB_MARKERS.map((m) => [m.id, m]));

// Maps a library marker string onto one or more canonical markers. Pairs
// written as "X and Y" become two, so each can be matched and chased
// independently.
export function canonicalMarkers(markerText: string): LabMarkerDef[] {
  const t = markerText.toLowerCase();
  const hits = new Set<string>();

  for (const def of LAB_MARKERS) {
    for (const alias of def.aliases) {
      // Word-boundary match so "ck" does not fire inside "check" and "lh"
      // does not fire inside "health".
      const re = new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`);
      if (re.test(t)) {
        hits.add(def.id);
        break;
      }
    }
  }

  // "CBC with haematocrit" should chase both; "Fasting glucose and HbA1c"
  // likewise. But a bare "glucose" inside "Fasting glucose" must not also
  // register as insulin, which the alias table already prevents.
  return [...hits].map((id) => BY_ID.get(id)!).filter(Boolean);
}

export type DueState =
  | "overdue"
  | "due"
  | "upcoming"
  | "logged"
  | "symptom-only"
  | "continuous"
  /** The library's timing does not reduce to a calendar checkpoint. */
  | "unscheduled";

export interface DueItem {
  key: string;
  peptideId: string;
  peptideName: string;
  slug: string | null;
  marker: LabMarkerDef;
  why: string;
  /** The library's own prose, shown so the schedule can be checked. */
  timing: string;
  state: DueState;
  /** Weeks from protocol start that this checkpoint falls on. */
  dueAtWeek: number | null;
  dueOn: string | null;
  weeksOnProtocol: number;
  lastLogged: { value: number; unit: string; collectedOn: string } | null;
}

/** Matches a logged lab result to a canonical marker. */
function matchesMarker(testName: string, def: LabMarkerDef): boolean {
  const t = testName.toLowerCase();
  return def.aliases.some((a) => t.includes(a));
}

function addWeeks(iso: string, weeks: number): Date {
  const d = new Date(iso);
  d.setDate(d.getDate() + Math.round(weeks * 7));
  return d;
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Finds the reference slug for a tracked peptide, by name. */
export function slugForPeptideName(name: string): string | null {
  const n = name.toLowerCase().replace(/[-_\s]/g, "");
  let best: { slug: string; len: number } | null = null;
  for (const c of PEPTIDE_REFERENCE) {
    const candidates = [c.name, ...c.aka.split("·").map((s) => s.trim())];
    for (const cand of candidates) {
      const squashed = cand.toLowerCase().replace(/[-_\s]/g, "");
      if (squashed.length < 3) continue;
      if (n.includes(squashed) && (!best || squashed.length > best.len)) {
        best = { slug: c.slug, len: squashed.length };
      }
    }
  }
  return best?.slug ?? null;
}

export interface MonitoringDueOptions {
  /** Days before a checkpoint that it starts showing as upcoming. */
  lookaheadDays?: number;
  /** Days after a checkpoint before it counts as overdue rather than due. */
  graceDays?: number;
  now?: Date;
}

/**
 * Builds the outstanding-monitoring list for the peptides currently being
 * run, against the labs already logged.
 */
export function monitoringDue(
  peptides: Peptide[],
  labs: LabResult[],
  options: MonitoringDueOptions = {}
): DueItem[] {
  const { lookaheadDays = 14, graceDays = 14, now = new Date() } = options;
  const items: DueItem[] = [];

  for (const peptide of peptides) {
    if (peptide.status !== "ACTIVE") continue;
    if (!peptide.startedOn) continue;

    const slug = slugForPeptideName(peptide.name);
    if (!slug) continue;
    const monitoring: MonitoringMarker[] = PEPTIDE_DETAIL[slug]?.monitoring ?? [];
    if (monitoring.length === 0) continue;

    const started = new Date(peptide.startedOn);
    const weeksOn = (now.getTime() - started.getTime()) / (7 * 24 * 3600 * 1000);
    if (weeksOn < 0) continue;

    for (const m of monitoring) {
      const schedule = parseTiming(m.timing);
      for (const def of canonicalMarkers(m.marker)) {
        // Latest logged result for this marker, whenever it was drawn.
        const logged = labs
          .filter((l) => matchesMarker(l.testName, def))
          .sort((a, b) => b.collectedOn.localeCompare(a.collectedOn))[0];

        const base = {
          key: `${peptide.id}:${def.id}`,
          peptideId: peptide.id,
          peptideName: peptide.name,
          slug,
          marker: def,
          why: m.why,
          timing: m.timing,
          weeksOnProtocol: weeksOn,
          lastLogged: logged
            ? {
                value: logged.value,
                unit: logged.unit,
                collectedOn: logged.collectedOn,
              }
            : null,
        };

        // An unrecognised timing is reported as unscheduled, not folded into
        // "if symptoms appear" — the library said something else, and putting
        // words in its mouth is worse than saying the schedule is free-text.
        if (!schedule) {
          items.push({ ...base, state: "unscheduled", dueAtWeek: null, dueOn: null });
          continue;
        }
        if (schedule.symptomsOnly) {
          items.push({ ...base, state: "symptom-only", dueAtWeek: null, dueOn: null });
          continue;
        }
        if (schedule.continuous && !schedule.everyWeeks && !schedule.atWeeks) {
          items.push({ ...base, state: "continuous", dueAtWeek: null, dueOn: null });
          continue;
        }

        // The checkpoint currently in play: baseline until it is covered,
        // then the next interval or the single follow-up.
        let dueAtWeek: number;
        if (schedule.everyWeeks) {
          const elapsed = Math.floor(weeksOn / schedule.everyWeeks);
          dueAtWeek = elapsed * schedule.everyWeeks;
        } else if (schedule.atWeeks != null) {
          // Baseline is the live checkpoint until the protocol actually
          // reaches the follow-up week. Jumping straight to the follow-up
          // would silently drop the baseline draw, which is the one that
          // cannot be taken later.
          dueAtWeek = weeksOn >= schedule.atWeeks ? schedule.atWeeks : 0;
        } else {
          dueAtWeek = 0;
        }

        // Nothing to chase if the only checkpoint is a baseline the library
        // never asked for.
        if (dueAtWeek === 0 && !schedule.baseline) continue;

        const dueDate = addWeeks(peptide.startedOn, dueAtWeek);
        const dueOn = toISODate(dueDate);
        const daysPastDue = (now.getTime() - dueDate.getTime()) / 86400000;

        // A draw on or after the checkpoint date covers it. A baseline is
        // also covered by a draw shortly before the protocol started.
        const coveredFrom =
          dueAtWeek === 0 ? addWeeks(peptide.startedOn, -8) : dueDate;
        const covered =
          logged != null && new Date(logged.collectedOn) >= coveredFrom;

        let state: DueState;
        if (covered) state = "logged";
        else if (daysPastDue > graceDays) state = "overdue";
        else if (daysPastDue >= 0) state = "due";
        else if (-daysPastDue <= lookaheadDays) state = "upcoming";
        else continue; // too far out to be worth showing

        items.push({ ...base, state, dueAtWeek, dueOn });
      }
    }
  }

  const rank: Record<DueState, number> = {
    overdue: 0,
    due: 1,
    upcoming: 2,
    continuous: 3,
    "symptom-only": 4,
    unscheduled: 5,
    logged: 6,
  };
  return items.sort(
    (a, b) =>
      rank[a.state] - rank[b.state] ||
      a.peptideName.localeCompare(b.peptideName) ||
      a.marker.label.localeCompare(b.marker.label)
  );
}

export const DUE_STATE_LABELS: Record<DueState, string> = {
  overdue: "Overdue",
  due: "Due now",
  upcoming: "Coming up",
  logged: "Logged",
  continuous: "Track at home",
  "symptom-only": "If symptoms appear",
  unscheduled: "No fixed interval",
};
