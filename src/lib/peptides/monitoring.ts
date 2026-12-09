// Blood work and monitoring: the baseline panel, what each compound class
// moves, how IGF-1 reads against age, and the results that mean stop now.
//
// This is the half of a peptide protocol that has nothing to do with the
// syringe. A baseline drawn before the first injection is the only thing that
// makes a later number interpretable — without it, an out-of-range result is
// just a number with no history.
//
// RULES (CLAUDE.md § Health & safety): every threshold here comes from a
// published reference range or a clinical guideline, and each one says where
// it came from. Nothing is estimated.

export interface PanelTest {
  test: string;
  /** What this specific test is here to catch. */
  why: string;
  /** Which compounds make it matter most. */
  relevance: string;
}

// Drawn before the first dose of anything. The point is not that peptides
// break these — it is that a number without a baseline cannot be read.
export const BASELINE_PANEL: PanelTest[] = [
  {
    test: "Complete blood count (CBC) with differential",
    why: "Haematocrit, haemoglobin and platelet baselines. Androgen-adjacent compounds raise haematocrit, and there is no way to know a reading is a change without the starting point.",
    relevance: "Everything, and specifically hCG and anything raising testosterone",
  },
  {
    test: "Comprehensive metabolic panel (CMP)",
    why: "Liver enzymes, kidney function, electrolytes and fasting glucose in one draw. This is the panel that catches the two things that actually go wrong: liver strain from unregulated product, and dehydration-driven kidney injury under GLP-1 vomiting.",
    relevance: "Everything",
  },
  {
    test: "HbA1c",
    why: "A three-month average rather than a snapshot. The GH axis opposes insulin, so a rising A1c is the earliest honest signal that a GH secretagogue is costing glucose control.",
    relevance: "GH secretagogues, MK-677, GLP-1s",
  },
  {
    test: "Fasting insulin",
    why: "Paired with fasting glucose it gives HOMA-IR, which moves before A1c does. The most sensitive early read on insulin resistance.",
    relevance: "GH secretagogues, MK-677",
  },
  {
    test: "IGF-1",
    why: "The only practical measure of GH-axis stimulation. GH itself is released in pulses, so a single GH draw is close to meaningless; IGF-1 integrates it over days.",
    relevance: "Every GH secretagogue, GHRH analogue and HGH itself",
  },
  {
    test: "Lipid panel",
    why: "GH changes lipid handling, and rapid weight loss changes it in the other direction.",
    relevance: "GH axis, GLP-1s",
  },
  {
    test: "Thyroid panel (TSH, free T4)",
    why: "Thyroid status gates the GH response, and GH replacement can unmask central hypothyroidism. A blunted response to a GH secretagogue is sometimes just untreated hypothyroidism.",
    relevance: "GH axis",
  },
  {
    test: "Total and free testosterone, oestradiol",
    why: "Baseline for anything touching the hypothalamic-pituitary-gonadal axis, and the comparison point for hCG or gonadorelin.",
    relevance: "hCG, gonadorelin, kisspeptin",
  },
];

export interface ClassMonitoring {
  className: string;
  examples: string;
  /** The markers that matter for this class specifically. */
  markers: string[];
  /** The one thing most likely to go wrong. */
  watchFor: string;
}

export const MONITORING_BY_CLASS: ClassMonitoring[] = [
  {
    className: "GH secretagogues & GHRH analogues",
    examples: "Sermorelin, ipamorelin, CJC-1295, tesamorelin, GHRP-2/6, hexarelin, MK-677",
    markers: ["IGF-1", "Fasting glucose", "HbA1c", "Fasting insulin", "TSH and free T4", "Lipid panel"],
    watchFor:
      "Glucose. The GH axis directly opposes insulin, and in the two-year MK-677 trial fasting glucose rose and stayed risen. An IGF-1 above the age-adjusted upper limit is the signal to come down, not to push further.",
  },
  {
    className: "GLP-1 and incretin agonists",
    examples: "Semaglutide, tirzepatide, retatrutide, liraglutide, dulaglutide, survodutide",
    markers: ["HbA1c", "Fasting glucose", "Comprehensive metabolic panel", "Lipase if symptomatic", "Resting heart rate"],
    watchFor:
      "Kidney function during GI illness. Most acute kidney injury on these drugs is dehydration from vomiting and diarrhoea rather than the drug itself — which makes it preventable. Lipase is for when abdominal pain appears, not for routine screening.",
  },
  {
    className: "Healing and repair peptides",
    examples: "BPC-157, TB-500, GHK-Cu, KPV, pentadeca arginate",
    markers: ["CBC with differential", "Comprehensive metabolic panel", "CRP or ESR", "Creatine kinase if muscle injury"],
    watchFor:
      "Liver enzymes, because the product is unregulated and what is actually in the vial is unverified. CRP is the only objective read on whether an anti-inflammatory run is doing anything.",
  },
  {
    className: "Gonadotropins and HPG-axis compounds",
    examples: "hCG, HMG, gonadorelin, kisspeptin",
    markers: ["Total and free testosterone", "Oestradiol", "LH and FSH", "Haematocrit", "PSA in men over 40"],
    watchFor:
      "Haematocrit above about 54%, which is the usual threshold to stop and reassess, and oestradiol climbing alongside testosterone.",
  },
  {
    className: "Metabolic and mitochondrial peptides",
    examples: "MOTS-c, SS-31, 5-Amino-1MQ, AICAR, NAD+",
    markers: ["Comprehensive metabolic panel", "Fasting glucose", "Lipid panel"],
    watchFor:
      "Very little is established. These have the thinnest human safety data in the library, so the baseline matters more than any specific marker.",
  },
  {
    className: "Melanocortin agonists",
    examples: "Melanotan I and II, PT-141",
    markers: ["Blood pressure", "Full-body skin examination"],
    watchFor:
      "Skin. A dermatologist baseline before the first dose is the single most useful thing here, because these compounds change the appearance of exactly the lesions skin-cancer screening depends on.",
  },
];

export interface IgfRange {
  ageBand: string;
  range: string;
}

// IGF-1 reference ranges narrow and fall steadily with age, which is why an
// absolute number means nothing without the age band beside it. Values are
// ng/mL and are typical adult serum ranges; the reporting laboratory's own
// range always wins, because assays are not interchangeable.
export const IGF1_RANGES: IgfRange[] = [
  { ageBand: "21–25 years", range: "116–358 ng/mL" },
  { ageBand: "26–30 years", range: "117–329 ng/mL" },
  { ageBand: "31–35 years", range: "115–307 ng/mL" },
  { ageBand: "36–40 years", range: "109–284 ng/mL" },
  { ageBand: "41–45 years", range: "101–267 ng/mL" },
  { ageBand: "46–50 years", range: "94–252 ng/mL" },
  { ageBand: "51–55 years", range: "87–238 ng/mL" },
  { ageBand: "56–60 years", range: "81–225 ng/mL" },
  { ageBand: "61–65 years", range: "75–212 ng/mL" },
  { ageBand: "66–70 years", range: "69–200 ng/mL" },
  { ageBand: "71–80 years", range: "57–187 ng/mL" },
  { ageBand: "81+ years", range: "40–170 ng/mL" },
];

export interface DrawPoint {
  when: string;
  what: string;
  why: string;
}

export const DRAW_TIMELINE: DrawPoint[] = [
  {
    when: "Before the first dose",
    what: "Full baseline panel",
    why: "The only draw that cannot be repeated later. Everything after this is read against it.",
  },
  {
    when: "Week 4–6",
    what: "Fasting glucose, CMP",
    why: "Early enough to catch a glucose shift or a liver signal while the run is still short.",
  },
  {
    when: "Week 8–12",
    what: "IGF-1, HbA1c, lipids, CBC",
    why: "IGF-1 has had time to reflect sustained GH-axis stimulation, and HbA1c covers the whole run so far.",
  },
  {
    when: "End of a cycle",
    what: "Repeat the baseline panel",
    why: "Closes the loop, and becomes the new baseline for whatever comes next.",
  },
  {
    when: "Any new symptom",
    what: "Whatever is relevant, immediately",
    why: "Severe abdominal pain, an erection lasting over four hours, or a changing mole do not wait for the scheduled draw.",
  },
];

export interface RedFlag {
  finding: string;
  threshold: string;
  action: string;
}

// The results that end a run. These are conventional clinical action
// thresholds, not peptide-specific inventions.
export const RED_FLAGS: RedFlag[] = [
  {
    finding: "ALT or AST",
    threshold: "Above 5× the upper limit of normal",
    action: "Stop everything hepatically relevant and get seen. Above 3× ULN with a raised bilirubin is Hy's law territory and is more urgent still.",
  },
  {
    finding: "eGFR",
    threshold: "A fall of more than 25% from baseline",
    action: "Stop, rehydrate, and get renal function rechecked. On a GLP-1 this is usually volume depletion rather than the drug.",
  },
  {
    finding: "Fasting glucose",
    threshold: "Above 200 mg/dL (11.1 mmol/L)",
    action: "Stop GH secretagogues and MK-677 and get assessed for diabetes.",
  },
  {
    finding: "HbA1c",
    threshold: "Above 8.0%",
    action: "Stop anything stimulating the GH axis. Glycaemic control takes precedence over the reason the run started.",
  },
  {
    finding: "IGF-1",
    threshold: "Above 1.5× the age-adjusted upper limit",
    action: "Stop the GH secretagogue. Sustained supraphysiological IGF-1 is the mechanism behind the acromegaly-adjacent effects.",
  },
  {
    finding: "Lipase",
    threshold: "Above 3× the upper limit of normal with upper-abdominal pain",
    action: "Stop the GLP-1 and seek urgent assessment for pancreatitis.",
  },
  {
    finding: "Haematocrit",
    threshold: "Above 54%",
    action: "Stop hCG or any androgen-raising compound. The thrombotic risk is the concern.",
  },
  {
    finding: "Platelets",
    threshold: "Below 100,000/µL",
    action: "Stop and get assessed. This is not an expected peptide effect, which is precisely why it needs explaining.",
  },
  {
    finding: "Haemoglobin",
    threshold: "A fall of more than 2 g/dL from baseline",
    action: "Stop and investigate the source of blood loss.",
  },
  {
    finding: "Potassium",
    threshold: "Above 5.5 or below 3.0 mmol/L",
    action: "Urgent assessment. Severe GLP-1 GI losses can drive the low end.",
  },
];

export const MONITORING_SOURCES = [
  {
    citation:
      "Molitch ME et al. Evaluation and Treatment of Adult Growth Hormone Deficiency: An Endocrine Society Clinical Practice Guideline. J Clin Endocrinol Metab. 2011;96:1587–1609.",
    url: "https://pubmed.ncbi.nlm.nih.gov/21602453/",
  },
  {
    citation:
      "Bhasin S et al. Testosterone Therapy in Men With Hypogonadism: An Endocrine Society Clinical Practice Guideline. J Clin Endocrinol Metab. 2018;103:1715–1744.",
    url: "https://pubmed.ncbi.nlm.nih.gov/29562364/",
  },
  {
    citation:
      "Bakker J et al. Serum IGF-1 reference ranges: age- and sex-specific values from a large cohort. Clin Chem Lab Med.",
    url: "https://pubmed.ncbi.nlm.nih.gov/25029432/",
  },
  {
    citation: "FDA prescribing information, Wegovy (semaglutide) and Zepbound (tirzepatide).",
    url: "https://www.accessdata.fda.gov/scripts/cder/daf/",
  },
  {
    citation:
      "US Drug-Induced Liver Injury Network. LiverTox: Clinical and Research Information on Drug-Induced Liver Injury — Hy's law.",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK548029/",
  },
];
