"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  bodyMetricSchema,
  goalSchema,
  progressPhotoSchema,
  type BodyMetricInput,
  type GoalInput,
  type ProgressPhotoInput,
} from "@/lib/validations/weight";

type ActionResult = { success: true } | { success: false; error: string };

/** Shared with lib/weight/photo-upload.ts — the private progress-photo bucket. */
const PHOTO_BUCKET = "progress-photos";

function revalidateWeightPages() {
  revalidatePath("/weight");
  revalidatePath("/weight/history");
  revalidatePath("/weight/trend");
  revalidatePath("/progress");
  revalidatePath("/dashboard");
}

export async function logBodyMetric(input: BodyMetricInput): Promise<ActionResult> {
  const parsed = bodyMetricSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid entry" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not signed in" };

  const { error } = await supabase.from("body_metrics").insert({
    user_id: user.id,
    metric_type: parsed.data.metricType,
    value: parsed.data.value,
    unit: parsed.data.unit,
    recorded_at: new Date(parsed.data.recordedAt).toISOString(),
    notes: parsed.data.notes || null,
  });

  if (error) return { success: false, error: "Could not save entry" };

  revalidateWeightPages();
  return { success: true };
}

// Adapter for <form action={...}> which requires a void-returning function.
export async function deleteBodyMetricFormAction(id: string): Promise<void> {
  await deleteBodyMetric(id);
}

export async function deleteBodyMetric(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not signed in" };

  const { error } = await supabase
    .from("body_metrics")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: "Could not delete entry" };

  revalidateWeightPages();
  return { success: true };
}

export async function createGoal(input: GoalInput): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid goal" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not signed in" };

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    metric_type: parsed.data.metricType,
    target_value: parsed.data.targetValue,
    unit: parsed.data.unit,
    start_value: parsed.data.startValue ?? null,
    target_date: parsed.data.targetDate || null,
    notes: parsed.data.notes || null,
  });

  if (error) return { success: false, error: "Could not save goal" };

  revalidateWeightPages();
  return { success: true };
}

export async function createProgressPhoto(
  input: ProgressPhotoInput & { storagePath: string }
): Promise<ActionResult> {
  const parsed = progressPhotoSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid photo" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not signed in" };

  const { error } = await supabase.from("progress_photos").insert({
    user_id: user.id,
    storage_path: input.storagePath,
    taken_at: new Date(parsed.data.takenAt).toISOString(),
    weight_kg: parsed.data.weightKg ?? null,
    notes: parsed.data.notes || null,
  });

  if (error) {
    // The file is already in storage at this point. Leaving it there would
    // orphan it permanently — nothing else references the path, and the only
    // delete path is by row id. Clean it up so a failed save leaves nothing.
    await supabase.storage.from(PHOTO_BUCKET).remove([input.storagePath]);
    return { success: false, error: "Could not save photo" };
  }

  revalidateWeightPages();
  return { success: true };
}

export async function deleteProgressPhoto(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not signed in" };

  // Read the row first: it carries the storage path, and scoping the select by
  // user_id means a path can never be taken from someone else's row.
  const { data: row } = await supabase
    .from("progress_photos")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!row) return { success: false, error: "Photo not found" };

  // File first, then the row. If the row delete fails afterwards the photo
  // shows as "Unavailable" and can be deleted again; the other order would
  // strand the file with nothing pointing at it.
  await supabase.storage.from(PHOTO_BUCKET).remove([row.storage_path]);

  const { error } = await supabase
    .from("progress_photos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: "Could not delete photo" };

  revalidateWeightPages();
  return { success: true };
}

export async function deleteProgressPhotoFormAction(id: string): Promise<void> {
  await deleteProgressPhoto(id);
}
