import Link from "next/link";
import { ArrowLeft, Dumbbell } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { getExercises } from "@/lib/exercise/queries";
import { deleteCustomExerciseFormAction } from "@/lib/exercise/actions";
import {
  CATEGORY_LABELS,
  EXERCISE_CATEGORIES,
  MUSCLE_GROUP_LABELS,
} from "@/lib/validations/exercise";
import { cuesFor } from "@/lib/exercise/form-cues";
import { FormCuesDisclosure } from "@/components/exercise/form-cues";
import { CustomExerciseForm } from "./custom-exercise-form";

export default async function ExerciseLibraryPage() {
  const exercises = await getExercises();

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Dumbbell}
        title="Exercise library"
        description={
          <>
            {exercises.length} exercises — built-in plus your own.{" "}
            {exercises.filter((e) => cuesFor(e.name)).length} have form cues.
          </>
        }
        actions={
          <Link
            href="/exercise"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
          >
            <Icon icon={ArrowLeft} size="sm" />
            Back to Exercise
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Add a custom exercise" className="lg:col-span-1 self-start">
          <CustomExerciseForm />
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {EXERCISE_CATEGORIES.map((category) => {
            const inCategory = exercises.filter(
              (exercise) => exercise.category === category
            );
            if (inCategory.length === 0) return null;
            return (
              <Card key={category} title={CATEGORY_LABELS[category]}>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {inCategory.map((exercise) => (
                    <li key={exercise.id} className="px-3 py-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm">
                            {exercise.name}
                            {exercise.isCustom && (
                              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                                Custom
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {[
                              exercise.muscleGroup
                                ? MUSCLE_GROUP_LABELS[exercise.muscleGroup]
                                : null,
                              exercise.equipment,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </p>
                        </div>
                        {exercise.isCustom && (
                          <form
                            action={deleteCustomExerciseFormAction.bind(null, exercise.id)}
                            className="shrink-0"
                          >
                            <ConfirmSubmitButton
                              confirm="Delete this exercise? It is also removed from any template that uses it. Sets you have already logged are kept."
                              variant="ghost"
                              className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                            >
                              Delete
                            </ConfirmSubmitButton>
                          </form>
                        )}
                      </div>
                      <FormCuesDisclosure
                        exerciseName={exercise.name}
                        notes={exercise.description}
                        className="mt-1.5"
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
