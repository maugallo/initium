import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import SkipForward from "lucide-react-native/icons/skip-forward";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import colors from "@/theme/colors.json";
import { restart, skipSession } from "@/training/progress";
import { useTraining } from "@/training/provider";
import { ConfirmAction } from "./confirm-action";

export function SessionActions() {
  const { progress, program, current, following, save, saving } = useTraining();
  const [action, setAction] = useState<"restart" | "skip">();
  if (!current) return null;
  const { session, week } = current;
  const hasSets = progress.active || progress.reopened?.some(log => log.sessionId === session.id && Object.keys(log.sets).length);
  const skipping = action === "skip";
  const destination = following
    ? `Seguís con ${following.session.title} de la semana ${following.week.number}.`
    : "Es el último día del ciclo. Vas a ver el resumen final.";

  async function confirm() {
    const next = skipping ? skipSession(progress, program, session) : restart(progress, session);
    await save(next);
    setAction(undefined);
  }

  return (
    <View className="mt-1 flex-row flex-wrap items-center justify-center gap-x-5">
      {progress.active && (
        <Pressable accessibilityRole="button" accessibilityLabel="Reiniciar entrenamiento" disabled={saving}
          onPress={() => setAction("restart")} className="min-h-touch flex-row items-center gap-2 active:opacity-60">
          <RotateCcw size={16} color={colors.muted} />
          <Text className="text-label font-semibold text-muted">Reiniciar</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" accessibilityLabel="Saltear entrenamiento" disabled={saving}
        onPress={() => setAction("skip")} className="min-h-touch flex-row items-center gap-2 active:opacity-60">
        <SkipForward size={16} color={colors.muted} />
        <Text className="text-label font-semibold text-muted">Saltear entrenamiento</Text>
      </Pressable>
      {action && (
        <ConfirmAction title={skipping ? "¿Saltear entrenamiento?" : "¿Reiniciar entrenamiento?"}
          detail={`Semana ${week.number} · Día ${week.sessions.indexOf(session) + 1} · ${session.title}`}
          message={skipping
            ? `Va a figurar como omitido en el historial. ${hasSets ? "Conservás las series guardadas. " : ""}${destination}`
            : "Vas a volver al primer ejercicio. Se borrarán las series, el descanso y los cambios de «Solo hoy» de esta sesión. Conservás tu historial, las notas y las preferencias."}
          confirm={skipping ? "Saltear" : "Reiniciar"} saving={saving}
          onCancel={() => setAction(undefined)} onConfirm={confirm} />
      )}
    </View>
  );
}
