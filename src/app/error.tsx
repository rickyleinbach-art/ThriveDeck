"use client";

import { AlertTriangle } from "lucide-react";
import { ErrorPanel } from "@/components/error-panel";

// Boundary for everything outside the dashboard shell: the marketing page,
// onboarding and the auth routes. The dashboard has its own, so that one can
// keep the nav around it.
//
// Nothing is logged here. The error object can carry query detail, and this
// app's queries read health metrics, lab results and medication records —
// CLAUDE.md is explicit that those never reach a log. The digest is enough to
// find the real error server-side.

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPanel
      icon={AlertTriangle}
      title="Something went wrong"
      body="That page didn't load. Trying again usually clears it — your data hasn't been touched."
      reference={error.digest}
      onRetry={reset}
      homeHref="/"
      homeLabel="Go home"
    />
  );
}
