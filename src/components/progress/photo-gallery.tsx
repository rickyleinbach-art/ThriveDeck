"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { ArrowLeftRight, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { deleteProgressPhoto } from "@/lib/weight/actions";
import type { ProgressPhotoWithUrl } from "@/lib/weight/queries";

function shortDate(iso: string): string {
  return iso.slice(0, 10);
}

function weightLabel(kg: number | null): string | null {
  return kg == null ? null : `${kg.toFixed(1)} kg`;
}

/**
 * The photo grid, plus the two things it never had: a full-size view and a
 * before/after comparison. Thumbnails stay object-cover so the grid lines up,
 * but every larger view is object-contain — a progress photo cropped to a
 * square is the one thing this feature cannot afford.
 */
export function PhotoGallery({ photos }: { photos: ProgressPhotoWithUrl[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const viewing = photos.find((p) => p.id === viewingId) ?? null;
  const pair = picked
    .map((id) => photos.find((p) => p.id === id))
    .filter((p): p is ProgressPhotoWithUrl => Boolean(p));

  const closeOverlay = useCallback(() => {
    setViewingId(null);
    if (pair.length === 2) setPicked([]);
  }, [pair.length]);

  // Escape closes whichever overlay is open, the way any lightbox should.
  useEffect(() => {
    if (!viewing && pair.length !== 2) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeOverlay();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing, pair.length, closeOverlay]);

  function togglePick(id: string) {
    setPicked((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      // Two at a time: a third pick drops the oldest rather than refusing.
      return current.length < 2 ? [...current, id] : [current[1], id];
    });
  }

  function handleDelete(photo: ProgressPhotoWithUrl) {
    const when = shortDate(photo.takenAt);
    if (!window.confirm(`Delete the photo from ${when}? This can't be undone.`)) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteProgressPhoto(photo.id);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setViewingId(null);
      setPicked((current) => current.filter((x) => x !== photo.id));
      router.refresh();
    });
  }

  // Always read oldest -> newest, whichever order they were tapped in. Without
  // this the arrow can point backwards and the weight change flips sign, so
  // picking the newer photo first would report a loss as a gain.
  const ordered = [...pair].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const delta =
    ordered.length === 2 && ordered[0].weightKg != null && ordered[1].weightKg != null
      ? ordered[1].weightKg - ordered[0].weightKg
      : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {comparing
            ? "Pick two photos to compare."
            : `${photos.length} photo${photos.length === 1 ? "" : "s"} · tap to view full size.`}
        </p>
        <Button
          type="button"
          variant={comparing ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setComparing((on) => !on);
            setPicked([]);
          }}
        >
          <Icon icon={ArrowLeftRight} size="sm" className="mr-1.5" />
          {comparing ? "Done" : "Compare"}
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo) => {
          const order = picked.indexOf(photo.id);
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => (comparing ? togglePick(photo.id) : setViewingId(photo.id))}
              className="group space-y-1 text-left"
              aria-label={
                comparing
                  ? `Select photo from ${shortDate(photo.takenAt)} to compare`
                  : `View photo from ${shortDate(photo.takenAt)} full size`
              }
            >
              <div
                className={`relative aspect-square overflow-hidden rounded-lg border transition ${
                  order >= 0
                    ? "border-primary ring-2 ring-primary"
                    : "border-border group-hover:border-primary/50"
                }`}
              >
                {photo.signedUrl ? (
                  <Image
                    src={photo.signedUrl}
                    alt={`Progress photo from ${shortDate(photo.takenAt)}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                    Unavailable
                  </div>
                )}
                {order >= 0 && (
                  <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {order + 1}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {shortDate(photo.takenAt)}
                {weightLabel(photo.weightKg) && ` · ${weightLabel(photo.weightKg)}`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Full-size view */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-background/97 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Progress photo from ${shortDate(viewing.takenAt)}`}
        >
          <div className="flex items-center justify-between gap-3 pb-3">
            <div>
              <p className="text-sm font-medium">{shortDate(viewing.takenAt)}</p>
              {weightLabel(viewing.weightKg) && (
                <p className="text-xs text-muted-foreground">{weightLabel(viewing.weightKg)}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete photo"
                className="text-destructive"
                disabled={pending}
                onClick={() => handleDelete(viewing)}
              >
                <Icon icon={Trash2} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close"
                onClick={closeOverlay}
              >
                <Icon icon={X} />
              </Button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            {viewing.signedUrl ? (
              <Image
                src={viewing.signedUrl}
                alt={`Progress photo from ${shortDate(viewing.takenAt)}`}
                fill
                className="object-contain"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                This photo could not be loaded. Reload the page and try again.
              </div>
            )}
          </div>
          {viewing.notes && (
            <p className="pt-3 text-sm text-muted-foreground">{viewing.notes}</p>
          )}
        </div>
      )}

      {/* Before / after */}
      {pair.length === 2 && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-background/97 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Compare progress photos"
        >
          <div className="flex items-center justify-between gap-3 pb-3">
            <div>
              <p className="text-sm font-medium">
                {shortDate(ordered[0].takenAt)} → {shortDate(ordered[1].takenAt)}
              </p>
              {delta != null && (
                <p className="text-xs text-muted-foreground">
                  {delta < 0 ? "−" : "+"}
                  {Math.abs(delta).toFixed(1)} kg over the period
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close"
              onClick={closeOverlay}
            >
              <Icon icon={X} />
            </Button>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
            {ordered.map((photo) => (
              <div key={photo.id} className="flex min-h-0 flex-col">
                <div className="relative min-h-0 flex-1">
                  {photo.signedUrl ? (
                    <Image
                      src={photo.signedUrl}
                      alt={`Progress photo from ${shortDate(photo.takenAt)}`}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                      Unavailable
                    </div>
                  )}
                </div>
                <p className="pt-2 text-center text-xs text-muted-foreground">
                  {shortDate(photo.takenAt)}
                  {weightLabel(photo.weightKg) && ` · ${weightLabel(photo.weightKg)}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
