import type { Exercise } from "@/programs/types";
import colors from "@/theme/colors.json";
import { seriesLabel, warmupCount, warmupRows, weightText } from "@/training/loads";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { FocusRow } from "./use-workout-scroll";

type Props = {
  exercise: Exercise;
  weight: string;
  onWeight: (value: string) => void;
  dumbbell: boolean;
  focusRow: FocusRow;
};

export function Warmup({ exercise, weight, onWeight, dumbbell, focusRow }: Props) {
  const row = useRef<ComponentRef<typeof View>>(null);
  const count = warmupCount(exercise.warmup);
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  const rows = warmupRows(count, weight);
  const showWeight = !exercise.timed && count > 0;

  return (
    <View className="mb-4 rounded-panel border border-line px-4">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)} className="min-h-action flex-row items-center gap-2 active:opacity-60">
        <Text className="flex-1 text-body font-semibold text-ink">Calentamiento</Text>
        <Text className="text-label text-muted">{seriesLabel(count)}</Text>
        <Chevron size={18} color={colors.muted} />
      </Pressable>
      {open && (
        <View className="gap-3 pb-4">
          {showWeight && (
            <View ref={row} collapsable={false} className="flex-row items-center gap-3">
              <Text className="flex-1 text-label text-ink">Peso de trabajo{dumbbell ? " por mancuerna" : ""} (kg)</Text>
              <TextInput accessibilityLabel="Peso de trabajo en kilos" keyboardType="decimal-pad" value={weight}
                onFocus={() => focusRow(row.current)} onBlur={() => focusRow(null)}
                onChangeText={onWeight} maxLength={8} selectTextOnFocus placeholder="Kg" placeholderTextColor={colors.muted}
                className="min-h-touch w-24 rounded-control bg-raised px-2 text-center text-heading font-semibold text-ink" />
            </View>
          )}
          {rows.map(({ percent, kg, reps }, i) => (
            <View key={percent} className="flex-row flex-wrap items-center gap-2 border-t border-line pt-3">
              <Text className="text-label text-muted">{i + 1}.</Text>
              <Text className="flex-1 text-label text-ink">{percent}%</Text>
              {showWeight && <Text className="text-body font-bold text-accent">{kg === null ? "—" : `${weightText(kg)} kg`}</Text>}
              <Text className="w-20 text-right text-label text-ink">{reps} reps</Text>
            </View>
          ))}
          {count === 0 ? <Text className="text-label text-muted">Pasá directo a las series efectivas.</Text> : (
            <Text className="text-label text-muted">
              {showWeight && !weight && "Ingresá tu peso de trabajo para calcular los kilos. "}
              {count === 1 ? "Hacé 6–10 reps o hasta sentirte listo." : "Descansá de 0 a 60 s entre series de calentamiento."}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
