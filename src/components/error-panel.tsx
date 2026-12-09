import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Icon } from "@/components/ui/icon";

// Shared by the route error boundaries and the 404 page.
//
// No hooks and no "use client", so it renders inside the client error
// boundaries and inside the server-rendered not-found alike. `onRetry` is only
// ever passed from a client boundary — a function prop cannot cross the server
// boundary, and not-found has nothing to retry anyway.
//
// It takes a `reference` (Next's error digest), never an error message. A
// failed query's message can contain the rows it was reading, and those rows
// are health metrics, lab results and medication records. The digest is what
// correlates to the real server-side error without putting any of that on
// screen.

export function ErrorPanel({
  icon,
  title,
  body,
  reference,
  onRetry,
  homeHref = "/dashboard",
  homeLabel = "Back to dashboard",
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  reference?: string;
  onRetry?: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon icon={icon} size="lg" />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{body}</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-soft transition hover:opacity-90"
            >
              Try again
            </button>
          )}
          <Link
            href={homeHref}
            className="inline-flex h-10 shrink-0 items-center rounded-full border border-primary px-4 text-sm font-medium text-foreground transition hover:bg-primary/10"
          >
            {homeLabel}
          </Link>
        </div>

        {reference && (
          <p className="mt-6 font-mono text-xs text-muted-foreground">
            Reference: {reference}
          </p>
        )}
      </div>
    </div>
  );
}
