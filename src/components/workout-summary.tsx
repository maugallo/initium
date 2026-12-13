import { router } from "expo-router";
import CircleCheck from "lucide-react-native/icons/circle-check";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SessionRecord } from "@/training/progress";
import { series, sessionStats } from "@/training/progress";
import { useTraining } from "@/training/provider";
import colors from "@/theme/colors.json";
import { RecordedExercise } from "./session-preview";

export function WorkoutSummary({ log }: { log: SessionRecord }) {
  const { byId, plan, cycle, current, skipped } = useTraining();
  const { session, week } = byId.get(log.sessionId)!;
  const stats = sessionStats(log, session);
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="mx-auto w-full max-w-xl flex-1">
        <ScrollView>
          <View className="px-page py-6">
            <View className="flex-row items-center gap-2">
              <CircleCheck color={colors.accent} size={22} />
              <Text className="shrink text-caption font-bold tracking-widest text-accent">ENTRENAMIENTO COMPLETO</Text>
            </View>
            <Text accessibilityRole="header" className="mt-4 text-title font-bold text-ink">{session.title}</Text>
            <Text className="mt-1 text-label text-muted">
              Ciclo {cycle} · Semana {week.number} · {new Date(log.finished).toLocaleDateString("es-AR")}
            </Text>
            <View className="my-5 flex-row flex-wrap justify-between gap-3 rounded-panel bg-surface p-4">
              {[[stats.exercises, "Ejercicios"], [stats.sets, "Series"], [stats.reps, "Reps"]].map(([value, label]) => (
                <View key={label}>
                  <Text className="text-title font-bold text-ink">{value}</Text>
                  <Text className="text-label text-muted">{label}</Text>
                </View>
              ))}
            </View>
            {stats.minutes !== null && (
              <Text className="mb-2 text-label text-muted">
                Tiempo transcurrido · {stats.minutes === 0 ? "Menos de 1 min" : `${stats.minutes} min`}
              </Text>
            )}
            {stats.seconds > 0 && <Text className="mb-2 text-label text-muted">Series por tiempo · {stats.seconds} s</Text>}
            <Text className="mb-5 text-body font-semibold text-accent">
              {current ? `Próximo · ${current.session.title} · Semana ${current.week.number}`
                : skipped ? "Llegaste al final del ciclo." : `¡Completaste las ${plan.length} sesiones del ciclo!`}
            </Text>
            {session.exercises.filter(exercise => series(log, exercise).some(Boolean)).map(exercise => (
              <View key={exercise.id} className="gap-1 border-t border-line py-3">
                <RecordedExercise exercise={exercise} log={log} />
              </View>
            ))}
          </View>
        </ScrollView>
        <View className="px-page py-3">
          <Pressable accessibilityRole="button" onPress={() => router.dismissTo("./")}
            className="min-h-action items-center justify-center rounded-control bg-accent px-4 active:bg-pressed">
            <Text className="text-body font-bold text-canvas">{current ? "Volver al inicio" : "Ver cierre de ciclo"}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
