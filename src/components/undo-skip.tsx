import Undo2 from "lucide-react-native/icons/undo-2";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import colors from "@/theme/colors.json";
import { undoSkip, type SessionRecord } from "@/training/progress";
import { useTraining } from "@/training/provider";

type Props = { record: SessionRecord; onDone?: () => void };

export function UndoSkip({ record, onDone }: Props) {
  const { progress, program, save, saving, cycleLogs, byId } = useTraining();
  const [error, setError] = useState(false);
  if (!record.skipped || !cycleLogs.includes(record)) return null;
  const { week, session } = byId.get(record.sessionId)!;
  const detail = `Semana ${week.number} · Día ${week.sessions.indexOf(session) + 1}`;

  async function undo() {
    const next = undoSkip(progress, program, record);
    if (next === progress) return;
    if (await save(next)) onDone?.();
    else setError(true);
  }

  return (
    <View className="border-t border-line py-2">
      <View className="flex-row flex-wrap items-center justify-between gap-x-3">
        <Text className="min-w-32 flex-1 text-label text-muted">
          {onDone ? progress.active
            ? "Quedará pendiente sin interrumpir tu sesión actual."
            : "Volverá a quedar pendiente con sus series guardadas."
            : `${detail} · Omitido`}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Deshacer omisión · ${detail}`}
          disabled={saving} onPress={undo}
          className="min-h-touch flex-row items-center justify-center gap-2 active:opacity-60">
          <Undo2 size={18} color={colors.accent} />
          <Text className="text-label font-semibold text-accent">{onDone ? "Deshacer omisión" : "Deshacer"}</Text>
        </Pressable>
      </View>
      {error && onDone && <Text accessibilityLiveRegion="polite" className="text-label text-danger">No se pudo guardar. Volvé a intentar.</Text>}
    </View>
  );
}

export function LastSkip() {
  const { progress, cycleLogs } = useTraining();
  const last = cycleLogs.at(-1);
  return !progress.active && last?.skipped ? <UndoSkip record={last} /> : null;
}
