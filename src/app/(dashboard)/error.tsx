"use client";

import { AlertTriangle } from "lucide-react";
import { ErrorPanel } from "@/components/error-panel";

// Dashboard boundary. Sits inside the (dashboard) layout, so the sidebar and
// bottom nav stay rendered and the failure is contained to the page body —
// you can navigate to another module instead of being stranded.
//
// As with the root boundary: digest only, never the error message, because the
// queries behind these pages read health data.

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPanel
      icon={AlertTriangle}
      title="This page didn't load"
      body="Something failed while loading this module. Your logged data is safe — nothing was written."
      reference={error.digest}
      onRetry={reset}
    />
  );
}
