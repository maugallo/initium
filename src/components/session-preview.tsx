import X from "lucide-react-native/icons/x";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Exercise, Session } from "@/programs/types";
import colors from "@/theme/colors.json";
import { movements, perDumbbell } from "@/programs/movements";
import { describe, preferred, selected, series, type SessionRecord } from "@/training/progress";
import { useTraining } from "@/training/provider";
import { seriesLabel, warmupCount } from "@/training/loads";
import { UndoSkip } from "./undo-skip";

type Props = {
  session: Session;
  week: number;
  onClose: () => void;
  log?: SessionRecord;
};

export function RecordedExercise({ exercise, log }: { exercise: Exercise; log: SessionRecord }) {
  const entries = series(log, exercise);
  const variants = entries.map(entry => entry?.movement ?? exercise.movement);
  const mixed = new Set(variants).size > 1;
  const title = mixed ? exercise.movement : variants[0];
  return (
    <>
      <Text className="text-body font-semibold text-ink">{movements[title].name}{exercise.optional && " (opcional)"}</Text>
      {entries.map((entry, i) => entry && (
        <Text key={i} className="text-label text-accent">
          {mixed && `${movements[variants[i]].name} · `}
          {describe(entry)}{perDumbbell(variants[i]) && " por mancuerna"}
        </Text>
      ))}
      {!entries.some(Boolean) && <Text className="text-label text-muted">Omitido</Text>}
    </>
  );
}

export function SessionPreview({ session, week, onClose, log }: Props) {
  const insets = useSafeAreaInsets();
  const { progress, cycleLogs } = useTraining();
  const active = progress.active?.sessionId === session.id ? progress.active
    : progress.reopened?.find(item => item.sessionId === session.id && item.choices);
  const past = cycleLogs.find(item => item.sessionId === session.id);
  const record = log ?? past;

  return (
    <Modal onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="mx-auto w-full max-w-xl flex-1 px-page">
          <View className="flex-row items-center justify-between py-2">
            <Text className="shrink text-label font-semibold text-accent">Semana {week} · {log ? "Historial" : "Vista previa"}</Text>
            <Pressable
              accessibilityLabel={log ? "Cerrar registro" : "Cerrar vista previa"}
              accessibilityRole="button"
              className="size-touch items-center justify-center rounded-full active:bg-raised"
              onPress={onClose}
            >
              <X size={24} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text accessibilityRole="header" className="text-title font-bold text-ink">{session.title}</Text>
            <Text className="mb-6 mt-1 text-body text-muted">
              {record?.skipped && "Omitido · "}
              {log ? new Date(log.finished).toLocaleDateString("es-AR") : `${session.exercises.length} ejercicios · ${session.minutes} min aprox.`}
            </Text>
            {log?.skipped && !Object.keys(log.sets).length && <Text className="text-body text-muted">Sin series registradas.</Text>}
            {session.exercises.map((exercise, index) => {
              if (log?.skipped && !series(log, exercise).some(Boolean)) return null;
              const movement = active ? selected(active, exercise) : past ? exercise.movement : preferred(progress, exercise);
              return (
              <View key={exercise.id} className="flex-row gap-3 border-t border-line py-4">
                <Text className="text-body font-medium text-muted">{String(index + 1).padStart(2, "0")}</Text>
                <View className="flex-1 gap-1">
                  {log ? <RecordedExercise exercise={exercise} log={log} /> : <>
                  <Text className="text-body font-semibold text-ink">{movements[movement].name}{exercise.optional && " (opcional)"}</Text>
                  {movement !== exercise.movement && <Text className="text-label text-muted">En lugar de {movements[exercise.movement].name}</Text>}
                  <Text className="text-label text-ink">
                    {exercise.rir.length} × {exercise.reps}  ·  RIR {exercise.rir.join(" / ")}
                  </Text>
                  <Text className="text-label text-muted">
                    {seriesLabel(warmupCount(exercise.warmup))} de calentamiento{"\n"}
                    Descanso entre series efectivas: {exercise.rest}
                  </Text>
                  {exercise.technique && <Text className="text-label text-accent">Última serie · {exercise.technique}</Text>}
                  </>}
                </View>
              </View>
            );})}
            {!log && <Text className="pb-6 pt-2 text-label text-muted">
              El RIR indica cuántas repeticiones dejar en reserva en cada serie efectiva.
            </Text>}
          </ScrollView>
          {record?.skipped && <UndoSkip record={record} onDone={onClose} />}
        </View>
      </View>
    </Modal>
  );
}
