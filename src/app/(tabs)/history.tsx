import ChevronRight from "lucide-react-native/icons/chevron-right";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SessionPreview } from "@/components/session-preview";
import colors from "@/theme/colors.json";
import { useTraining } from "@/training/provider";
import { describe, movementHistory, type SessionRecord } from "@/training/progress";
import { movements, perDumbbell } from "@/programs/movements";

function ExerciseHistory() {
  const { progress, program } = useTraining();
  const [expanded, setExpanded] = useState<keyof typeof movements | null>(null);
  const groups = [...movementHistory(progress.history, program)]
    .sort(([a], [b]) => movements[a].name.localeCompare(movements[b].name, "es"));
  if (!groups.length) return <Text className="text-body text-muted">Todavía no hay series registradas en el historial.</Text>;
  return groups.map(([id, records]) => {
    const open = expanded === id;
    const Chevron = open ? ChevronDown : ChevronRight;
    return (
      <View key={id} className="border-b border-line">
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
          onPress={() => setExpanded(open ? null : id)} className="flex-row items-center gap-2 py-4 active:opacity-60">
          <View className="flex-1 gap-1">
            <Text className="text-body font-semibold text-ink">{movements[id].name}</Text>
            <Text className="text-label text-muted">
              {records.length} {records.length === 1 ? "sesión" : "sesiones"}{perDumbbell(id) && " · Kg por mancuerna"}
            </Text>
            {!open && <Text className="text-label text-accent">Última vez · {records[0].entries.map(describe).join("  ·  ")}</Text>}
          </View>
          <Chevron size={18} color={colors.muted} />
        </Pressable>
        {open && (
          <View className="mb-4 gap-3 rounded-panel bg-surface p-4">
            {records.map(({ cycle, week, finished, entries }, index) => (
              <View key={index} className="gap-1">
                <Text className="text-label text-muted">{new Date(finished).toLocaleDateString("es-AR")} · Ciclo {cycle} · Semana {week}</Text>
                <Text className="text-body font-semibold text-ink">{entries.map(describe).join("  ·  ")}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  });
}

export default function HistoryScreen() {
  const { progress, plan, byId } = useTraining();
  const [selected, setSelected] = useState<SessionRecord | null>(null);
  const preview = selected && byId.get(selected.sessionId);
  const [byExercise, setByExercise] = useState(false);
  const insets = useSafeAreaInsets();
  const { history } = progress;
  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <ScrollView>
        <View className="mx-auto w-full max-w-xl px-page py-5">
          <Text accessibilityRole="header" className="mb-5 text-title font-bold text-ink">Historial</Text>
          <View className="mb-4 flex-row rounded-control bg-surface p-1">
            {[false, true].map(mode => (
              <Pressable key={String(mode)} accessibilityRole="tab" accessibilityState={{ selected: byExercise === mode }}
                onPress={() => setByExercise(mode)}
                className={mode === byExercise ? "min-h-touch flex-1 items-center justify-center rounded-control bg-raised" : "min-h-touch flex-1 items-center justify-center"}>
                <Text className={mode === byExercise ? "text-label font-bold text-accent" : "text-label text-muted"}>
                  {mode ? "Ejercicios" : "Sesiones"}
                </Text>
              </Pressable>
            ))}
          </View>
          {!byExercise && !history.length && (
            <Text className="text-body text-muted">Cuando termines tu primer entrenamiento, acá vas a poder consultar los pesos y las repeticiones de cada serie.</Text>
          )}
          {byExercise ? <ExerciseHistory /> : history.slice().reverse().map((log, i) => {
            const index = history.length - 1 - i;
            const { week, session } = byId.get(log.sessionId)!;
            const cycle = Math.floor(index / plan.length) + 1;
            const count = Object.keys(log.sets).length;
            return (
              <Pressable key={cycle + log.sessionId} accessibilityRole="button" onPress={() => setSelected(log)}
                className="flex-row items-center gap-2 border-b border-line py-4 active:opacity-60">
                <View className="flex-1 gap-1">
                  <Text className="text-body font-semibold text-ink">{session.title}{log.skipped && " · Omitido"}</Text>
                  <Text className="text-label text-muted">
                    {new Date(log.finished).toLocaleDateString("es-AR")} · Ciclo {cycle} · Semana {week.number} · Día {week.sessions.indexOf(session) + 1}
                    {count > 0 && ` · ${count} ${count === 1 ? "serie" : "series"}`}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {selected && preview && <SessionPreview session={preview.session} week={preview.week.number}
        log={selected} onClose={() => setSelected(null)} />}
    </View>
  );
}
