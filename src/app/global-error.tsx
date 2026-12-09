"use client";

// Last resort: this replaces the ROOT layout, so the theme provider, the fonts
// and globals.css are all gone by the time it renders. Everything here is
// therefore self-contained inline styling with a prefers-color-scheme block —
// design tokens are not available, and reaching for them would render this
// screen unstyled exactly when it is the only thing on screen.
//
// It deliberately shows `digest` and never `error.message`. A failed query can
// carry row values in its message, and those rows are health metrics, lab
// results and medication records. CLAUDE.md forbids logging them; printing them
// onto a full-page error screen would be worse. `digest` is the server-side
// correlation id, which is what you actually need to find the real error.

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          background: "#0B0F14",
          color: "#F3F5F7",
        }}
      >
        <style>{`
          @media (prefers-color-scheme: light) {
            body { background: #FFFFFF !important; color: #0B0F14 !important; }
            .gl-sub { color: #586474 !important; }
            .gl-card { border-color: #E0E5EB !important; }
          }
        `}</style>
        <main style={{ maxWidth: "26rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600, margin: 0 }}>
            ThriveDeck couldn&apos;t load
          </h1>
          <p
            className="gl-sub"
            style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: "#9AA6B6" }}
          >
            Something failed before the app could start. Your data is safe — this
            is a display problem, not a data one.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              height: "2.75rem",
              padding: "0 1.25rem",
              borderRadius: "9999px",
              border: "none",
              background: "#00CC8F",
              color: "#0B0F14",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error.digest && (
            <p
              className="gl-sub"
              style={{
                marginTop: "1.5rem",
                fontSize: "0.75rem",
                color: "#9AA6B6",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              Reference: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
