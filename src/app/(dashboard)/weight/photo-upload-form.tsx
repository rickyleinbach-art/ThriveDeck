"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { progressPhotoSchema, validatePhotoFile } from "@/lib/validations/weight";
import { createProgressPhoto } from "@/lib/weight/actions";
import { uploadProgressPhoto } from "@/lib/weight/photo-upload";

function todayLocal(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

interface Queued {
  /** Stable key — File objects are not reliable React keys. */
  key: string;
  file: File;
  previewUrl: string;
  /** Set when the file fails validation, so it is flagged before upload. */
  problem: string | null;
}

export function PhotoUploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [queued, setQueued] = useState<Queued[]>([]);
  const [takenAt, setTakenAt] = useState(todayLocal());
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  // Object URLs are leaked memory until revoked. Revoke everything still held
  // when the form unmounts; individual removals revoke as they happen.
  const queuedRef = useRef<Queued[]>([]);
  queuedRef.current = queued;
  useEffect(() => {
    return () => {
      for (const item of queuedRef.current) URL.revokeObjectURL(item.previewUrl);
    };
  }, []);

  const submitting = progress !== null;
  const usable = queued.filter((q) => !q.problem);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const added: Queued[] = Array.from(files).map((file, i) => ({
      key: `${Date.now()}-${i}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
      problem: validatePhotoFile(file),
    }));
    setQueued((current) => [...current, ...added]);
    // Let the same file be picked again after it is removed.
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(key: string) {
    setQueued((current) => {
      const item = current.find((q) => q.key === key);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return current.filter((q) => q.key !== key);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (usable.length === 0) {
      setError("Choose at least one photo first");
      return;
    }

    const parsed = progressPhotoSchema.safeParse({ takenAt });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the date");
      return;
    }

    // One at a time, so a failure part-way through is reported precisely and
    // the photos that did land are kept rather than retried blindly.
    const failed: Queued[] = [];
    for (let i = 0; i < usable.length; i += 1) {
      const item = usable[i];
      setProgress(`Uploading ${i + 1} of ${usable.length}…`);

      const uploaded = await uploadProgressPhoto(item.file);
      if (!uploaded.success) {
        failed.push(item);
        continue;
      }

      const saved = await createProgressPhoto({
        ...parsed.data,
        storagePath: uploaded.storagePath,
      });
      if (!saved.success) failed.push(item);
    }

    setProgress(null);

    // Keep only what failed, so retrying does not duplicate what succeeded.
    setQueued((current) => {
      for (const item of current) {
        if (!failed.some((f) => f.key === item.key)) URL.revokeObjectURL(item.previewUrl);
      }
      return current.filter((item) => failed.some((f) => f.key === item.key));
    });

    if (failed.length > 0) {
      setError(
        failed.length === usable.length
          ? "Upload failed. The photos are still here — try again."
          : `${failed.length} of ${usable.length} photos did not upload. They are still here.`
      );
    }

    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="photo">Progress photos</Label>
        <Input
          id="photo"
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => addFiles(e.target.files)}
        />
        <p className="text-xs text-muted-foreground">
          Pick several at once — front, side and back share one date.
        </p>
      </div>

      {queued.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {queued.map((item) => (
            <div key={item.key} className="space-y-1">
              <div
                className={`relative aspect-square overflow-hidden rounded-lg border ${
                  item.problem ? "border-destructive" : "border-border"
                }`}
              >
                <Image
                  src={item.previewUrl}
                  alt={item.file.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <button
                  type="button"
                  onClick={() => removeAt(item.key)}
                  disabled={submitting}
                  aria-label={`Remove ${item.file.name}`}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft transition hover:bg-background disabled:opacity-50"
                >
                  <Icon icon={X} size="sm" />
                </button>
              </div>
              {item.problem && <p className="text-xs text-destructive">{item.problem}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="photoDate">Date taken</Label>
        <Input
          id="photoDate"
          type="date"
          value={takenAt}
          max={todayLocal()}
          onChange={(e) => setTakenAt(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting} variant="outline" className="w-full">
        {progress ??
          (usable.length > 1 ? `Upload ${usable.length} photos` : "Upload photo")}
      </Button>
    </form>
  );
}
