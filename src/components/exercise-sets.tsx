import { useState } from "react";
import { Text, View } from "react-native";
import { movements, perDumbbell } from "@/programs/movements";
import type { Exercise } from "@/programs/types";
import { workingWeight } from "@/training/loads";
import { previous, type Entry } from "@/training/progress";
import { useTraining } from "@/training/provider";
import { SetEditor } from "./set-editor";
import type { FocusRow } from "./use-workout-scroll";
import { Warmup } from "./warmup";

type Props = {
  exercise: Exercise;
  movement: Exercise["movement"];
  entries: (Entry | undefined)[];
  focusRow: FocusRow;
  record: (index: number, entry: Entry | null) => Promise<boolean>;
};

export function ExerciseSets({ exercise, movement, entries, record, focusRow }: Props) {
  const { progress, program, saving } = useTraining();
  const [draft, setDraft] = useState<string>();
  const last = previous(progress.history, program, exercise, movement);
  const current = entries.filter(entry => entry && (entry.movement ?? exercise.movement) === movement);
  const weight = draft ?? workingWeight(current, last);
  const dumbbell = perDumbbell(movement);
  const firstPending = entries.findIndex(entry => !entry);

  return (
    <>
      <Warmup exercise={exercise} weight={weight} onWeight={setDraft} dumbbell={dumbbell} focusRow={focusRow} />
      <Text className="mb-3 text-body font-semibold text-ink">Series efectivas{dumbbell && " · Kg por mancuerna"}</Text>
      <View className="gap-3">
        {entries.map((entry, i) => {
          const variant = entry ? entry.movement ?? exercise.movement : movement;
          const shareWeight = !exercise.timed && i === firstPending && (!current.length || draft !== undefined);
          return (
            <SetEditor key={i} index={i} exercise={exercise} saved={entry} focusRow={focusRow}
              variantLabel={variant !== movement ? movements[variant].name : undefined}
              last={variant === movement ? last[i] : previous(progress.history, program, exercise, variant)[i]}
              suggestedKg={current.at(-1)?.kg}
              planned={shareWeight ? { weight, change: setDraft } : undefined}
              disabled={saving} onSave={async value => {
                const ok = await record(i, value);
                if (ok && shareWeight) setDraft(undefined);
                return ok;
              }} />
          );
        })}
      </View>
    </>
  );
}
