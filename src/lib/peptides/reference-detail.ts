// The deep half of the reference library: titration ladders, cycle structure,
// timing, contraindications, side-effect rates, monitoring markers, trial
// results, regulatory status and citations.
//
// Kept separate from `reference.ts` so the 80-entry core literal stays
// readable and so detail can be filled in compound by compound without
// touching the entries themselves. Join them with `detailFor(slug)`.
//
// RULES (CLAUDE.md § Health & safety):
//  1. Every dose figure carries a `source` saying where it came from. The
//     five-level scale here is finer than the compound's own tier: a compound
//     can be "research only" overall while its circulating dose figure is
//     specifically community practice rather than an animal study, and that
//     difference is the whole point of writing it down.
//  2. Nothing here is estimated. A compound with no sourced figure gets no
//     entry in this map, and the UI says so rather than filling the gap.

/** Where one specific figure came from, finest-grained to coarsest trust. */
export type DoseSource = "label" | "trial" | "clinic" | "community" | "animal";

export const DOSE_SOURCE_LABELS: Record<DoseSource, string> = {
  label: "Approved label",
  trial: "Clinical trial",
  clinic: "Clinic / compounding",
  community: "Community practice",
  animal: "Animal study only",
};

export const DOSE_SOURCE_BLURBS: Record<DoseSource, string> = {
  label: "Printed on a regulator-cleared label",
  trial: "Protocol from a published human trial",
  clinic: "What prescribing clinics and compounders use",
  community: "Widely repeated, with no trial behind it",
  animal: "Never established in humans",
};

export const DOSE_SOURCE_ORDER: DoseSource[] = [
  "label",
  "trial",
  "clinic",
  "community",
  "animal",
];

/** One rung of a dose ladder. */
export interface TitrationStep {
  /** "Weeks 1–4", "Phase 2", "Stage A". */
  step: string;
  dose: string;
  note?: string;
}

export interface CycleGuidance {
  /** How long a run lasts. */
  on: string;
  /** Time off between runs, when the compound is cycled at all. */
  off?: string;
  note?: string;
}

export interface SideEffect {
  effect: string;
  /** Published incidence, only where a trial actually measured it. */
  rate?: string;
  /** When it shows up and whether it settles. */
  pattern?: string;
}

export interface MonitoringMarker {
  marker: string;
  why: string;
  timing: string;
}

export interface TrialResult {
  trial: string;
  population: string;
  result: string;
}

export interface TimelinePoint {
  timeframe: string;
  expected: string;
}

export interface ReferenceSource {
  citation: string;
  url?: string;
}

export interface PeptideDetail {
  /** Provenance of the compound's `documentedDose` in reference.ts. */
  source?: DoseSource;
  titration?: TitrationStep[];
  cycle?: CycleGuidance;
  /** Time of day, fasted or fed, relative to sleep or training. */
  timing?: string;
  injectionSite?: string;
  /** Hard stops. */
  contraindications?: string[];
  /** Not a stop, but a reason to be careful. */
  cautions?: string[];
  sideEffects?: SideEffect[];
  monitoring?: MonitoringMarker[];
  missedDose?: string;
  trials?: TrialResult[];
  /** Approval status, scheduling, anti-doping status. */
  regulatory?: string;
  timeline?: TimelinePoint[];
  sources?: ReferenceSource[];
}

// Keyed by the `slug` in reference.ts. A compound missing from this map simply
// has no sourced detail recorded yet — see rule 2 above.
export const PEPTIDE_DETAIL: Record<string, PeptideDetail> = {
  // ---------------------------------------------------------------- metabolic
  semaglutide: {
    source: "label",
    titration: [
      { step: "Weeks 1–4", dose: "0.25 mg once weekly", note: "Starting dose. Not intended to produce weight loss — it exists to let the gut adapt." },
      { step: "Weeks 5–8", dose: "0.5 mg once weekly" },
      { step: "Weeks 9–12", dose: "1 mg once weekly" },
      { step: "Weeks 13–16", dose: "1.7 mg once weekly" },
      { step: "Week 17 onward", dose: "2.4 mg once weekly", note: "Wegovy maintenance. Ozempic stops at 2 mg." },
    ],
    cycle: {
      on: "Continuous",
      note: "Not a cycled compound. STEP 1 extension data showed most lost weight returns within a year of stopping.",
    },
    timing:
      "Any time of day, with or without food, but the same day each week. The day can be changed as long as the last two doses were at least 48 hours apart.",
    injectionSite:
      "Abdomen, thigh or upper arm, subcutaneous. Rotate between sites each week.",
    contraindications: [
      "Personal or family history of medullary thyroid carcinoma (boxed warning)",
      "Multiple Endocrine Neoplasia syndrome type 2 (boxed warning)",
      "Known hypersensitivity to semaglutide",
    ],
    cautions: [
      "History of pancreatitis",
      "Gallbladder disease — rapid weight loss raises gallstone risk",
      "Diabetic retinopathy: SUSTAIN-6 saw early worsening with rapid glucose improvement",
      "Pregnancy — discontinue at least 2 months before a planned pregnancy",
      "Severe gastroparesis or other severe GI disease",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "44%", pattern: "Peaks during escalation, settles for most" },
      { effect: "Diarrhoea", rate: "32%" },
      { effect: "Vomiting", rate: "25%" },
      { effect: "Constipation", rate: "24%" },
      { effect: "Gallstones / cholelithiasis", rate: "~2.6%", pattern: "Tracks the rate of weight loss" },
      { effect: "Pancreatitis", rate: "Rare", pattern: "Persistent severe abdominal pain radiating to the back — stop and get seen" },
    ],
    monitoring: [
      { marker: "HbA1c", why: "The thing the drug was approved to move in diabetes", timing: "Baseline, then every 3 months" },
      { marker: "Fasting glucose", why: "Hypoglycaemia risk rises sharply if combined with insulin or a sulfonylurea", timing: "Baseline, then with each dose step" },
      { marker: "Lipase / amylase", why: "Only if abdominal pain appears — not useful as routine screening", timing: "On symptoms" },
      { marker: "Comprehensive metabolic panel", why: "Dehydration from vomiting or diarrhoea can drive acute kidney injury", timing: "Baseline, then every 3–6 months" },
      { marker: "Resting heart rate", why: "GLP-1s raise it a few beats per minute", timing: "Ongoing" },
    ],
    missedDose:
      "Label rule: if the missed dose is noticed within 5 days, take it as soon as possible. Past 5 days, skip it and resume on the regular day. Never double up.",
    trials: [
      { trial: "STEP 1", population: "1,961 adults with obesity, no diabetes", result: "14.9% mean weight loss at 68 weeks vs 2.4% on placebo" },
      { trial: "SUSTAIN-6", population: "3,297 adults with type 2 diabetes at cardiovascular risk", result: "26% reduction in major adverse cardiovascular events" },
      { trial: "SELECT", population: "17,604 adults, overweight or obese with cardiovascular disease, no diabetes", result: "20% reduction in cardiovascular death, MI or stroke" },
      { trial: "FLOW", population: "3,533 adults with type 2 diabetes and chronic kidney disease", result: "24% reduction in kidney disease progression events" },
    ],
    regulatory:
      "FDA approved: Ozempic (2017, type 2 diabetes), Rybelsus (2019, oral), Wegovy (2021, weight management; 2024 extended to cardiovascular risk reduction). Prescription-only. Not prohibited by WADA.",
    timeline: [
      { timeframe: "Week 1–4", expected: "Appetite suppression starts. Nausea is most likely here." },
      { timeframe: "Week 12", expected: "Label checkpoint — around 5% of body weight in responders." },
      { timeframe: "Week 28–68", expected: "The bulk of the loss, flattening toward the 68-week plateau." },
    ],
    sources: [
      { citation: "Wilding JPH et al. Once-Weekly Semaglutide in Adults with Overweight or Obesity. N Engl J Med. 2021;384:989–1002.", url: "https://pubmed.ncbi.nlm.nih.gov/33567185/" },
      { citation: "Lincoff AM et al. Semaglutide and Cardiovascular Outcomes in Obesity without Diabetes (SELECT). N Engl J Med. 2023;389:2221–2232.", url: "https://pubmed.ncbi.nlm.nih.gov/37952131/" },
      { citation: "Perkovic V et al. Effects of Semaglutide on Chronic Kidney Disease in Type 2 Diabetes (FLOW). N Engl J Med. 2024;391:109–121.", url: "https://pubmed.ncbi.nlm.nih.gov/38785209/" },
      { citation: "FDA prescribing information, Wegovy (semaglutide) injection.", url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/215256s000lbl.pdf" },
    ],
  },

  tirzepatide: {
    source: "label",
    titration: [
      { step: "Weeks 1–4", dose: "2.5 mg once weekly", note: "Starting dose, not a treatment dose." },
      { step: "Weeks 5–8", dose: "5 mg once weekly", note: "Lowest maintenance dose." },
      { step: "Weeks 9–12", dose: "7.5 mg once weekly" },
      { step: "Weeks 13–16", dose: "10 mg once weekly", note: "Second maintenance dose." },
      { step: "Weeks 17–20", dose: "12.5 mg once weekly" },
      { step: "Week 21 onward", dose: "15 mg once weekly", note: "Maximum. Escalate only if the current dose is tolerated and more loss is needed." },
    ],
    cycle: { on: "Continuous", note: "SURMOUNT-4 withdrew the drug at week 36 and participants regained most of what they had lost." },
    timing: "Any time of day, with or without food, same day each week. At least 72 hours between doses if the day is shifted.",
    injectionSite: "Abdomen, thigh or upper arm, subcutaneous. Rotate weekly.",
    contraindications: [
      "Personal or family history of medullary thyroid carcinoma (boxed warning)",
      "Multiple Endocrine Neoplasia syndrome type 2 (boxed warning)",
      "Known serious hypersensitivity to tirzepatide",
    ],
    cautions: [
      "History of pancreatitis",
      "Severe gastrointestinal disease, including gastroparesis",
      "Type 1 diabetes — not studied",
      "Oral contraceptives: switch to a non-oral method or add a barrier for 4 weeks after starting and after each dose increase",
      "Pregnancy and breastfeeding",
      "Diabetic retinopathy",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "25–33%", pattern: "Dose-dependent, worst in the four weeks after a step up" },
      { effect: "Diarrhoea", rate: "19–23%" },
      { effect: "Constipation", rate: "11–17%" },
      { effect: "Vomiting", rate: "8–13%" },
      { effect: "Injection-site reactions", rate: "~5%" },
      { effect: "Gallbladder disease", rate: "Uncommon", pattern: "Rises with the speed of weight loss" },
      { effect: "Acute pancreatitis", rate: "Rare" },
    ],
    monitoring: [
      { marker: "HbA1c", why: "Primary efficacy marker in the SURPASS programme", timing: "Baseline, then every 3 months" },
      { marker: "Fasting glucose", why: "Hypoglycaemia risk if stacked on insulin or a sulfonylurea", timing: "Baseline and with each step up" },
      { marker: "Comprehensive metabolic panel", why: "Renal function and electrolytes, which GI losses move", timing: "Baseline, then every 3–6 months" },
      { marker: "Lipase", why: "Only when upper-abdominal pain appears", timing: "On symptoms" },
      { marker: "Weight and waist", why: "The dose-response is steep, so the data decides whether to keep escalating", timing: "Weekly" },
    ],
    missedDose:
      "Label rule: take the missed dose within 4 days (96 hours). Past that, skip it and resume on the usual day. Never take two doses within 3 days of each other.",
    trials: [
      { trial: "SURMOUNT-1", population: "2,539 adults with obesity, no diabetes", result: "20.9% mean weight loss at 15 mg over 72 weeks" },
      { trial: "SURMOUNT-5", population: "751 adults, head-to-head against semaglutide 2.4 mg", result: "20.2% vs 13.7% weight loss at 72 weeks" },
      { trial: "SURPASS-2", population: "1,879 adults with type 2 diabetes vs semaglutide 1 mg", result: "Superior HbA1c reduction at all three tirzepatide doses" },
      { trial: "SURMOUNT-OSA", population: "469 adults with obesity and moderate-to-severe obstructive sleep apnoea", result: "Apnoea-hypopnoea index fell by about 25–29 events per hour" },
      { trial: "SUMMIT", population: "731 adults with HFpEF and obesity", result: "38% reduction in heart-failure events" },
    ],
    regulatory:
      "FDA approved: Mounjaro (2022, type 2 diabetes), Zepbound (2023, weight management; 2024 extended to obstructive sleep apnoea). Prescription-only.",
    timeline: [
      { timeframe: "Week 4", expected: "Appetite change is usually obvious by the first step up." },
      { timeframe: "Week 20", expected: "Roughly half the eventual loss in SURMOUNT-1 responders." },
      { timeframe: "Week 72", expected: "Trial endpoint; the curve was still slightly declining." },
    ],
    sources: [
      { citation: "Jastreboff AM et al. Tirzepatide Once Weekly for the Treatment of Obesity (SURMOUNT-1). N Engl J Med. 2022;387:205–216.", url: "https://pubmed.ncbi.nlm.nih.gov/35658024/" },
      { citation: "Aronne LJ et al. Tirzepatide vs Semaglutide for Obesity (SURMOUNT-5). N Engl J Med. 2025.", url: "https://pubmed.ncbi.nlm.nih.gov/40353578/" },
      { citation: "Frías JP et al. Tirzepatide versus Semaglutide Once Weekly in Type 2 Diabetes (SURPASS-2). N Engl J Med. 2021;385:503–515.", url: "https://pubmed.ncbi.nlm.nih.gov/34170647/" },
      { citation: "Malhotra A et al. Tirzepatide for Obstructive Sleep Apnea (SURMOUNT-OSA). N Engl J Med. 2024;391:1193–1205.", url: "https://pubmed.ncbi.nlm.nih.gov/38912654/" },
      { citation: "FDA prescribing information, Zepbound (tirzepatide) injection.", url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/217806s000lbl.pdf" },
    ],
  },

  retatrutide: {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "2 mg once weekly", note: "Phase 2 escalation arm." },
      { step: "Weeks 5–8", dose: "4 mg once weekly" },
      { step: "Weeks 9–12", dose: "8 mg once weekly" },
      { step: "Week 13 onward", dose: "12 mg once weekly", note: "Highest arm studied in the Phase 2 obesity trial." },
    ],
    cycle: { on: "Continuous in trials", note: "No withdrawal data published yet." },
    timing: "Once weekly, same day each week. No food requirement reported.",
    injectionSite: "Abdomen, thigh or upper arm, subcutaneous.",
    contraindications: [
      "Not an approved medicine — no regulator has cleared it for any use",
      "Trials excluded personal or family history of medullary thyroid carcinoma and MEN2, following the class precedent",
    ],
    cautions: [
      "Dose-dependent heart-rate increase was seen in Phase 2",
      "GI effects were more frequent than with single or dual agonists",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "Up to ~45% at 12 mg", pattern: "Dose-dependent, concentrated in escalation" },
      { effect: "Diarrhoea", rate: "Common" },
      { effect: "Vomiting", rate: "Common at higher doses" },
      { effect: "Heart-rate increase", rate: "Dose-dependent", pattern: "Peaked around 24 weeks then partly receded" },
    ],
    monitoring: [
      { marker: "Resting heart rate", why: "The dose-dependent rise is the clearest non-GI signal from Phase 2", timing: "Baseline and ongoing" },
      { marker: "HbA1c and fasting glucose", why: "Triple agonism moves glucose hard", timing: "Baseline, then every 3 months" },
      { marker: "Comprehensive metabolic panel", why: "Renal and hepatic function under rapid weight loss", timing: "Baseline, then every 3 months" },
    ],
    trials: [
      { trial: "Phase 2 obesity (Jastreboff 2023)", population: "338 adults with obesity", result: "24.2% mean weight loss at 12 mg over 48 weeks" },
      { trial: "Phase 2 type 2 diabetes (Rosenstock 2023)", population: "281 adults with type 2 diabetes", result: "HbA1c fell up to 2.16% at 48 weeks" },
    ],
    regulatory:
      "Investigational. GLP-1 / GIP / glucagon triple agonist in Phase 3 (TRIUMPH programme). Not approved anywhere; material sold as 'research use only' is unregulated and has been the subject of enforcement action.",
    sources: [
      { citation: "Jastreboff AM et al. Triple-Hormone-Receptor Agonist Retatrutide for Obesity — A Phase 2 Trial. N Engl J Med. 2023;389:514–526.", url: "https://pubmed.ncbi.nlm.nih.gov/37366315/" },
      { citation: "Rosenstock J et al. Retatrutide in patients with type 2 diabetes: a randomised, double-blind, phase 2 trial. Lancet. 2023;402:529–544.", url: "https://pubmed.ncbi.nlm.nih.gov/37385280/" },
    ],
  },

  survodutide: {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "0.6 mg once weekly" },
      { step: "Rapid escalation arm", dose: "Doubling every 2 weeks to 3.6 mg or 4.8 mg" },
      { step: "Maintenance", dose: "3.6, 4.8 or 6 mg once weekly", note: "Phase 2 maintenance arms." },
    ],
    timing: "Once weekly, same day each week.",
    injectionSite: "Subcutaneous — abdomen, thigh or upper arm.",
    contraindications: ["Not an approved medicine"],
    sideEffects: [
      { effect: "Nausea", rate: "Common", pattern: "Lower on the slower escalation arm" },
      { effect: "Vomiting", rate: "Common" },
      { effect: "Diarrhoea", rate: "Common" },
    ],
    trials: [
      { trial: "Phase 2 obesity (Le Roux 2024)", population: "387 adults with obesity", result: "18.7% mean weight loss at 4.8 mg over 46 weeks" },
      { trial: "Phase 2 MASH", population: "293 adults with MASH and fibrosis", result: "83% met the MASH-improvement endpoint at 4.8 mg vs 18% on placebo" },
    ],
    regulatory: "Investigational GLP-1 / glucagon dual agonist (Boehringer Ingelheim / Zealand). Phase 3.",
    sources: [
      { citation: "le Roux CW et al. Glucagon and GLP-1 receptor dual agonist survodutide for obesity: a randomised, phase 2 trial. Lancet Diabetes Endocrinol. 2024;12:162–173.", url: "https://pubmed.ncbi.nlm.nih.gov/38340736/" },
      { citation: "Sanyal AJ et al. A Phase 2 Randomized Trial of Survodutide in MASH and Fibrosis. N Engl J Med. 2024;391:311–319.", url: "https://pubmed.ncbi.nlm.nih.gov/38847460/" },
    ],
  },

  cagrilintide: {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "0.3 mg once weekly" },
      { step: "Stepwise", dose: "0.6 → 1.2 → 2.4 mg at 4-week intervals" },
      { step: "Maintenance", dose: "2.4 mg once weekly", note: "The dose carried into the CagriSema programme." },
    ],
    timing: "Once weekly.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Not an approved medicine"],
    sideEffects: [
      { effect: "Nausea", rate: "Common", pattern: "Milder than GLP-1 monotherapy at comparable weight loss" },
      { effect: "Injection-site reactions", rate: "Reported" },
    ],
    trials: [
      { trial: "Phase 2 (Lau 2021)", population: "706 adults with overweight or obesity", result: "10.8% weight loss at 2.4 mg over 26 weeks vs 3.0% on placebo" },
    ],
    regulatory: "Investigational long-acting amylin analogue (Novo Nordisk). Developed mainly as half of CagriSema.",
    sources: [
      { citation: "Lau DCW et al. Once-weekly cagrilintide for weight management in people with overweight and obesity: a phase 2 trial. Lancet. 2021;398:2160–2172.", url: "https://pubmed.ncbi.nlm.nih.gov/34798060/" },
    ],
  },

  "cagrilintide-semaglutide": {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "0.25 mg of each component weekly" },
      { step: "Stepwise", dose: "Both components escalate together every 4 weeks" },
      { step: "Maintenance", dose: "2.4 mg cagrilintide + 2.4 mg semaglutide weekly" },
    ],
    cycle: { on: "Continuous in trials" },
    timing: "Once weekly. Co-formulated in the trial product, so both halves move together.",
    injectionSite: "Subcutaneous.",
    contraindications: [
      "Not an approved medicine",
      "Trials carried the GLP-1 class exclusions: medullary thyroid carcinoma history and MEN2",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "Common", pattern: "GI effects stack, so escalation is slower than either component alone" },
      { effect: "Vomiting", rate: "Common" },
    ],
    trials: [
      { trial: "REDEFINE-1", population: "3,417 adults with obesity, no diabetes", result: "22.7% mean weight loss at 68 weeks vs 2.3% on placebo" },
      { trial: "REDEFINE-2", population: "1,206 adults with obesity and type 2 diabetes", result: "13.7% mean weight loss at 68 weeks" },
    ],
    regulatory: "Investigational fixed-dose combination (Novo Nordisk). Filed for regulatory review.",
    sources: [
      { citation: "Garvey WT et al. Cagrilintide–Semaglutide in Adults with Overweight or Obesity (REDEFINE-1). N Engl J Med. 2025.", url: "https://pubmed.ncbi.nlm.nih.gov/40532159/" },
    ],
  },

  liraglutide: {
    source: "label",
    titration: [
      { step: "Week 1", dose: "0.6 mg once daily", note: "Saxenda ladder. Starting dose only." },
      { step: "Week 2", dose: "1.2 mg once daily" },
      { step: "Week 3", dose: "1.8 mg once daily", note: "Victoza maximum for type 2 diabetes." },
      { step: "Week 4", dose: "2.4 mg once daily" },
      { step: "Week 5 onward", dose: "3.0 mg once daily", note: "Saxenda maintenance for weight management." },
    ],
    cycle: { on: "Continuous" },
    timing: "Once daily, any time of day, with or without food — but at the same time each day.",
    injectionSite: "Abdomen, thigh or upper arm. Rotate daily.",
    contraindications: [
      "Personal or family history of medullary thyroid carcinoma (boxed warning)",
      "Multiple Endocrine Neoplasia syndrome type 2 (boxed warning)",
      "Pregnancy (Saxenda)",
    ],
    cautions: ["History of pancreatitis", "Gallbladder disease", "Renal impairment with dehydration"],
    sideEffects: [
      { effect: "Nausea", rate: "~39%" },
      { effect: "Diarrhoea", rate: "~21%" },
      { effect: "Constipation", rate: "~19%" },
      { effect: "Vomiting", rate: "~16%" },
    ],
    monitoring: [
      { marker: "HbA1c", why: "Approved indication in type 2 diabetes", timing: "Every 3 months" },
      { marker: "Fasting glucose", why: "Hypoglycaemia when combined with insulin or a sulfonylurea", timing: "Baseline and during titration" },
    ],
    missedDose: "Label rule: skip the missed dose and take the next one at the usual time. If more than 3 days are missed, restart at 0.6 mg and re-titrate.",
    trials: [
      { trial: "SCALE Obesity and Prediabetes", population: "3,731 adults without diabetes", result: "8.0% mean weight loss at 56 weeks vs 2.6% on placebo" },
      { trial: "LEADER", population: "9,340 adults with type 2 diabetes at cardiovascular risk", result: "13% reduction in major adverse cardiovascular events" },
    ],
    regulatory: "FDA approved: Victoza (2010, type 2 diabetes), Saxenda (2014, weight management). Generic liraglutide available since 2024.",
    sources: [
      { citation: "Pi-Sunyer X et al. A Randomized, Controlled Trial of 3.0 mg of Liraglutide in Weight Management. N Engl J Med. 2015;373:11–22.", url: "https://pubmed.ncbi.nlm.nih.gov/26132939/" },
      { citation: "Marso SP et al. Liraglutide and Cardiovascular Outcomes in Type 2 Diabetes (LEADER). N Engl J Med. 2016;375:311–322.", url: "https://pubmed.ncbi.nlm.nih.gov/27295427/" },
    ],
  },

  dulaglutide: {
    source: "label",
    titration: [
      { step: "Weeks 1–4", dose: "0.75 mg once weekly" },
      { step: "Week 5 onward", dose: "1.5 mg once weekly", note: "Usual maintenance." },
      { step: "After ≥4 weeks", dose: "3.0 mg once weekly", note: "Only if more glycaemic control is needed." },
      { step: "After ≥4 more weeks", dose: "4.5 mg once weekly", note: "Maximum." },
    ],
    cycle: { on: "Continuous" },
    timing: "Once weekly, any time of day, with or without food.",
    injectionSite: "Abdomen, thigh or upper arm. Rotate weekly.",
    contraindications: [
      "Personal or family history of medullary thyroid carcinoma (boxed warning)",
      "Multiple Endocrine Neoplasia syndrome type 2 (boxed warning)",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "12–21%" },
      { effect: "Diarrhoea", rate: "9–13%" },
      { effect: "Vomiting", rate: "6–13%" },
    ],
    monitoring: [
      { marker: "HbA1c", why: "The approved endpoint", timing: "Every 3 months" },
    ],
    missedDose: "Label rule: take it if at least 3 days remain before the next scheduled dose. Otherwise skip.",
    trials: [
      { trial: "REWIND", population: "9,901 adults with type 2 diabetes", result: "12% reduction in major adverse cardiovascular events over 5.4 years" },
    ],
    regulatory: "FDA approved: Trulicity (2014, type 2 diabetes). Not approved for weight management.",
    sources: [
      { citation: "Gerstein HC et al. Dulaglutide and cardiovascular outcomes in type 2 diabetes (REWIND). Lancet. 2019;394:121–130.", url: "https://pubmed.ncbi.nlm.nih.gov/31189511/" },
    ],
  },

  mazdutide: {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "1.5 mg once weekly" },
      { step: "Stepwise", dose: "3 mg, then 4.5 mg or 6 mg at 4-week intervals" },
    ],
    timing: "Once weekly.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Not approved outside China"],
    sideEffects: [{ effect: "Nausea", rate: "Common" }, { effect: "Diarrhoea", rate: "Common" }],
    trials: [
      { trial: "GLORY-1", population: "610 Chinese adults with overweight or obesity", result: "12.6% weight loss at 6 mg over 48 weeks" },
    ],
    regulatory: "GLP-1 / glucagon dual agonist (Innovent / Eli Lilly). Approved in China in 2025; investigational elsewhere.",
    sources: [
      { citation: "Ji L et al. Mazdutide in Chinese adults with overweight or obesity (GLORY-1). Nat Med. 2025.", url: "https://pubmed.ncbi.nlm.nih.gov/40205200/" },
    ],
  },

  orforglipron: {
    source: "trial",
    titration: [
      { step: "Weeks 1–4", dose: "3 mg once daily", note: "Oral — no injection." },
      { step: "Stepwise", dose: "6 → 12 → 24 → 36 mg once daily at 4-week intervals" },
    ],
    timing:
      "Once daily, oral. Unlike oral semaglutide it is a non-peptide small molecule, so it does not need fasting or a water restriction.",
    contraindications: ["Not an approved medicine"],
    sideEffects: [
      { effect: "Nausea", rate: "~16–26%" },
      { effect: "Vomiting", rate: "~5–14%" },
      { effect: "Diarrhoea", rate: "~14–19%" },
    ],
    trials: [
      { trial: "ATTAIN-1", population: "3,127 adults with obesity, no diabetes", result: "12.4% mean weight loss at 36 mg over 72 weeks" },
      { trial: "ACHIEVE-1", population: "559 adults with type 2 diabetes", result: "HbA1c fell up to 1.6% at 40 weeks" },
    ],
    regulatory: "Investigational oral non-peptide GLP-1 agonist (Eli Lilly). Filed for review.",
    sources: [
      { citation: "Wharton S et al. Daily Oral Orforglipron for Weight Management (ATTAIN-1). N Engl J Med. 2025.", url: "https://pubmed.ncbi.nlm.nih.gov/40938492/" },
      { citation: "Frías JP et al. Efficacy and Safety of Oral Orforglipron in Type 2 Diabetes (ACHIEVE-1). N Engl J Med. 2025.", url: "https://pubmed.ncbi.nlm.nih.gov/40530754/" },
    ],
  },

  tesofensine: {
    source: "trial",
    titration: [{ step: "Phase 2 arms", dose: "0.25, 0.5 or 1.0 mg once daily, oral" }],
    timing: "Once daily in the morning — it is a monoamine reuptake inhibitor and interferes with sleep if taken late.",
    contraindications: ["Not approved in the US or EU"],
    cautions: [
      "Dose-dependent rise in heart rate and blood pressure",
      "Mood changes and insomnia were the reason the 1.0 mg arm was dropped",
    ],
    sideEffects: [
      { effect: "Dry mouth", rate: "Very common" },
      { effect: "Insomnia", rate: "Dose-dependent" },
      { effect: "Raised heart rate and blood pressure", rate: "Dose-dependent" },
      { effect: "Mood disturbance", rate: "Reported at 1.0 mg" },
    ],
    monitoring: [
      { marker: "Blood pressure and heart rate", why: "The dose-limiting effect in every trial", timing: "Baseline and ongoing" },
    ],
    trials: [
      { trial: "TIPO-1", population: "203 adults with obesity", result: "Up to 12.8% weight loss at 1.0 mg over 24 weeks" },
    ],
    regulatory: "Investigational. Approved in Mexico as Obesidex. Not approved in the US or EU.",
    sources: [
      { citation: "Astrup A et al. Effect of tesofensine on bodyweight loss, body composition, and quality of life in obese patients. Lancet. 2008;372:1906–1913.", url: "https://pubmed.ncbi.nlm.nih.gov/18950853/" },
    ],
  },

  aod9604: {
    source: "trial",
    titration: [{ step: "Phase 2b", dose: "1 mg once daily, subcutaneous", note: "The dose that failed its primary endpoint." }],
    timing: "Once daily in trials. Community use often places it in the morning, fasted — that timing has never been tested.",
    contraindications: ["Not an approved medicine"],
    sideEffects: [{ effect: "No signal distinguishable from placebo", pattern: "The 12-week trial reported a placebo-like safety profile" }],
    trials: [
      { trial: "Phase 2b (Metabolic Pharmaceuticals, 2007)", population: "536 adults with obesity", result: "No statistically significant weight loss versus placebo at 12 weeks — the trial that ended its development as a weight-loss drug" },
    ],
    regulatory:
      "Not approved as a drug anywhere. Holds US GRAS status as a food ingredient, which is not drug approval. Prohibited by WADA as a growth-hormone fragment.",
    sources: [
      { citation: "Heffernan M et al. The effects of human GH and its lipolytic fragment (AOD9604) on lipid metabolism. Endocrinology. 2001;142:5182–5189.", url: "https://pubmed.ncbi.nlm.nih.gov/11713213/" },
    ],
  },

  "5-amino-1mq": {
    source: "animal",
    timing: "Taken orally in community use. No human pharmacokinetic study has been published, so no timing is established.",
    contraindications: ["No human safety data of any kind"],
    cautions: [
      "Every circulating figure traces back to mouse work — there is no published human dose",
      "NNMT inhibition has not been studied for long-term consequences in people",
    ],
    trials: [
      { trial: "Neelakantan 2018 (preclinical)", population: "Diet-induced obese mice", result: "Reduced fat mass without changing food intake" },
    ],
    regulatory: "Not approved anywhere. Sold as a research chemical.",
    sources: [
      { citation: "Neelakantan H et al. Selective and membrane-permeable small molecule inhibitors of nicotinamide N-methyltransferase reverse high fat diet-induced obesity in mice. Biochem Pharmacol. 2018;147:141–152.", url: "https://pubmed.ncbi.nlm.nih.gov/29155147/" },
    ],
  },

  adipotide: {
    source: "animal",
    contraindications: ["No human trial has ever been completed"],
    cautions: [
      "Dose-dependent kidney toxicity was the finding that stopped development — it was visible in the primate study",
    ],
    trials: [
      { trial: "Barnhart 2011 (preclinical)", population: "Obese rhesus monkeys", result: "11% body-weight reduction in 4 weeks, with renal toxicity at the doses used" },
    ],
    regulatory: "Not approved. Development halted. No human data.",
    sources: [
      { citation: "Barnhart KF et al. A peptidomimetic targeting white fat causes weight loss and improved insulin resistance in obese monkeys. Sci Transl Med. 2011;3:108ra112.", url: "https://pubmed.ncbi.nlm.nih.gov/22072637/" },
    ],
  },

  aicar: {
    source: "animal",
    contraindications: ["No approved human use"],
    cautions: ["Prohibited by WADA at all times as a metabolic modulator"],
    regulatory: "Investigational. Prohibited in sport (WADA S4.4). Studied in humans only in small cardiac and metabolic settings.",
    sources: [
      { citation: "Narkar VA et al. AMPK and PPARδ agonists are exercise mimetics. Cell. 2008;134:405–415.", url: "https://pubmed.ncbi.nlm.nih.gov/18674809/" },
    ],
  },

  // ------------------------------------------------------------------- repair
  "bpc-157": {
    source: "community",
    titration: [
      { step: "No ladder exists", dose: "Community practice starts at the working amount", note: "There is no human titration schedule because there is no human trial to take one from." },
    ],
    cycle: {
      on: "4–8 weeks is the usual community run",
      off: "2–4 weeks",
      note: "Cycling is convention, not evidence — no study has compared continuous use with cycled use in people.",
    },
    timing:
      "Community practice splits the daily amount morning and evening, and often injects near the injury site. Neither the split nor the site placement has been tested in a human trial.",
    injectionSite:
      "Subcutaneous, commonly into the abdomen with rotation between quadrants. Injection near the injured area is widely practised on the theory of local action; the animal work showing benefit used both local and systemic routes.",
    contraindications: [
      "Active or previous cancer — the mechanism is pro-angiogenic, and growing new blood supply is the last thing a tumour needs encouraged",
      "Pregnancy and breastfeeding — no data",
    ],
    cautions: [
      "Prohibited by WADA under S0 (non-approved substances), so a tested athlete taking it will fail",
      "Research-grade supply is unregulated: purity, identity and sterility vary by vendor and lot",
      "No validated beyond-use period exists for a reconstituted vial",
    ],
    sideEffects: [
      { effect: "Injection-site reactions", pattern: "Redness or a short-lived lump; the most commonly reported effect" },
      { effect: "Blood-pressure changes", pattern: "Reported both directions in animal work; not characterised in people" },
      { effect: "Theoretical tumour-growth risk", pattern: "Mechanistic, from the angiogenic action — not observed, but not excluded either" },
    ],
    monitoring: [
      { marker: "CBC with differential", why: "A baseline to compare against if anything changes", timing: "Baseline, then at the end of a run" },
      { marker: "Comprehensive metabolic panel", why: "Liver and kidney function under an unregulated compound", timing: "Baseline, then at the end of a run" },
      { marker: "CRP or ESR", why: "If the point of the run is inflammation, this is the only objective read on it", timing: "Baseline, then every 4 weeks" },
      { marker: "Blood pressure", why: "The one reported systemic effect worth tracking at home", timing: "Weekly" },
    ],
    missedDose: "No validated rule — there is no label to take one from. Doubling up has no basis and is not what the animal protocols did.",
    trials: [
      { trial: "Animal tendon and ligament models", population: "Rats", result: "Accelerated healing of transected Achilles tendon and medial collateral ligament" },
      { trial: "Human safety work", population: "Small early-phase inflammatory bowel disease cohorts", result: "Tolerated; no efficacy endpoint was established" },
    ],
    regulatory:
      "Not approved anywhere. The FDA placed BPC-157 in Category 2 of its bulk-compounding list in 2023, citing significant safety risks, which bars it from 503A compounding. Prohibited by WADA.",
    timeline: [
      { timeframe: "Weeks 1–2", expected: "Nothing measurable is documented. Community reports at this point are anecdote." },
      { timeframe: "Weeks 4–8", expected: "The window community protocols target. No human trial has measured an endpoint here." },
    ],
    sources: [
      { citation: "Sikiric P et al. Stable gastric pentadecapeptide BPC 157: novel therapy in gastrointestinal tract. Curr Pharm Des. 2011;17:1612–1632.", url: "https://pubmed.ncbi.nlm.nih.gov/21548867/" },
      { citation: "Chang CH et al. The promoting effect of pentadecapeptide BPC 157 on tendon healing involves tendon outgrowth. J Appl Physiol. 2011;110:774–780.", url: "https://pubmed.ncbi.nlm.nih.gov/21030672/" },
      { citation: "FDA. List of bulk drug substances for compounding under section 503A — Category 2.", url: "https://www.fda.gov/drugs/human-drug-compounding/bulk-drug-substances-nominated-use-compounding-under-section-503a-federal-food-drug-and-cosmetic-act" },
    ],
  },

  "tb-500": {
    source: "community",
    cycle: {
      on: "Loading 4–6 weeks, then maintenance",
      off: "Community protocols pause after 8–12 weeks",
      note: "The loading-then-maintenance shape comes from community practice, not from a trial.",
    },
    timing: "Community practice doses twice weekly during loading, then weekly. No timing within the day is established.",
    injectionSite: "Subcutaneous or intramuscular. Because it acts systemically through cell migration, site placement matters less than it is claimed to for BPC-157.",
    contraindications: [
      "Active or previous cancer — thymosin β4 promotes cell migration and angiogenesis, both of which favour metastasis",
      "Pregnancy and breastfeeding — no data",
    ],
    cautions: [
      "Prohibited by WADA under S2 (peptide hormones and growth factors)",
      "Most product sold as TB-500 is the synthetic Ac-SDKP-like fragment, not full-length thymosin β4 — the two are not interchangeable and the human trials used the full protein",
    ],
    sideEffects: [
      { effect: "Injection-site reactions", pattern: "Most commonly reported" },
      { effect: "Transient fatigue or head-rush", pattern: "Anecdotal, concentrated in the loading phase" },
    ],
    monitoring: [
      { marker: "CBC with differential", why: "Baseline against an unregulated compound", timing: "Baseline and end of run" },
      { marker: "Comprehensive metabolic panel", why: "Liver and kidney function", timing: "Baseline and end of run" },
      { marker: "Creatine kinase", why: "Relevant when the run is for muscle injury", timing: "Baseline, then as symptoms change" },
    ],
    trials: [
      { trial: "Full-length thymosin β4 Phase 2 (dry eye)", population: "Adults with dry eye syndrome", result: "Tolerated; signal on symptom scores" },
      { trial: "Animal cardiac and wound models", population: "Mice and rats", result: "Improved cardiac repair after infarction and faster dermal wound closure" },
    ],
    regulatory: "Not approved. Prohibited by WADA. Full-length thymosin β4 has been through early human trials; the fragment sold as TB-500 has not.",
    sources: [
      { citation: "Goldstein AL et al. Thymosin β4: actin-sequestering protein moonlights to repair injured tissues. Trends Mol Med. 2005;11:421–429.", url: "https://pubmed.ncbi.nlm.nih.gov/16099219/" },
      { citation: "Bock-Marquette I et al. Thymosin β4 activates integrin-linked kinase and promotes cardiac cell migration, survival and cardiac repair. Nature. 2004;432:466–472.", url: "https://pubmed.ncbi.nlm.nih.gov/15565145/" },
    ],
  },

  "ghk-cu": {
    source: "trial",
    cycle: { on: "Topical use is continuous", note: "The cosmetic trials ran 12 weeks without a break." },
    timing: "Topical products are applied once or twice daily. Copper peptides and vitamin C or strong acids are usually separated to different times of day, since low pH destabilises the copper complex.",
    injectionSite: "The human evidence is topical. Injectable use has no controlled human trial behind it.",
    contraindications: ["Wilson's disease or any copper-handling disorder"],
    cautions: [
      "Light-sensitive — the blue colour fades as it degrades",
      "Injected copper peptides have no human safety data; the skin trials do not transfer",
    ],
    sideEffects: [
      { effect: "Skin irritation or redness", rate: "Uncommon in the topical trials" },
      { effect: "Temporary blue staining", pattern: "Cosmetic only, from the copper complex" },
    ],
    trials: [
      { trial: "Facial cream trial (Finkey 2005)", population: "71 women with photodamaged facial skin", result: "Improved skin density, thickness and wrinkle scores over 12 weeks" },
      { trial: "Leg-ulcer wound healing", population: "Adults with diabetic neuropathic ulcers", result: "Faster closure versus vehicle" },
    ],
    regulatory: "Sold as a cosmetic ingredient, which is not drug approval. Injectable GHK-Cu is not approved anywhere.",
    sources: [
      { citation: "Pickart L, Margolina A. Regenerative and Protective Actions of the GHK-Cu Peptide. Int J Mol Sci. 2018;19:1987.", url: "https://pubmed.ncbi.nlm.nih.gov/29986520/" },
      { citation: "Mulder GD et al. Enhanced healing of ulcers in patients with diabetes by topical treatment with glycyl-l-histidyl-l-lysine copper. Wound Repair Regen. 1994;2:259–269.", url: "https://pubmed.ncbi.nlm.nih.gov/17147644/" },
    ],
  },

  "thymosin-alpha-1": {
    source: "label",
    titration: [{ step: "Standard", dose: "1.6 mg subcutaneously twice weekly", note: "The Zadaxin regimen used in chronic hepatitis B." }],
    cycle: { on: "6 months in the hepatitis B label", note: "Course length is indication-specific." },
    timing: "Twice weekly, no food requirement.",
    injectionSite: "Subcutaneous, usually the thigh. Rotate.",
    contraindications: ["Immunosuppressive therapy after organ transplant — it stimulates the immune system it is being suppressed"],
    cautions: ["Autoimmune disease — the mechanism points the wrong way"],
    sideEffects: [
      { effect: "Injection-site discomfort", rate: "Most common" },
      { effect: "Transient flu-like symptoms", rate: "Uncommon" },
    ],
    monitoring: [
      { marker: "CBC with differential", why: "T-cell modulation is the mechanism; lymphocyte counts are the read", timing: "Baseline, then every 1–3 months" },
      { marker: "Liver panel", why: "The approved indications are hepatitis B and C", timing: "Per the indication being treated" },
    ],
    trials: [
      { trial: "Chronic hepatitis B meta-analysis", population: "Adults with chronic hepatitis B", result: "Higher sustained virological response versus untreated controls" },
      { trial: "Sepsis (China, 2013 and 2022)", population: "Adults with severe sepsis", result: "Mortality signal in favour; the larger 2022 trial did not reach significance" },
    ],
    regulatory:
      "Approved in over 30 countries as Zadaxin for chronic hepatitis B and as a vaccine adjuvant. Not FDA-approved in the US, where the FDA placed it in Category 2 of the 503A bulk-compounding list in 2023.",
    sources: [
      { citation: "Garaci E et al. Thymosin α1: from bench to bedside. Ann N Y Acad Sci. 2007;1112:225–234.", url: "https://pubmed.ncbi.nlm.nih.gov/17947593/" },
      { citation: "Liu F et al. Thymosin alpha 1 therapy in severe sepsis (TESTS). Crit Care. 2022.", url: "https://pubmed.ncbi.nlm.nih.gov/36100898/" },
    ],
  },

  kpv: {
    source: "animal",
    timing: "No human protocol exists. Animal work used oral, topical and injected routes depending on the model.",
    contraindications: ["No human trial data"],
    cautions: ["Every figure in circulation derives from rodent colitis and dermatitis models"],
    trials: [
      { trial: "Murine colitis models", population: "Mice with DSS-induced colitis", result: "Reduced inflammatory markers and improved histology at oral and rectal doses" },
    ],
    regulatory: "Not approved anywhere. KPV is the C-terminal tripeptide of α-MSH.",
    sources: [
      { citation: "Dalmasso G et al. PepT1-mediated tripeptide KPV uptake reduces intestinal inflammation. Gastroenterology. 2008;134:166–178.", url: "https://pubmed.ncbi.nlm.nih.gov/18061177/" },
    ],
  },

  "ll-37": {
    source: "animal",
    contraindications: ["No established human dosing"],
    cautions: [
      "Cytotoxic to host cells above a narrow concentration — the therapeutic window in vitro is tight",
      "Pro-inflammatory as well as antimicrobial, and has been implicated in psoriasis pathology",
    ],
    trials: [
      { trial: "Phase 1/2 topical (venous leg ulcers)", population: "Adults with hard-to-heal venous leg ulcers", result: "Healing signal at low topical doses; the highest dose arm did worse than placebo" },
    ],
    regulatory: "Not approved. The human cathelicidin peptide; investigational only.",
    sources: [
      { citation: "Grönberg A et al. Treatment with LL-37 is safe and effective in enhancing healing of hard-to-heal venous leg ulcers. Wound Repair Regen. 2014;22:613–621.", url: "https://pubmed.ncbi.nlm.nih.gov/25041740/" },
    ],
  },

  vip: {
    source: "clinic",
    timing: "Compounded intranasal VIP is typically dosed several times daily. The protocol comes from clinic practice, not a controlled trial.",
    contraindications: ["Hypotension — VIP is a potent vasodilator"],
    cautions: [
      "Extremely short half-life, which is why the compounded forms are intranasal rather than injected",
      "Blood pressure can drop sharply",
    ],
    sideEffects: [
      { effect: "Flushing and hypotension", pattern: "Mechanistic and dose-related" },
      { effect: "Diarrhoea", pattern: "VIP drives intestinal secretion — the defining feature of VIPoma" },
    ],
    monitoring: [
      { marker: "Blood pressure", why: "Vasodilation is the dose-limiting effect", timing: "Each dose change" },
    ],
    regulatory: "Not approved as a drug. Available through compounding pharmacies in some jurisdictions. Aviptadil (synthetic VIP) was studied for COVID-19 ARDS without securing approval.",
    sources: [
      { citation: "Said SI. Vasoactive intestinal peptide. J Endocrinol Invest. 1986;9:191–200.", url: "https://pubmed.ncbi.nlm.nih.gov/3011842/" },
    ],
  },

  "ara-290": {
    source: "trial",
    titration: [{ step: "Phase 2", dose: "4 mg once daily, subcutaneous, for 28 days" }],
    cycle: { on: "28 days in the published trial" },
    timing: "Once daily.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Not an approved medicine"],
    cautions: ["Designed specifically to lack erythropoietic activity, so it should not raise haematocrit — but that is a design intent, not a monitoring excuse"],
    monitoring: [
      { marker: "CBC with haematocrit", why: "Confirms the non-erythropoietic design holds in practice", timing: "Baseline and end of course" },
    ],
    trials: [
      { trial: "Phase 2 sarcoidosis neuropathy", population: "64 adults with sarcoidosis and small-fibre neuropathy", result: "Improved corneal nerve fibre area and pain scores over 28 days" },
    ],
    regulatory: "Investigational. An 11-amino-acid erythropoietin derivative with no haematopoietic action.",
    sources: [
      { citation: "Dahan A et al. ARA 290 improves symptoms in patients with sarcoidosis-associated small nerve fiber loss. Mol Med. 2013;19:334–345.", url: "https://pubmed.ncbi.nlm.nih.gov/24136731/" },
    ],
  },

  larazotide: {
    source: "trial",
    titration: [{ step: "Phase 2b", dose: "0.5 mg three times daily, oral, before meals" }],
    timing: "Oral, 15 minutes before each meal — it acts in the gut lumen on tight junctions, so it has to be there before the gluten is.",
    contraindications: ["Not an approved medicine"],
    sideEffects: [{ effect: "Headache", rate: "Comparable to placebo" }],
    trials: [
      { trial: "Phase 2b (Leffler 2015)", population: "342 adults with celiac disease on a gluten-free diet", result: "0.5 mg reduced symptoms versus placebo; higher doses did not" },
      { trial: "Phase 3 CedLara", population: "Adults with celiac disease", result: "Discontinued in 2022 after an interim analysis showed it was unlikely to meet its endpoint" },
    ],
    regulatory: "Investigational. Phase 3 halted for futility.",
    sources: [
      { citation: "Leffler DA et al. Larazotide acetate for persistent symptoms of celiac disease despite a gluten-free diet. Gastroenterology. 2015;148:1311–1319.", url: "https://pubmed.ncbi.nlm.nih.gov/25683116/" },
    ],
  },

  "thymosin-beta-4": {
    source: "trial",
    contraindications: ["Active or previous cancer — it promotes cell migration and angiogenesis"],
    cautions: ["Prohibited by WADA under S2"],
    trials: [
      { trial: "Phase 2 dry eye", population: "Adults with moderate-to-severe dry eye", result: "Improved symptom scores versus vehicle" },
      { trial: "Phase 2 pressure ulcers", population: "Adults with pressure ulcers", result: "Accelerated closure signal" },
    ],
    regulatory: "Investigational. The full-length 43-amino-acid protein, distinct from the fragment sold as TB-500. Prohibited by WADA.",
    sources: [
      { citation: "Sosne G et al. Thymosin beta 4: A novel corneal wound healing and anti-inflammatory agent. Clin Ophthalmol. 2007;1:201–207.", url: "https://pubmed.ncbi.nlm.nih.gov/19668473/" },
    ],
  },

  "pentadeca-arginate": {
    source: "community",
    cycle: { on: "Community protocols mirror BPC-157 at 4–8 weeks", note: "There is no trial to take a cycle length from." },
    contraindications: ["No published human or animal trial exists for this specific molecule"],
    cautions: [
      "Marketed as a more stable arginate salt of the BPC-157 sequence. The stability claim is a manufacturer claim — no peer-reviewed comparison has been published",
      "Appeared commercially after the FDA restricted BPC-157 compounding, and shares its evidence problem without sharing even its animal literature",
    ],
    regulatory: "Not approved. No regulatory status of its own.",
  },

  thymalin: {
    source: "clinic",
    titration: [{ step: "Russian clinical practice", dose: "10 mg intramuscularly daily for 5–10 days" }],
    cycle: { on: "5–10 day courses", off: "Repeated at intervals of several months in the longevity literature" },
    injectionSite: "Intramuscular.",
    contraindications: ["Not approved outside Russia and nearby states"],
    cautions: ["The long-term mortality data comes from a single research group and has not been replicated independently"],
    trials: [
      { trial: "Khavinson long-term cohort", population: "Elderly cohorts followed for 6–12 years", result: "Reported reduction in mortality and improved immune indices; not independently replicated" },
    ],
    regulatory: "Registered as a medicine in Russia. Not approved in the US or EU.",
    sources: [
      { citation: "Khavinson VK. Peptides and Ageing. Neuroendocrinol Lett. 2002;23 Suppl 3:11–144.", url: "https://pubmed.ncbi.nlm.nih.gov/12374906/" },
    ],
  },

  // ----------------------------------------------------------------- GH axis
  sermorelin: {
    source: "label",
    titration: [{ step: "Former US label", dose: "0.2–0.3 mg at bedtime, subcutaneous", note: "Geref, before it was withdrawn commercially in 2008." }],
    cycle: { on: "3–6 months in clinic practice", off: "Clinics commonly pause for 1 month" },
    timing:
      "At bedtime on an empty stomach. This is mechanistic rather than arbitrary: the largest natural GH pulse comes in early deep sleep, and food — carbohydrate especially — blunts the response.",
    injectionSite: "Subcutaneous, abdomen. Rotate.",
    contraindications: ["Active malignancy — GH and IGF-1 are growth signals"],
    cautions: [
      "Prohibited by WADA under S2",
      "Hypothyroidism blunts the GH response, so thyroid status is checked first in clinic practice",
    ],
    sideEffects: [
      { effect: "Injection-site redness or pain", rate: "Most common in the Geref trials" },
      { effect: "Flushing", rate: "Uncommon" },
      { effect: "Headache", rate: "Uncommon" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "The only practical read on whether a GH secretagogue is doing anything — GH itself is pulsatile and a single draw is meaningless", timing: "Baseline, then 8–12 weeks" },
      { marker: "Fasting glucose and HbA1c", why: "GH axis stimulation opposes insulin", timing: "Baseline, then every 3 months" },
      { marker: "TSH and free T4", why: "Thyroid status gates the GH response and can shift on treatment", timing: "Baseline, then every 6 months" },
    ],
    trials: [
      { trial: "Geref paediatric GH deficiency", population: "Children with idiopathic GH deficiency", result: "Increased growth velocity — the approved indication" },
    ],
    regulatory:
      "Was FDA-approved as Geref for paediatric GH deficiency; withdrawn from the US market in 2008 for commercial reasons, not safety. Still compounded. Prohibited by WADA.",
    sources: [
      { citation: "Walker RF. Sermorelin: a better approach to management of adult-onset growth hormone insufficiency? Clin Interv Aging. 2006;1:307–308.", url: "https://pubmed.ncbi.nlm.nih.gov/18046905/" },
    ],
  },

  tesamorelin: {
    source: "label",
    titration: [{ step: "Label", dose: "2 mg once daily, subcutaneous", note: "No ladder — the label starts and stays at 2 mg." }],
    cycle: { on: "Continuous", note: "The label notes benefit is lost after discontinuation; visceral fat returns." },
    timing: "Once daily. The label does not specify a time; trial dosing was in the evening.",
    injectionSite: "Abdomen, subcutaneous, rotating sites to limit lipoatrophy at the injection area.",
    contraindications: [
      "Active malignancy",
      "Pregnancy",
      "Disruption of the hypothalamic-pituitary axis from surgery, radiation or tumour",
    ],
    cautions: ["Prohibited by WADA under S2", "Glucose intolerance — tesamorelin worsens insulin sensitivity in some patients"],
    sideEffects: [
      { effect: "Injection-site erythema and pruritus", rate: "~25%" },
      { effect: "Arthralgia", rate: "~13%" },
      { effect: "Peripheral oedema", rate: "~6%" },
      { effect: "Raised blood glucose", rate: "Dose-related", pattern: "The main metabolic trade-off" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "Label-directed — stop if it rises persistently above the age-adjusted normal range", timing: "Baseline, then every 6 months" },
      { marker: "Fasting glucose and HbA1c", why: "The label flags glucose intolerance specifically", timing: "Baseline, then every 3 months" },
      { marker: "Visceral adipose tissue (CT or waist)", why: "The approved endpoint", timing: "Baseline, then 6 months" },
    ],
    trials: [
      { trial: "Phase 3 (Falutz 2007, 2010)", population: "Adults with HIV-associated lipodystrophy", result: "~15% reduction in visceral adipose tissue at 26 weeks" },
    ],
    regulatory: "FDA approved as Egrifta (2010) for excess abdominal fat in HIV-associated lipodystrophy. Prescription-only. Prohibited by WADA.",
    sources: [
      { citation: "Falutz J et al. Metabolic effects of a growth hormone-releasing factor in patients with HIV. N Engl J Med. 2007;357:2359–2370.", url: "https://pubmed.ncbi.nlm.nih.gov/18057338/" },
      { citation: "FDA prescribing information, Egrifta (tesamorelin) for injection.", url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s015lbl.pdf" },
    ],
  },

  ipamorelin: {
    source: "community",
    titration: [
      { step: "Stage A", dose: "100 mcg once daily", note: "Community starting point." },
      { step: "Stage B", dose: "100 mcg twice daily" },
      { step: "Stage C", dose: "200 mcg twice daily" },
      { step: "Stage D", dose: "300 mcg up to three times daily", note: "The upper end of community practice. No human trial used this schedule." },
    ],
    cycle: { on: "8–12 weeks", off: "4 weeks", note: "Convention, to limit receptor desensitisation. No trial has tested it." },
    timing:
      "Community practice puts a dose at bedtime on an empty stomach and, where split, 30–60 minutes before training. Food blunts the GH response; the bedtime placement rides the natural overnight pulse.",
    injectionSite: "Subcutaneous, abdomen. Rotate.",
    contraindications: ["Active malignancy — GH and IGF-1 are growth signals"],
    cautions: [
      "Prohibited by WADA under S2",
      "Selectivity is its selling point: unlike GHRP-6 and hexarelin it does not meaningfully raise cortisol or prolactin — but that is from receptor-binding work, not a long human trial",
    ],
    sideEffects: [
      { effect: "Injection-site reactions", pattern: "Most commonly reported" },
      { effect: "Headache", pattern: "Usually early and transient" },
      { effect: "Water retention or tingling in the hands", pattern: "Classic GH-axis effects; a sign the dose is high" },
      { effect: "Raised fasting glucose", pattern: "Mechanistic — GH opposes insulin" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "The practical read on GH-axis stimulation", timing: "Baseline, then 8–12 weeks" },
      { marker: "Fasting glucose and HbA1c", why: "GH axis stimulation raises both", timing: "Baseline, then every 3 months" },
      { marker: "Lipid panel", why: "GH changes lipid handling", timing: "Baseline, then every 6 months" },
      { marker: "TSH and free T4", why: "Thyroid status both gates and responds to the GH axis", timing: "Baseline, then every 6 months" },
    ],
    missedDose: "No validated rule exists. There is no label behind this compound.",
    trials: [
      { trial: "Early human pharmacology", population: "Healthy volunteers, intravenous", result: "Dose-dependent GH release without the cortisol and prolactin rise seen with GHRP-6; half-life about 2 hours" },
    ],
    regulatory: "Not approved anywhere. Development was discontinued after early trials. Prohibited by WADA.",
    sources: [
      { citation: "Raun K et al. Ipamorelin, the first selective growth hormone secretagogue. Eur J Endocrinol. 1998;139:552–561.", url: "https://pubmed.ncbi.nlm.nih.gov/9849822/" },
    ],
  },

  "cjc-1295-without-dac": {
    source: "community",
    cycle: { on: "8–12 weeks", off: "4 weeks" },
    timing:
      "Community practice doses before bed and sometimes post-training, fasted. The short action is the point — it is meant to add to a natural pulse rather than flatten it.",
    injectionSite: "Subcutaneous, abdomen.",
    contraindications: ["Active malignancy"],
    cautions: [
      "Prohibited by WADA under S2",
      "Frequently mislabelled: the no-DAC version is modified GRF (1-29), and vendors use the two names interchangeably even though the DAC version lasts a week and this one lasts about 30 minutes",
    ],
    monitoring: [
      { marker: "IGF-1", why: "The practical read on GH-axis stimulation", timing: "Baseline, then 8–12 weeks" },
      { marker: "Fasting glucose and HbA1c", why: "GH opposes insulin", timing: "Baseline, then every 3 months" },
    ],
    regulatory: "Not approved. Prohibited by WADA.",
    sources: [
      { citation: "Teichman SL et al. Prolonged stimulation of growth hormone and IGF-I secretion by CJC-1295. J Clin Endocrinol Metab. 2006;91:799–805.", url: "https://pubmed.ncbi.nlm.nih.gov/16352683/" },
    ],
  },

  "cjc-1295-with-dac": {
    source: "trial",
    cycle: { on: "8–12 weeks", off: "4 weeks" },
    timing:
      "Weekly or twice weekly. The albumin-binding tail stretches action to about a week, which means it raises GH as a continuous bleed rather than a pulse — the opposite of how the axis normally works, and the main argument against it.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Active malignancy"],
    cautions: [
      "Prohibited by WADA under S2",
      "A 2007 trial death in a related programme led to development being halted; the event was not conclusively attributed to the drug",
      "Continuous elevation rather than pulsatile release is a mechanistic concern for receptor desensitisation",
    ],
    monitoring: [
      { marker: "IGF-1", why: "Sustained elevation is the expected effect and the thing that needs a ceiling", timing: "Baseline, then every 8 weeks" },
      { marker: "Fasting glucose and HbA1c", why: "Continuous GH elevation opposes insulin more than pulsatile release does", timing: "Baseline, then every 3 months" },
    ],
    trials: [
      { trial: "Phase 1 (Teichman 2006)", population: "Healthy adults", result: "Single doses raised IGF-1 for 6 days or more; mean GH rose 2–10 fold" },
    ],
    regulatory: "Not approved. Development discontinued. Prohibited by WADA.",
    sources: [
      { citation: "Teichman SL et al. Prolonged stimulation of growth hormone and IGF-I secretion by CJC-1295. J Clin Endocrinol Metab. 2006;91:799–805.", url: "https://pubmed.ncbi.nlm.nih.gov/16352683/" },
    ],
  },

  "ghrp-2": {
    source: "trial",
    timing: "Fasted, since food blunts the GH response. Community practice splits doses morning, post-training and bedtime.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Active malignancy"],
    cautions: [
      "Prohibited by WADA under S2",
      "Raises cortisol and prolactin more than ipamorelin does",
    ],
    sideEffects: [
      { effect: "Increased appetite", pattern: "Less pronounced than GHRP-6 but still present" },
      { effect: "Raised cortisol and prolactin", pattern: "Dose-related" },
      { effect: "Water retention", pattern: "GH-axis effect" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "Read on GH-axis stimulation", timing: "Baseline, then 8–12 weeks" },
      { marker: "Prolactin and morning cortisol", why: "This GHRP moves both, unlike ipamorelin", timing: "Baseline, then 8–12 weeks" },
      { marker: "Fasting glucose", why: "GH opposes insulin", timing: "Baseline, then every 3 months" },
    ],
    trials: [
      { trial: "Human GH-stimulation pharmacology", population: "Healthy volunteers and GH-deficient adults", result: "Reliable dose-dependent GH release; used as a diagnostic GH-stimulation agent in Japan" },
    ],
    regulatory: "Not approved in the US or EU. Prohibited by WADA.",
    sources: [
      { citation: "Bowers CY. GH releasing peptides — structure and kinetics. J Pediatr Endocrinol. 1993;6:21–31.", url: "https://pubmed.ncbi.nlm.nih.gov/8374606/" },
    ],
  },

  "ghrp-6": {
    source: "trial",
    timing:
      "Fasted — and the empty stomach matters more here than for most, because the hunger surge is strongest when it is taken without food and is the defining feature of this compound.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Active malignancy"],
    cautions: ["Prohibited by WADA under S2", "Raises cortisol and prolactin"],
    sideEffects: [
      { effect: "Intense hunger", pattern: "Within 20–30 minutes; the most reliable effect and the reason it is a poor fit alongside a weight-loss protocol" },
      { effect: "Raised cortisol and prolactin", pattern: "Dose-related" },
      { effect: "Water retention and tingling hands", pattern: "GH-axis effects" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "Read on GH-axis stimulation", timing: "Baseline, then 8–12 weeks" },
      { marker: "Prolactin and morning cortisol", why: "Both rise with this compound", timing: "Baseline, then 8–12 weeks" },
    ],
    regulatory: "Not approved. Prohibited by WADA.",
    sources: [
      { citation: "Bowers CY et al. On the in vitro and in vivo activity of a new synthetic hexapeptide that acts on the pituitary to specifically release growth hormone. Endocrinology. 1984;114:1537–1545.", url: "https://pubmed.ncbi.nlm.nih.gov/6714155/" },
    ],
  },

  hexarelin: {
    source: "trial",
    cycle: {
      on: "Short runs only — commonly 2–4 weeks",
      note: "Desensitisation is faster and more pronounced than with the other GHRPs, and that is a documented pharmacological finding rather than a convention.",
    },
    timing: "Fasted.",
    contraindications: ["Active malignancy"],
    cautions: [
      "Prohibited by WADA under S2",
      "Raises cortisol and prolactin",
      "Tachyphylaxis: the GH response falls measurably within about two weeks of continuous use",
    ],
    monitoring: [
      { marker: "IGF-1", why: "Also the way to see the desensitisation arrive", timing: "Baseline, then every 4 weeks" },
      { marker: "Prolactin and cortisol", why: "Both rise", timing: "Baseline, then 4 weeks" },
    ],
    trials: [
      { trial: "Human pharmacology (Imbimbo 1994)", population: "Healthy volunteers", result: "Strong GH release; attenuated response on repeated dosing" },
    ],
    regulatory: "Not approved. Prohibited by WADA.",
    sources: [
      { citation: "Imbimbo BP et al. Growth hormone-releasing activity of hexarelin in humans. Eur J Clin Pharmacol. 1994;46:421–425.", url: "https://pubmed.ncbi.nlm.nih.gov/7957536/" },
    ],
  },

  "igf-1-lr3": {
    source: "animal",
    timing: "Community practice doses post-training. No human protocol exists.",
    injectionSite: "Subcutaneous. Requires an acidic solvent — it will not fully dissolve in bacteriostatic water.",
    contraindications: [
      "Active or previous cancer — IGF-1 is a direct mitogen, and this analogue is engineered to evade the binding proteins that normally restrain it",
      "Hypoglycaemia risk: it has insulin-like activity and can drop blood glucose sharply",
    ],
    cautions: [
      "Prohibited by WADA under S2",
      "The LR3 modification stops it binding IGFBPs, making it roughly 2–3 times more potent and far longer-lived than native IGF-1 — potency that cuts both ways",
    ],
    sideEffects: [
      { effect: "Hypoglycaemia", pattern: "The acute risk. Symptoms are the usual shakiness, sweating and confusion" },
      { effect: "Injection-site reactions", pattern: "Common, partly from the acidic solvent" },
    ],
    monitoring: [
      { marker: "Fasting glucose", why: "The insulin-like action is the immediate hazard", timing: "Frequently, including around doses" },
      { marker: "IGF-1", why: "Baseline matters because supraphysiological levels are the mechanism of concern", timing: "Baseline, then every 4–8 weeks" },
    ],
    regulatory: "Not approved. Prohibited by WADA. Native IGF-1 (mecasermin) is approved for severe primary IGF-1 deficiency; LR3 is not that drug.",
    sources: [
      { citation: "Tomas FM et al. Insulin-like growth factor-I (IGF-I) and especially IGF-I variants are anabolic in dexamethasone-treated rats. Biochem J. 1992;282:91–97.", url: "https://pubmed.ncbi.nlm.nih.gov/1540155/" },
    ],
  },

  "mk-677": {
    source: "trial",
    titration: [{ step: "Trial dose", dose: "25 mg once daily, oral", note: "The dose used in the 2-year Nass trial." }],
    cycle: { on: "Trials ran up to 2 years continuously", note: "Community cycling is convention; the longest trial did not cycle." },
    timing: "Once daily, usually at night because the sedative effect and appetite surge are easier to absorb during sleep.",
    contraindications: ["Active malignancy", "Congestive heart failure — fluid retention was a signal in the heart-failure trial"],
    cautions: [
      "Prohibited by WADA under S2",
      "Raises fasting glucose and reduces insulin sensitivity measurably — the clearest adverse finding in the long trials",
      "Oral and non-peptide, so it is not a peptide at all despite its company in this library",
    ],
    sideEffects: [
      { effect: "Increased appetite", rate: "Very common", pattern: "Often the dose-limiting effect" },
      { effect: "Fluid retention and oedema", rate: "Common", pattern: "Early, often settles" },
      { effect: "Raised fasting blood glucose", rate: "Measurable in trials", pattern: "Persistent — did not resolve over 2 years" },
      { effect: "Lethargy and vivid dreams", rate: "Common" },
      { effect: "Raised blood pressure", rate: "Reported" },
    ],
    monitoring: [
      { marker: "Fasting glucose and HbA1c", why: "The best-documented adverse effect — this one is not theoretical", timing: "Baseline, then every 3 months" },
      { marker: "IGF-1", why: "The efficacy read; levels rise substantially", timing: "Baseline, then 8–12 weeks" },
      { marker: "Comprehensive metabolic panel", why: "Fluid and electrolyte shifts with oedema", timing: "Baseline, then every 3–6 months" },
      { marker: "Blood pressure", why: "Fluid retention raises it", timing: "Weekly" },
    ],
    trials: [
      { trial: "Nass 2008", population: "65 healthy older adults, 2 years", result: "Restored IGF-1 to young-adult levels and added ~1.6 kg lean mass; fasting glucose rose and insulin sensitivity fell" },
      { trial: "Hip-fracture recovery", population: "Older adults after hip fracture", result: "No functional benefit despite the IGF-1 rise" },
    ],
    regulatory:
      "Not approved anywhere. Development was discontinued. Sold as a 'research chemical' and widely mislabelled as a SARM, which it is not. Prohibited by WADA.",
    sources: [
      { citation: "Nass R et al. Effects of an oral ghrelin mimetic on body composition and clinical outcomes in healthy older adults. Ann Intern Med. 2008;149:601–611.", url: "https://pubmed.ncbi.nlm.nih.gov/18981485/" },
    ],
  },

  hgh: {
    source: "label",
    titration: [
      { step: "Adult GH deficiency, label", dose: "0.15–0.3 mg daily, titrated by IGF-1", note: "Dose is set by the IGF-1 response, not by body weight, in adults." },
      { step: "Upward", dose: "Increase by 0.1–0.2 mg at 4–8 week intervals", note: "Until IGF-1 sits in the age-adjusted normal range." },
    ],
    cycle: { on: "Continuous for deficiency", note: "Replacement therapy, not a cycled compound." },
    timing: "Once daily, usually at bedtime to approximate the natural overnight pulse.",
    injectionSite: "Subcutaneous — abdomen, thigh or upper arm. Rotating matters here: repeated injections at one site cause lipoatrophy.",
    contraindications: [
      "Active malignancy",
      "Acute critical illness — mortality was higher on GH in the ICU trials",
      "Proliferative diabetic retinopathy",
      "Closed epiphyses when being used for height",
    ],
    cautions: [
      "Prohibited by WADA under S2 at all times",
      "Distribution for non-approved indications, including anti-ageing, is a federal offence in the US",
      "Insulin resistance rises; existing diabetes usually needs its treatment adjusted",
    ],
    sideEffects: [
      { effect: "Peripheral oedema", rate: "Common", pattern: "Dose-dependent, usually early" },
      { effect: "Arthralgia and myalgia", rate: "Common" },
      { effect: "Carpal tunnel syndrome", rate: "Dose-dependent" },
      { effect: "Insulin resistance and raised fasting glucose", rate: "Dose-dependent" },
      { effect: "Gynaecomastia", rate: "Uncommon" },
    ],
    monitoring: [
      { marker: "IGF-1", why: "The label titrates the dose by this value — above the age-adjusted upper limit means reduce", timing: "Baseline, then every 1–2 months during titration, then every 6 months" },
      { marker: "Fasting glucose and HbA1c", why: "GH directly opposes insulin", timing: "Baseline, then every 3–6 months" },
      { marker: "TSH and free T4", why: "GH replacement can unmask central hypothyroidism", timing: "Baseline, then every 6 months" },
      { marker: "Lipid panel", why: "Part of the standard GH-deficiency follow-up", timing: "Baseline, then annually" },
    ],
    regulatory:
      "FDA approved for specific deficiency and growth-failure indications. Prescription-only and a controlled distribution category in the US. Prohibited by WADA at all times.",
    sources: [
      { citation: "Molitch ME et al. Evaluation and Treatment of Adult Growth Hormone Deficiency: An Endocrine Society Clinical Practice Guideline. J Clin Endocrinol Metab. 2011;96:1587–1609.", url: "https://pubmed.ncbi.nlm.nih.gov/21602453/" },
    ],
  },

  hcg: {
    source: "label",
    titration: [
      { step: "Hypogonadotropic hypogonadism, label", dose: "1,000–2,000 IU two to three times weekly, intramuscular or subcutaneous" },
      { step: "Testosterone-preserving adjunct, clinic practice", dose: "250–500 IU two to three times weekly" },
    ],
    timing: "Two to three times weekly. No food requirement.",
    injectionSite: "Subcutaneous or intramuscular.",
    contraindications: [
      "Androgen-dependent cancer, including prostate cancer",
      "Precocious puberty",
      "Pregnancy",
    ],
    cautions: [
      "Prohibited by WADA under S2 for male athletes",
      "Supplied and dosed in international units — IU does not convert to mg by any general formula, so the whole calculation stays in IU",
    ],
    sideEffects: [
      { effect: "Gynaecomastia", pattern: "From aromatisation of the testosterone it stimulates" },
      { effect: "Injection-site pain", rate: "Common" },
      { effect: "Mood changes and acne", pattern: "Androgen-driven" },
      { effect: "Ovarian hyperstimulation syndrome", pattern: "In fertility use in women — a medical emergency" },
    ],
    monitoring: [
      { marker: "Total and free testosterone", why: "The point of the intervention in men", timing: "Baseline, then every 8–12 weeks" },
      { marker: "Oestradiol", why: "Rises with testosterone and drives gynaecomastia", timing: "Alongside testosterone" },
      { marker: "Haematocrit", why: "Androgen stimulation raises it; above about 54% is a reason to stop", timing: "Baseline, then every 3–6 months" },
      { marker: "PSA (men over 40)", why: "Androgen-dependent tissue", timing: "Baseline, then annually" },
    ],
    regulatory: "FDA approved for hypogonadotropic hypogonadism, prepubertal cryptorchidism and ovulation induction. Prescription-only. Prohibited by WADA in men.",
    sources: [
      { citation: "Coviello AD et al. Low-dose human chorionic gonadotropin maintains intratesticular testosterone in normal men with testosterone-induced gonadotropin suppression. J Clin Endocrinol Metab. 2005;90:2595–2602.", url: "https://pubmed.ncbi.nlm.nih.gov/15713727/" },
    ],
  },

  gonadorelin: {
    source: "label",
    titration: [{ step: "Diagnostic label", dose: "100 mcg subcutaneously or intravenously as a single dose", note: "Factrel was a diagnostic agent, not a treatment." }],
    timing:
      "Native GnRH has a half-life of two to ten minutes, so pulsatile delivery is the only way it works as therapy — in practice a programmable pump every 90 minutes. Twice-daily injection does not reproduce that.",
    contraindications: ["Hormone-sensitive malignancy"],
    cautions: [
      "Continuous rather than pulsatile exposure downregulates the receptor and shuts the axis off — the exact opposite of the intended effect",
    ],
    monitoring: [
      { marker: "LH and FSH", why: "The direct downstream read", timing: "Per the diagnostic protocol" },
      { marker: "Total testosterone", why: "The endpoint when used as a testicular-function adjunct", timing: "Every 8–12 weeks" },
    ],
    regulatory: "Was FDA approved as Factrel for diagnostic use; discontinued commercially in the US. Compounded for off-label use alongside testosterone therapy.",
    sources: [
      { citation: "Conn PM, Crowley WF. Gonadotropin-releasing hormone and its analogues. N Engl J Med. 1991;324:93–103.", url: "https://pubmed.ncbi.nlm.nih.gov/1898533/" },
    ],
  },

  "kisspeptin-10": {
    source: "trial",
    timing: "Trial administration was intravenous infusion or single subcutaneous injection; the half-life is only a few minutes.",
    contraindications: ["Not an approved medicine"],
    trials: [
      { trial: "Jayasena 2014", population: "Healthy men and women", result: "Dose-dependent LH release; explored for hypothalamic amenorrhoea and as a safer trigger in IVF" },
      { trial: "IVF trigger studies", population: "Women undergoing IVF", result: "Effective oocyte maturation trigger with lower ovarian hyperstimulation risk than hCG" },
    ],
    regulatory: "Investigational. Not approved for any indication.",
    sources: [
      { citation: "Jayasena CN et al. Kisspeptin-54 triggers egg maturation in women undergoing IVF. J Clin Invest. 2014;124:3667–3677.", url: "https://pubmed.ncbi.nlm.nih.gov/25036713/" },
    ],
  },

  // -------------------------------------------------------------------- neuro
  semax: {
    source: "clinic",
    titration: [{ step: "Russian clinical practice", dose: "200–600 mcg daily, intranasal, divided through the day" }],
    cycle: { on: "10–14 day courses in the Russian stroke protocols", off: "Courses are repeated rather than run continuously" },
    timing: "Intranasal, divided through the waking day — the half-life is minutes, so a single daily dose does not hold.",
    contraindications: ["Not approved outside Russia and nearby states"],
    cautions: ["Almost all clinical evidence is Russian-language and has not been independently replicated in Western trials"],
    sideEffects: [{ effect: "Nasal irritation", pattern: "From the intranasal route rather than the peptide" }],
    trials: [
      { trial: "Russian ischaemic stroke protocols", population: "Adults in the acute phase of ischaemic stroke", result: "Reported improvement in neurological recovery scores" },
    ],
    regulatory: "Registered as a medicine in Russia for stroke and cognitive indications. Not approved in the US or EU.",
    sources: [
      { citation: "Ashmarin IP et al. Semax in the treatment of ischaemic stroke. Zh Nevrol Psikhiatr. 1997.", url: "https://pubmed.ncbi.nlm.nih.gov/9221217/" },
    ],
  },

  selank: {
    source: "clinic",
    titration: [{ step: "Russian clinical practice", dose: "250–500 mcg daily, intranasal" }],
    cycle: { on: "10–14 day courses" },
    timing: "Intranasal, divided through the day.",
    contraindications: ["Not approved outside Russia"],
    cautions: [
      "Marketed as anxiolytic without benzodiazepine dependence — that claim rests on Russian trials that have not been replicated",
    ],
    trials: [
      { trial: "Russian generalised anxiety trials", population: "Adults with generalised anxiety disorder", result: "Anxiolytic effect reported as comparable to medazepam without sedation or withdrawal" },
    ],
    regulatory: "Registered in Russia. Not approved in the US or EU.",
    sources: [
      { citation: "Zozulya AA et al. The efficacy of Selank in anxiety-asthenic disorders. Zh Nevrol Psikhiatr. 2008;108:38–48.", url: "https://pubmed.ncbi.nlm.nih.gov/18454096/" },
    ],
  },

  dsip: {
    source: "trial",
    timing: "Studied as an intravenous infusion before sleep. Community use injects it subcutaneously in the evening — a route and timing that no trial established.",
    contraindications: ["Not an approved medicine"],
    cautions: [
      "The sleep findings are from small 1970s–80s studies and have never been reproduced at modern standards",
      "Despite the name, the evidence that it induces delta sleep in humans is weak",
    ],
    trials: [
      { trial: "Early human sleep studies", population: "Small cohorts with insomnia and chronic pain", result: "Inconsistent effects on sleep architecture; some analgesic signal" },
    ],
    regulatory: "Not approved anywhere.",
    sources: [
      { citation: "Schoenenberger GA. Characterization, properties and multivariate functions of delta-sleep-inducing peptide. Eur Neurol. 1984;23:321–345.", url: "https://pubmed.ncbi.nlm.nih.gov/6391924/" },
    ],
  },

  oxytocin: {
    source: "label",
    titration: [{ step: "Obstetric label", dose: "IV infusion titrated to uterine response", note: "The approved use is labour induction, not anything the research market sells it for." }],
    timing: "Intranasal research dosing is typically 30–45 minutes before the task being measured, because the central effect window is short.",
    contraindications: [
      "Pregnancy outside a supervised obstetric setting — it causes uterine contraction",
      "Any situation where vaginal delivery is contraindicated",
    ],
    cautions: [
      "Water intoxication and hyponatraemia with high doses and large fluid volumes",
      "How much intranasal oxytocin reaches the brain at all is still contested",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "Reported" },
      { effect: "Headache", rate: "Reported" },
      { effect: "Hyponatraemia", pattern: "With high-dose or prolonged administration" },
    ],
    trials: [
      { trial: "Intranasal social cognition trials", population: "Healthy adults and autistic populations", result: "Early positive findings largely failed to replicate in larger trials" },
    ],
    regulatory: "FDA approved as Pitocin for obstetric use, intravenous or intramuscular. Intranasal formulations are compounded or investigational.",
    sources: [
      { citation: "Leng G, Ludwig M. Intranasal Oxytocin: Myths and Delusions. Biol Psychiatry. 2016;79:243–250.", url: "https://pubmed.ncbi.nlm.nih.gov/26049207/" },
    ],
  },

  cerebrolysin: {
    source: "trial",
    titration: [{ step: "Clinical protocols", dose: "10–50 mL daily by intravenous infusion, in courses of 10–20 days" }],
    cycle: { on: "10–20 day courses", off: "Courses repeated at intervals of months" },
    injectionSite: "Intravenous infusion or intramuscular — not a subcutaneous compound.",
    contraindications: ["Epilepsy — seizures have been reported", "Severe renal impairment"],
    cautions: ["A porcine brain-derived peptide mixture rather than a single defined molecule, so batch composition varies"],
    sideEffects: [
      { effect: "Infusion-site reactions", rate: "Common" },
      { effect: "Dizziness and sweating", rate: "Reported, often with fast infusion" },
    ],
    trials: [
      { trial: "Cochrane review, acute ischaemic stroke", population: "Pooled stroke trials", result: "No convincing effect on death or dependency; most positive trials were small and industry-sponsored" },
      { trial: "Vascular dementia trials", population: "Adults with vascular dementia", result: "Modest cognitive improvement reported" },
    ],
    regulatory: "Approved in Russia, China and parts of Europe and Asia. Not approved in the US.",
    sources: [
      { citation: "Ziganshina LE et al. Cerebrolysin for acute ischaemic stroke. Cochrane Database Syst Rev. 2020.", url: "https://pubmed.ncbi.nlm.nih.gov/32662068/" },
    ],
  },

  noopept: {
    source: "trial",
    titration: [{ step: "Russian clinical practice", dose: "10 mg twice daily, oral" }],
    cycle: { on: "1.5–3 month courses" },
    timing: "Oral, twice daily.",
    contraindications: ["Not approved outside Russia", "Pregnancy and breastfeeding"],
    cautions: ["Irritability and sleep disturbance are reported at higher doses"],
    trials: [
      { trial: "Russian mild cognitive impairment trials", population: "Adults with vascular mild cognitive impairment", result: "Improved cognitive scores versus piracetam in Russian-language trials" },
    ],
    regulatory: "Registered as a medicine in Russia. Sold as a supplement in some countries; not approved in the US or EU.",
    sources: [
      { citation: "Ostrovskaya RU et al. The nootropic and neuroprotective proline-containing dipeptide noopept. J Psychopharmacol. 2007;21:611–619.", url: "https://pubmed.ncbi.nlm.nih.gov/17092975/" },
    ],
  },

  dihexa: {
    source: "animal",
    contraindications: ["No human trial of any kind has been conducted"],
    cautions: [
      "An extremely potent hepatocyte growth factor / c-Met activator — the same pathway implicated in several cancers",
      "Reported as roughly seven orders of magnitude more potent than BDNF in the original work, which is a reason for caution rather than enthusiasm",
    ],
    trials: [
      { trial: "McCoy 2013 (preclinical)", population: "Rats with scopolamine-induced cognitive deficit", result: "Reversed the deficit at oral and injected doses" },
    ],
    regulatory: "Not approved. No human data.",
    sources: [
      { citation: "McCoy AT et al. Evaluation of metabolically stabilized angiotensin IV analogs as procognitive/antidementia agents. J Pharmacol Exp Ther. 2013;344:141–154.", url: "https://pubmed.ncbi.nlm.nih.gov/23055539/" },
    ],
  },

  pinealon: {
    source: "clinic",
    cycle: { on: "10–20 day courses", off: "Repeated every few months in the Russian protocols" },
    contraindications: ["Not approved outside Russia"],
    cautions: ["A short synthetic tripeptide from the Khavinson bioregulator programme; evidence is almost entirely from that single group"],
    regulatory: "Sold as a dietary supplement in Russia. Not approved in the US or EU.",
    sources: [
      { citation: "Khavinson VK, Malinin VV. Gerontological Aspects of Genome Peptide Regulation. Karger. 2005.", url: "https://pubmed.ncbi.nlm.nih.gov/12374906/" },
    ],
  },

  // ----------------------------------------------------------------- cosmetic
  "pt-141": {
    source: "label",
    titration: [{ step: "Label", dose: "1.75 mg subcutaneously, as needed", note: "Vyleesi. At least 45 minutes before anticipated activity; no more than one dose in 24 hours and no more than eight per month." }],
    timing: "At least 45 minutes before anticipated sexual activity. On-demand, not scheduled.",
    injectionSite: "Abdomen or thigh, subcutaneous autoinjector.",
    contraindications: ["Uncontrolled hypertension", "Known cardiovascular disease"],
    cautions: [
      "Transient blood-pressure rise and heart-rate fall after each dose — the reason the cardiovascular contraindications exist",
      "Can darken skin, gums and existing moles with repeated use, and that change may not fully reverse",
      "Not for more than eight doses a month",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "40%", pattern: "The dominant effect; 13% needed an antiemetic in trials" },
      { effect: "Flushing", rate: "20%" },
      { effect: "Injection-site reactions", rate: "13%" },
      { effect: "Headache", rate: "11%" },
      { effect: "Focal hyperpigmentation", rate: "1%", pattern: "More likely with frequent dosing and in darker skin" },
    ],
    monitoring: [
      { marker: "Blood pressure", why: "The label's central safety concern — it rises transiently after each dose", timing: "Baseline, then if symptoms suggest it" },
    ],
    trials: [
      { trial: "RECONNECT (two Phase 3 trials)", population: "1,247 premenopausal women with hypoactive sexual desire disorder", result: "Statistically significant improvement in desire and distress scores versus placebo" },
    ],
    regulatory: "FDA approved as Vyleesi (2019) for hypoactive sexual desire disorder in premenopausal women. Prescription-only. Use in men is off-label and not approved.",
    sources: [
      { citation: "Kingsberg SA et al. Bremelanotide for the Treatment of Hypoactive Sexual Desire Disorder. Obstet Gynecol. 2019;134:899–908.", url: "https://pubmed.ncbi.nlm.nih.gov/31599840/" },
      { citation: "FDA prescribing information, Vyleesi (bremelanotide) injection.", url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210557s000lbl.pdf" },
    ],
  },

  "melanotan-ii": {
    source: "community",
    titration: [
      { step: "Community loading", dose: "250 mcg daily until the desired pigmentation appears" },
      { step: "Community maintenance", dose: "500–1,000 mcg once or twice weekly" },
    ],
    timing: "Community practice doses in the evening, on the theory that sleeping through the nausea is easier. No trial established this.",
    injectionSite: "Subcutaneous.",
    contraindications: [
      "Any personal or family history of melanoma or atypical naevi — it darkens and can change existing moles, which both raises risk concerns and masks the visual signs clinicians screen on",
    ],
    cautions: [
      "Priapism — erections lasting over four hours are a urological emergency and have been reported repeatedly",
      "Case reports link it to new and changing melanocytic lesions, and to at least one melanoma diagnosis after use",
      "Unregulated supply with documented contamination in seized samples",
      "Banned for sale in the UK, Australia and several EU states",
    ],
    sideEffects: [
      { effect: "Nausea", rate: "Very common", pattern: "Worst in the first hours after a dose and during loading" },
      { effect: "Facial flushing", rate: "Common" },
      { effect: "Spontaneous erections / priapism", rate: "Common in men", pattern: "The melanocortin-4 action; priapism is the emergency end of it" },
      { effect: "Darkening of existing moles and new naevi", rate: "Documented in case series" },
      { effect: "Appetite suppression", rate: "Reported" },
    ],
    monitoring: [
      { marker: "Full-body skin examination by a dermatologist", why: "The one genuinely important check — it changes the appearance of the lesions that skin-cancer screening depends on", timing: "Baseline, then annually" },
      { marker: "Blood pressure", why: "Melanocortin agonism affects it", timing: "Periodically" },
    ],
    regulatory:
      "Not approved anywhere. Sale is banned in the UK, Australia and several EU countries. Distinct from afamelanotide (Scenesse), which is an approved implant for erythropoietic protoporphyria.",
    sources: [
      { citation: "Hjuler KF, Lorentzen HF. Melanoma associated with the use of melanotan-II. Dermatology. 2014;228:34–36.", url: "https://pubmed.ncbi.nlm.nih.gov/24434492/" },
      { citation: "Habbema L et al. Risks of unregulated use of alpha-melanocyte-stimulating hormone analogues. Int J Dermatol. 2017;56:975–980.", url: "https://pubmed.ncbi.nlm.nih.gov/28670747/" },
    ],
  },

  "melanotan-i": {
    source: "label",
    titration: [{ step: "Scenesse label", dose: "16 mg implant every 2 months", note: "A subcutaneous implant, not an injection the user prepares." }],
    contraindications: ["Severe hepatic or renal impairment"],
    cautions: [
      "More selective than Melanotan II and without its priapism and nausea profile, but the approved product is an implant placed by a clinician",
      "Skin monitoring is required under the approved programme",
    ],
    sideEffects: [
      { effect: "Implant-site reactions", rate: "Common" },
      { effect: "Nausea", rate: "~19%" },
      { effect: "Headache", rate: "~20%" },
    ],
    monitoring: [
      { marker: "Full-body skin examination", why: "Required twice yearly under the approved programme", timing: "Every 6 months" },
    ],
    trials: [
      { trial: "Phase 3 (Langendonk 2015)", population: "Adults with erythropoietic protoporphyria", result: "Increased pain-free sun exposure time" },
    ],
    regulatory: "Approved as Scenesse (afamelanotide) implant for erythropoietic protoporphyria — EMA 2014, FDA 2019. Prescription and clinician-administered.",
    sources: [
      { citation: "Langendonk JG et al. Afamelanotide for Erythropoietic Protoporphyria. N Engl J Med. 2015;373:48–59.", url: "https://pubmed.ncbi.nlm.nih.gov/26132941/" },
    ],
  },

  glutathione: {
    source: "trial",
    titration: [{ step: "Oral trial dose", dose: "250–1,000 mg daily, oral, for up to 6 months" }],
    timing: "Oral forms are taken daily. IV administration is a clinic procedure.",
    contraindications: ["Asthma — inhaled and some parenteral forms have triggered bronchospasm"],
    cautions: [
      "The FDA has warned about compounded IV glutathione for skin lightening, including reports of serious reactions",
      "Light-sensitive and oxidises quickly once in solution",
    ],
    trials: [
      { trial: "Richie 2015", population: "54 healthy adults, 6 months oral", result: "Raised body glutathione stores at 250 mg and 1,000 mg daily" },
    ],
    regulatory: "Available as a supplement. Injectable glutathione is not FDA-approved; its use for skin lightening has been the subject of FDA warnings.",
    sources: [
      { citation: "Richie JP et al. Randomized controlled trial of oral glutathione supplementation on body stores of glutathione. Eur J Nutr. 2015;54:251–263.", url: "https://pubmed.ncbi.nlm.nih.gov/24791752/" },
    ],
  },

  // ---------------------------------------------------------------- longevity
  epithalon: {
    source: "clinic",
    titration: [{ step: "Russian protocol", dose: "5–10 mg daily for 10–20 days" }],
    cycle: { on: "10–20 day courses", off: "Repeated every 4–6 months", note: "The course-and-pause shape comes from the Khavinson programme." },
    contraindications: ["Not approved anywhere"],
    cautions: [
      "The telomerase-activation claim rests on in-vitro work; telomerase activation is also a hallmark of cancer cells, which cuts against the anti-ageing framing",
      "The long-term human mortality data comes from one research group and has not been independently replicated",
    ],
    trials: [
      { trial: "Khavinson long-term cohort", population: "Elderly Russian cohorts over 6–12 years", result: "Reported lower mortality and normalised melatonin rhythm; single-group data, not replicated" },
    ],
    regulatory: "Not approved in the US or EU. Sold as a research chemical.",
    sources: [
      { citation: "Khavinson VK et al. Epithalon peptide induces telomerase activity and telomere elongation in human somatic cells. Bull Exp Biol Med. 2003;135:590–592.", url: "https://pubmed.ncbi.nlm.nih.gov/12937682/" },
    ],
  },

  "ss-31": {
    source: "trial",
    titration: [{ step: "Phase 3", dose: "40 mg once daily, subcutaneous", note: "The elamipretide dose in the primary mitochondrial myopathy programme." }],
    cycle: { on: "Continuous in trials" },
    timing: "Once daily.",
    injectionSite: "Subcutaneous.",
    contraindications: ["Approved only for a single rare indication — not for general use"],
    sideEffects: [
      { effect: "Injection-site reactions", rate: "Very common", pattern: "The dominant adverse effect across the programme" },
    ],
    trials: [
      { trial: "MMPOWER-3", population: "218 adults with primary mitochondrial myopathy", result: "Missed its primary endpoints at 24 weeks" },
      { trial: "Barth syndrome programme", population: "Patients with Barth syndrome", result: "Supported the 2025 approval after an extended open-label assessment" },
    ],
    regulatory: "Approved by the FDA in 2025 as Forzinity (elamipretide) for Barth syndrome. Not approved for mitochondrial myopathy, ageing or any performance use.",
    sources: [
      { citation: "Karaa A et al. A randomized crossover trial of elamipretide in adults with primary mitochondrial myopathy. J Cachexia Sarcopenia Muscle. 2020;11:909–918.", url: "https://pubmed.ncbi.nlm.nih.gov/32436636/" },
    ],
  },

  "mots-c": {
    source: "animal",
    timing: "No human protocol exists. Community practice injects two or three times weekly, which is convention rather than evidence.",
    injectionSite: "Subcutaneous.",
    contraindications: ["No completed human trial"],
    cautions: ["A mitochondrial-derived peptide with genuinely interesting exercise-mimetic animal data and essentially no human dosing literature"],
    trials: [
      { trial: "Lee 2015 (preclinical)", population: "Mice on a high-fat diet", result: "Prevented diet-induced obesity and improved insulin sensitivity" },
    ],
    regulatory: "Not approved. No human efficacy trial completed.",
    sources: [
      { citation: "Lee C et al. The mitochondrial-derived peptide MOTS-c promotes metabolic homeostasis and reduces obesity and insulin resistance. Cell Metab. 2015;21:443–454.", url: "https://pubmed.ncbi.nlm.nih.gov/25738459/" },
    ],
  },

  "foxo4-dri": {
    source: "animal",
    contraindications: ["No human trial of any kind"],
    cautions: [
      "The mechanism is deliberately triggering cell death in senescent cells. In mice that was targeted; in a human nobody has established what else dies",
      "Every circulating figure is scaled from the 2017 mouse paper, and animal dosing does not scale directly to humans",
    ],
    trials: [
      { trial: "Baar 2017 (preclinical)", population: "Aged and progeroid mice", result: "Restored fur density, fitness and renal function by selectively clearing senescent cells" },
    ],
    regulatory: "Not approved. No human data.",
    sources: [
      { citation: "Baar MP et al. Targeted Apoptosis of Senescent Cells Restores Tissue Homeostasis in Response to Chemotoxicity and Aging. Cell. 2017;169:132–147.", url: "https://pubmed.ncbi.nlm.nih.gov/28340339/" },
    ],
  },

  nad: {
    source: "clinic",
    titration: [{ step: "Clinic practice", dose: "250–1,000 mg by slow intravenous infusion", note: "Infusion rate is the limiting factor, not the total." }],
    timing:
      "Infused slowly — typically over 2–4 hours. Pushing it faster is what produces the chest tightness and nausea people describe, so the rate is the whole protocol.",
    contraindications: ["No approved indication"],
    cautions: [
      "Subcutaneous injection is painful and poorly characterised; most clinic use is intravenous",
      "The precursor supplements (NR, NMN) have human trials; IV NAD+ itself largely does not",
      "The FDA moved NMN out of supplement status in 2022, which is a regulatory distinction worth knowing",
    ],
    sideEffects: [
      { effect: "Chest tightness, flushing, nausea during infusion", pattern: "Rate-dependent — slowing the drip usually settles it" },
      { effect: "Injection-site pain", pattern: "Prominent with the subcutaneous route" },
    ],
    trials: [
      { trial: "Precursor trials (NR and NMN)", population: "Healthy and older adults", result: "Reliably raise blood NAD+ levels; clinical benefit remains unproven" },
    ],
    regulatory: "Not an approved drug. IV NAD+ is offered through clinics and compounding pharmacies without an approved indication.",
    sources: [
      { citation: "Rajman L et al. Therapeutic Potential of NAD-Boosting Molecules: The In Vivo Evidence. Cell Metab. 2018;27:529–547.", url: "https://pubmed.ncbi.nlm.nih.gov/29514064/" },
    ],
  },

  humanin: {
    source: "animal",
    contraindications: ["No human trial"],
    cautions: ["A mitochondrial-derived peptide studied observationally in humans — higher endogenous levels correlate with longevity, which is not the same as a reason to inject it"],
    trials: [
      { trial: "Preclinical neuroprotection models", population: "Rodent models of Alzheimer's disease", result: "Protected neurons against amyloid-beta toxicity" },
    ],
    regulatory: "Not approved. No human dosing established.",
    sources: [
      { citation: "Yen K et al. The emerging role of the mitochondrial-derived peptide humanin in stress resistance. J Mol Endocrinol. 2013;50:R11–R19.", url: "https://pubmed.ncbi.nlm.nih.gov/23239898/" },
    ],
  },

  cartalax: {
    source: "clinic",
    cycle: { on: "10–20 day courses", off: "Repeated every few months" },
    contraindications: ["Not approved outside Russia"],
    cautions: ["Another Khavinson short-peptide bioregulator; the evidence base has the same single-group limitation as Epithalon and Thymalin"],
    regulatory: "Sold as a supplement in Russia. Not approved in the US or EU.",
  },
};

/** The sourced detail for a compound, or null when none has been recorded. */
export function detailFor(slug: string): PeptideDetail | null {
  return PEPTIDE_DETAIL[slug] ?? null;
}

/** True when a compound has anything beyond the core entry. */
export function hasDetail(slug: string): boolean {
  return slug in PEPTIDE_DETAIL;
}

export const DETAIL_COVERAGE = Object.keys(PEPTIDE_DETAIL).length;
