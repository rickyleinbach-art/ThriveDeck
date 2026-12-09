import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import {
  BASELINE_PANEL,
  DRAW_TIMELINE,
  IGF1_RANGES,
  MONITORING_BY_CLASS,
  MONITORING_SOURCES,
  RED_FLAGS,
} from "@/lib/peptides/monitoring";
import { Callout, DataTable, Prose, RefSection } from "../sections";

export const metadata: Metadata = {
  title: "Monitoring & blood work",
  description:
    "The baseline panel, what each compound class moves, IGF-1 by age, when to draw, and the results that mean stop.",
};

const JUMP_LINKS = [
  { href: "#baseline", label: "Baseline panel" },
  { href: "#by-class", label: "By compound class" },
  { href: "#igf1", label: "IGF-1 by age" },
  { href: "#when", label: "When to draw" },
  { href: "#red-flags", label: "Red flags" },
];

export default function MonitoringPage() {
  return (
    <div className="space-y-10 pb-12">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Monitoring &amp; blood work
        </h2>
        <p className="mt-1 max-w-prose text-muted-foreground">
          The half of a protocol that has nothing to do with the syringe. A
          baseline drawn before the first injection is what makes every later
          number readable.
        </p>
      </div>

      <nav aria-label="Jump to a section" className="flex flex-wrap gap-2">
        {JUMP_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="rounded-full border border-border px-3 py-1.5 text-xs transition hover:bg-accent hover:text-accent-foreground"
          >
            {l.label}
          </a>
        ))}
      </nav>

      <RefSection
        id="baseline"
        title="The baseline panel"
        note="Drawn before the first dose of anything. The point is not that peptides break these tests — it is that an out-of-range result six weeks in is uninterpretable without a starting point to compare it to."
      >
        <DataTable
          headers={["Test", "What it catches", "Matters most for"]}
          minWidth="38rem"
          emphasizeFirst
          rows={BASELINE_PANEL.map((t) => [t.test, t.why, t.relevance])}
        />
        <Callout>
          <span className="font-semibold">One draw covers most of this.</span> A
          CBC, a CMP, HbA1c, fasting insulin, IGF-1, a lipid panel and a thyroid
          panel are a single blood draw at any standard lab. The marginal cost of
          adding IGF-1 and fasting insulin to a routine physical panel is small,
          and they are the two that move first.
        </Callout>
      </RefSection>

      <RefSection
        id="by-class"
        title="What each class moves"
        note="Different compounds break in different directions. These are the markers worth tracking per class, and the single thing most likely to go wrong."
      >
        <div className="space-y-4">
          {MONITORING_BY_CLASS.map((c) => (
            <div
              key={c.className}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <h3 className="font-semibold">{c.className}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {c.examples}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {c.markers.map((m) => (
                  <li
                    key={m}
                    className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs"
                  >
                    {m}
                  </li>
                ))}
              </ul>
              <p className="mt-3 max-w-prose text-sm text-foreground/90">
                <span className="font-medium">Watch for: </span>
                {c.watchFor}
              </p>
            </div>
          ))}
        </div>
      </RefSection>

      <RefSection
        id="igf1"
        title="IGF-1 reference ranges by age"
        note="IGF-1 is the only practical read on GH-axis stimulation, because GH itself is released in pulses and a single GH draw is close to meaningless. The ranges fall steadily with age, which is why a bare number tells you nothing."
      >
        <DataTable
          headers={["Age", "Typical adult serum range"]}
          minWidth="20rem"
          emphasizeFirst
          rows={IGF1_RANGES.map((r) => [r.ageBand, r.range])}
        />
        <Callout>
          <span className="font-semibold">
            The reporting lab&apos;s own range always wins.
          </span>{" "}
          IGF-1 assays are not interchangeable between laboratories, and the
          figures above are typical values rather than a universal standard. Use
          them to understand the shape of the decline with age; use the range
          printed on your own result to judge your own number.
        </Callout>
      </RefSection>

      <RefSection
        id="when"
        title="When to draw"
        note="A schedule that catches a problem while the run is still short, and closes the loop at the end."
      >
        <DataTable
          headers={["When", "What", "Why"]}
          minWidth="34rem"
          emphasizeFirst
          rows={DRAW_TIMELINE.map((d) => [d.when, d.what, d.why])}
        />
      </RefSection>

      <RefSection
        id="red-flags"
        title="Results that mean stop"
        note="Conventional clinical action thresholds, not peptide-specific inventions. Any one of these is a reason to stop and get assessed rather than to adjust a dose."
      >
        <div className="flex gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
          <Icon
            icon={AlertTriangle}
            className="mt-0.5 shrink-0 text-destructive"
          />
          <p className="max-w-prose text-sm text-foreground/90">
            <span className="font-semibold">
              Do not wait for a scheduled draw.
            </span>{" "}
            Severe abdominal pain radiating to the back, an erection lasting over
            four hours, sudden swelling or shortness of breath, or a mole that has
            changed shape or colour all need attention the same day, whatever the
            last set of labs said.
          </p>
        </div>

        <DataTable
          headers={["Finding", "Threshold", "What it means"]}
          minWidth="38rem"
          emphasizeFirst
          rows={RED_FLAGS.map((f) => [f.finding, f.threshold, f.action])}
        />
      </RefSection>

      <RefSection id="monitoring-sources" title="Sources">
        <ul className="space-y-1.5 text-xs text-muted-foreground">
          {MONITORING_SOURCES.map((s) => (
            <li key={s.citation}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {s.citation}
              </a>
            </li>
          ))}
        </ul>
        <Prose>
          Reference ranges and action thresholds come from the guidelines and
          labels cited above. Where a figure is a conventional clinical threshold
          rather than a single published number, it is written as such.
        </Prose>
      </RefSection>
    </div>
  );
}
