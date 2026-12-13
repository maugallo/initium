import type { Exercise } from "@/programs/types";
import colors from "@/theme/colors.json";
import { describe, parseEntry, type Entry } from "@/training/progress";
import Check from "lucide-react-native/icons/check";
import Pencil from "lucide-react-native/icons/pencil";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { FinalTechnique } from "./final-technique";
import type { FocusRow } from "./use-workout-scroll";

type Props = {
  exercise: Exercise;
  index: number;
  saved?: Entry;
  variantLabel?: string;
  last?: Entry;
  suggestedKg?: number | null;
  planned?: { weight: string; change: (text: string) => void };
  disabled: boolean;
  focusRow: FocusRow;
  onSave: (value: Entry | null) => Promise<boolean>;
};

export function SetEditor({ exercise, index, saved, last, suggestedKg, disabled, onSave, variantLabel, planned, focusRow }: Props) {
  const [editing, setEditing] = useState(false);
  const [weight, setWeight] = useState<string>();
  const [amount, setAmount] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const repsInput = useRef<ComponentRef<typeof TextInput>>(null);
  const row = useRef<ComponentRef<typeof View>>(null);
  const kg = planned?.weight ?? weight ?? String(saved?.kg ?? last?.kg ?? suggestedKg ?? "").replace(".", ",");
  const count = amount ?? String(saved?.amount ?? last?.amount ?? "");
  const label = exercise.timed ? "Segundos" : "Reps";
  const number = index + 1;

  async function submit(remove = false) {
    const entry = remove ? null : parseEntry(kg, count, exercise.timed);
    if (!remove && !entry) {
      setInvalid(true);
      return;
    }
    if (await onSave(entry)) {
      setEditing(false);
      setInvalid(false);
      setWeight(undefined);
      setAmount(undefined);
    }
  }

  if (saved && !editing) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Editar serie ${number}, ${describe(saved)}${variantLabel ? ", " + variantLabel : ""}`}
        disabled={disabled} onPress={() => setEditing(true)}
        className="min-h-action flex-row items-center gap-3 rounded-control bg-surface px-4 active:bg-raised">
        <Check color={colors.accent} size={20} />
        <Text className="text-label text-muted">Serie {number}</Text>
        <View className="flex-1 py-2">
          <Text className="text-body font-semibold text-ink">{describe(saved)}</Text>
          {variantLabel && <Text className="text-label text-muted">{variantLabel}</Text>}
        </View>
        <Pencil color={colors.muted} size={16} />
      </Pressable>
    );
  }

  return (
    <View className="gap-3 rounded-panel bg-surface p-4">
      {variantLabel && <Text className="text-label font-semibold text-accent">{variantLabel}</Text>}
      <View className="flex-row flex-wrap items-center justify-between gap-1">
        <Text className="text-body font-bold text-ink">Serie {number} · RIR {exercise.rir[index]}</Text>
        <Text className="text-label text-muted">{last ? `Anterior: ${describe(last)}` : "Sin registro previo"}</Text>
      </View>
      {exercise.technique && number === exercise.rir.length && (
        <FinalTechnique name={exercise.technique} weight={kg} />
      )}
      <View ref={row} collapsable={false} className="flex-row items-end gap-3">
        {!exercise.timed && (
          <View className="flex-1 gap-1">
            <Text className="text-label text-muted">Kg</Text>
            <TextInput accessibilityLabel={`Kilos de la serie ${number}`} value={kg} keyboardType="decimal-pad"
              onFocus={() => focusRow(row.current)} onBlur={() => focusRow(null)}
              returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => repsInput.current?.focus()}
              editable={!disabled} selectTextOnFocus maxLength={8} placeholder="—" placeholderTextColor={colors.muted}
              onChangeText={value => { (planned?.change ?? setWeight)(value); setInvalid(false); }}
              className="min-h-touch rounded-control bg-raised px-2 text-center text-heading font-semibold text-ink" />
          </View>
        )}
        <View className="flex-1 gap-1">
          <Text className="text-label text-muted">{label}</Text>
          <TextInput accessibilityLabel={`${label} de la serie ${number}`} value={count} keyboardType="number-pad"
            onFocus={() => focusRow(row.current)} onBlur={() => focusRow(null)}
            ref={repsInput} returnKeyType="done"
            editable={!disabled} selectTextOnFocus maxLength={5} placeholder="—" placeholderTextColor={colors.muted}
            onChangeText={value => { setAmount(value); setInvalid(false); }}
            className="min-h-touch rounded-control bg-raised px-2 text-center text-heading font-semibold text-ink" />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Guardar serie ${number}`} disabled={disabled}
          onPress={() => submit()} className="size-touch items-center justify-center rounded-control bg-accent active:bg-pressed">
          <Check color={colors.canvas} size={24} />
        </Pressable>
      </View>
      {invalid && <Text accessibilityLiveRegion="polite" className="text-label text-danger">
        {exercise.timed ? "Ingresá los segundos completos." : "Ingresá los kg y las repeticiones completas."}
      </Text>}
      {editing && (
        <View className="flex-row flex-wrap justify-between gap-2">
          <Pressable accessibilityRole="button" disabled={disabled} onPress={() => submit(true)} className="min-h-touch justify-center active:opacity-60">
            <Text className="text-label text-danger">Deshacer serie</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={disabled} className="min-h-touch justify-center active:opacity-60"
            onPress={() => { setEditing(false); setInvalid(false); setWeight(undefined); setAmount(undefined); }}>
            <Text className="text-label text-ink">Cancelar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
