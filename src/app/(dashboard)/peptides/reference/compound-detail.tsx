"use client";

import { AlertTriangle, Ban, ExternalLink, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import type { PeptideDetail } from "@/lib/peptides/reference-detail";

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h4>
      <div className="mt-2 text-sm text-foreground/90">{children}</div>
    </div>
  );
}

function MiniTable({
  headers,
  rows,
  minWidth = "26rem",
}: {
  headers: string[];
  rows: React.ReactNode[][];
  minWidth?: string;
}) {
  return (
    <div className="-mx-4 overflow-x-auto px-4">
      <table className="w-full text-sm" style={{ minWidth }}>
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            {headers.map((h) => (
              <th key={h} className="pb-2 pr-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i} className="border-t border-border align-top">
              {cells.map((cell, j) => (
                <td key={j} className="py-2 pr-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// The sourced depth behind a compound: how the dose is laddered, how it is
// cycled and timed, who must not take it, what to watch on labs, and the
// papers the whole thing rests on.
export function CompoundDetail({ detail }: { detail: PeptideDetail }) {
  const practical = [
    detail.timing && ["Timing", detail.timing],
    detail.injectionSite && ["Site", detail.injectionSite],
    detail.cycle &&
      [
        "Cycle",
        [detail.cycle.on, detail.cycle.off && `${detail.cycle.off} off`]
          .filter(Boolean)
          .join(" · "),
      ],
    detail.missedDose && ["Missed dose", detail.missedDose],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      {detail.titration && detail.titration.length > 0 && (
        <Block title="Dose ladder">
          <ol className="space-y-2">
            {detail.titration.map((s, i) => (
              <li
                key={s.step}
                className="flex gap-3 rounded-xl border border-border p-3"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold tabular-nums text-primary">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs uppercase tracking-wider text-muted-foreground">
                    {s.step}
                  </span>
                  <span className="mt-0.5 block font-medium tabular-nums">
                    {s.dose}
                  </span>
                  {s.note && (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {s.note}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </Block>
      )}

      {practical.length > 0 && (
        <Block title="How it is run">
          <dl className="space-y-2.5">
            {practical.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
            {detail.cycle?.note && (
              <div className="text-xs text-muted-foreground">
                {detail.cycle.note}
              </div>
            )}
          </dl>
        </Block>
      )}

      {/* SAFETY: hard stops get the loudest treatment on the entry. */}
      {detail.contraindications && detail.contraindications.length > 0 && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3">
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-destructive">
            <Icon icon={Ban} size="sm" />
            Do not use if
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
            {detail.contraindications.map((c) => (
              <li key={c} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-destructive"
                />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {detail.cautions && detail.cautions.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <Icon icon={AlertTriangle} size="sm" />
            Take care with
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
            {detail.cautions.map((c) => (
              <li key={c} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500"
                />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {detail.sideEffects && detail.sideEffects.length > 0 && (
        <Block title="Side effects">
          <MiniTable
            headers={["Effect", "Rate", "Pattern"]}
            rows={detail.sideEffects.map((s) => [
              <span key="e" className="font-medium">
                {s.effect}
              </span>,
              <span key="r" className="tabular-nums text-muted-foreground">
                {s.rate ?? "—"}
              </span>,
              <span key="p" className="text-muted-foreground">
                {s.pattern ?? "—"}
              </span>,
            ])}
            minWidth="30rem"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            A rate is shown only where a trial measured one. A dash means it was
            reported without a number, not that it is rare.
          </p>
        </Block>
      )}

      {detail.monitoring && detail.monitoring.length > 0 && (
        <Block title="What to watch on labs">
          <MiniTable
            headers={["Marker", "Why", "When"]}
            rows={detail.monitoring.map((m) => [
              <span key="m" className="font-medium">
                {m.marker}
              </span>,
              <span key="w" className="text-muted-foreground">
                {m.why}
              </span>,
              <span key="t" className="whitespace-nowrap text-muted-foreground">
                {m.timing}
              </span>,
            ])}
            minWidth="34rem"
          />
        </Block>
      )}

      {detail.timeline && detail.timeline.length > 0 && (
        <Block title="Timeline">
          <MiniTable
            headers={["When", "What is documented"]}
            rows={detail.timeline.map((t) => [
              <span key="w" className="whitespace-nowrap font-medium">
                {t.timeframe}
              </span>,
              <span key="e" className="text-muted-foreground">
                {t.expected}
              </span>,
            ])}
          />
        </Block>
      )}

      {detail.trials && detail.trials.length > 0 && (
        <Block title="Trial evidence">
          <MiniTable
            headers={["Trial", "Population", "Result"]}
            rows={detail.trials.map((t) => [
              <span key="t" className="font-medium">
                {t.trial}
              </span>,
              <span key="p" className="text-muted-foreground">
                {t.population}
              </span>,
              <span key="r" className="text-muted-foreground">
                {t.result}
              </span>,
            ])}
            minWidth="36rem"
          />
        </Block>
      )}

      {detail.regulatory && (
        <Block title="Regulatory status">
          <p className="rounded-xl border border-border bg-muted/40 p-3">
            {detail.regulatory}
          </p>
        </Block>
      )}

    </>
  );
}

// Rendered separately from the rest of the detail so citations stay at the
// bottom of the entry, under everything they support.
export function SourcesBlock({
  sources,
}: {
  sources: NonNullable<PeptideDetail["sources"]>;
}) {
  return (
    <Block title="Sources">
      <ul className="space-y-1.5 text-xs text-muted-foreground">
        {sources.map((s) => (
          <li key={s.citation}>
            {s.url ? (
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1 text-primary hover:underline"
              >
                <span>{s.citation}</span>
                <ExternalLink aria-hidden className="mt-0.5 h-3 w-3 shrink-0" />
              </a>
            ) : (
              s.citation
            )}
          </li>
        ))}
      </ul>
    </Block>
  );
}

// Shown in place of the detail blocks when nothing has been sourced yet.
// Saying so is the point — CLAUDE.md forbids filling the gap with an estimate.
export function NoDetailNotice({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex gap-2 rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground",
        className
      )}
    >
      <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>
        No sourced titration, monitoring or trial detail is recorded for this
        compound yet. Rather than estimate one, this entry stops at what the core
        reference has.
      </span>
    </p>
  );
}
