import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import {
  DUE_STATE_LABELS,
  monitoringDue,
  type DueItem,
  type DueState,
} from "@/lib/peptides/monitoring-due";
import type { Peptide } from "@/lib/peptides/types";
import type { LabResult } from "@/lib/health/types";

const STATE_CLASSES: Record<DueState, string> = {
  overdue: "border-destructive/40 bg-destructive/10 text-destructive",
  due: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  upcoming: "border-border bg-muted text-muted-foreground",
  logged: "border-primary/40 bg-primary/10 text-primary",
  continuous: "border-border bg-muted text-muted-foreground",
  "symptom-only": "border-border bg-muted text-muted-foreground",
  unscheduled: "border-border bg-muted text-muted-foreground",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DueRow({ item }: { item: DueItem }) {
  const weeks = Math.floor(item.weeksOnProtocol);
  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-1.5 border-t border-border py-3 first:border-0 first:pt-0">
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
          STATE_CLASSES[item.state]
        )}
      >
        {DUE_STATE_LABELS[item.state]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">
          {item.marker.label}
          <span className="ml-2 font-normal text-muted-foreground">
            for {item.peptideName}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {item.why}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {item.timing} · week {weeks} of this protocol
          {item.dueOn && ` · checkpoint ${formatDate(item.dueOn)}`}
          {item.lastLogged &&
            ` · last logged ${item.lastLogged.value} ${item.lastLogged.unit} on ${formatDate(item.lastLogged.collectedOn)}`}
        </span>
      </span>
    </li>
  );
}

// Joins the reference library's monitoring schedule to what is actually being
// run and what has actually been drawn. Only renders when something is
// outstanding — a quiet panel is the normal state and does not need saying.
export function MonitoringDuePanel({
  peptides,
  labs,
}: {
  peptides: Peptide[];
  labs: LabResult[];
}) {
  const all = monitoringDue(peptides, labs);
  // "Logged" and the two untimed categories are reference, not a to-do list.
  const outstanding = all.filter(
    (i) => i.state === "overdue" || i.state === "due" || i.state === "upcoming"
  );
  if (outstanding.length === 0) return null;

  const overdue = outstanding.filter((i) => i.state === "overdue").length;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Icon
            icon={Activity}
            className={overdue > 0 ? "text-destructive" : "text-primary"}
          />
          <div>
            <h3 className="font-semibold">Monitoring due</h3>
            <p className="text-xs text-muted-foreground">
              {overdue > 0
                ? `${overdue} overdue against the schedule for what you're running`
                : "Scheduled against the protocols you're currently running"}
            </p>
          </div>
        </div>
        <Link
          href="/peptides/reference/monitoring"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          Reference ranges
          <ArrowRight aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="mt-4">
        {outstanding.map((item) => (
          <DueRow key={item.key} item={item} />
        ))}
      </ul>

      <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
        Checkpoints come from each compound&apos;s sourced monitoring schedule in
        the reference library, counted from the start date on your protocol. A
        lab result logged on or after a checkpoint clears it.
      </p>
    </div>
  );
}
