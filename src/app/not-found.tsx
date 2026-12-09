import { Compass } from "lucide-react";
import { ErrorPanel } from "@/components/error-panel";

// 404. A Server Component — there is nothing to retry, so no `onRetry` and no
// client bundle for this route.

export default function NotFound() {
  return (
    <ErrorPanel
      icon={Compass}
      title="Page not found"
      body="That link doesn't lead anywhere. It may have moved, or never existed."
      homeHref="/dashboard"
      homeLabel="Back to dashboard"
    />
  );
}
