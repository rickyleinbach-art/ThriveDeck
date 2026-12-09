import { cuesFor } from "@/lib/exercise/form-cues";

// Shared by the exercise library and the active workout screen.
//
// No hooks and no "use client", so it renders server-side in the library (which
// must stay a Server Component — its rows carry a server-action delete form)
// and client-side inside the active workout. Native <details> is what makes
// that possible: a disclosure with no state to own.
//
// The cue table is ~7 KB gzipped and is bundled rather than fetched. The
// exercise is chosen client-side mid-workout, so cues cannot be resolved on the
// server ahead of time — and this is a PWA, so a round-trip would fail in a gym
// with no signal, which is exactly when you want them.

function CueList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h4>
      <ul className="mt-1.5 space-y-1">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-foreground/90">
            <span
              aria-hidden
              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FormCuesDisclosure({
  exerciseName,
  notes,
  className,
}: {
  exerciseName: string;
  /** The exercise's own description, when it has one. */
  notes?: string | null;
  className?: string;
}) {
  const cues = cuesFor(exerciseName);

  // Nothing written and nothing noted: render no disclosure at all rather than
  // an empty one. Same rule the peptide reference follows.
  if (!cues && !notes) return null;

  return (
    <details className={className}>
      <summary className="cursor-pointer text-xs font-medium text-primary hover:underline">
        {cues ? "Form cues" : "Notes"}
      </summary>
      <div className="mt-3 space-y-3 border-l border-border pl-3">
        {cues && (
          <>
            <CueList title="Setup" items={cues.setup} />
            <CueList title="Execution" items={cues.execution} />
            <CueList title="Common faults" items={cues.faults} />
          </>
        )}
        {notes && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Your notes
            </h4>
            <p className="mt-1.5 text-sm text-foreground/90">{notes}</p>
          </div>
        )}
      </div>
    </details>
  );
}
