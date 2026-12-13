import * as Haptics from "expo-haptics";
import { Redirect, router } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import List from "lucide-react-native/icons/list";
import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ExerciseSets } from "@/components/exercise-sets";
import { ExerciseActions } from "@/components/exercise-actions";
import { GlossaryButton } from "@/components/glossary";
import { RestTimer } from "@/components/rest-timer";
import { useWorkoutScroll } from "@/components/use-workout-scroll";
import { WorkoutSummary } from "@/components/workout-summary";
import { movements } from "@/programs/movements";
import colors from "@/theme/colors.json";
import { canFinish, editSet, finish, selected, series, type Entry } from "@/training/progress";
import { useTraining } from "@/training/provider";

export default function WorkoutScreen() {
  const { progress, current, cycleLogs, settings, save, saving, failed } = useTraining();
  const insets = useSafeAreaInsets();
  const [showList, setShowList] = useState(false);
  const { scroll, focusRow, onLayout, onScroll } = useWorkoutScroll();
  const log = progress.active;
  const latest = cycleLogs.at(-1);
  if (!log && latest && !latest.skipped) return <WorkoutSummary log={latest} />;
  if (!current || !log) return <Redirect href="./" />;

  const { week, session } = current;
  const exercises = session.exercises;
  const position = exercises.findIndex(e => e.id === log.focus);
  const exercise = exercises[position];
  const entries = series(log, exercise);
  const movement = selected(log, exercise);
  const pending = [...exercises.slice(position + 1), ...exercises.slice(0, position)]
    .filter(item => series(log, item).some(value => !value));
  const next = pending.find(item => !item.optional) ?? pending[0];
  const ready = canFinish(session, log);
  const done = entries.every(Boolean);

  function toggleList(open: boolean) {
    Keyboard.dismiss();
    setShowList(open);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  async function select(focus: string) {
    if (log && (focus === log.focus || await save({ ...progress, active: { ...log, focus } }))) {
      toggleList(false);
    }
  }

  async function record(index: number, value: Entry | null) {
    if (!log) return false;
    const active = editSet(log, exercise, index, value, Date.now(), settings);
    if (!next && series(active, exercise).every(Boolean)) active.rest = undefined;
    if (!await save({ ...progress, active })) return false;
    Keyboard.dismiss();
    if (value && settings.haptics && Platform.OS === "android") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    return true;
  }

  return (
    <View className="flex-1 bg-canvas" style={{ paddingBottom: insets.bottom }}>
      <KeyboardAvoidingView behavior="padding" className="mx-auto w-full max-w-xl flex-1"
        style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-2 py-1">
          <Pressable accessibilityRole="button" accessibilityLabel={showList ? "Volver al ejercicio" : "Volver a Inicio"}
            className="size-touch items-center justify-center rounded-full active:bg-raised"
            onPress={() => showList ? toggleList(false) : router.dismissTo("./")}>
            <ChevronLeft size={26} color={colors.ink} />
          </Pressable>
          <Text className="flex-1 text-center text-label font-semibold text-muted">Semana {week.number} · {session.title}</Text>
          <GlossaryButton compact />
          <Pressable accessibilityRole="button" accessibilityLabel={showList ? "Ver ejercicio" : "Elegir ejercicio"}
            className="size-touch items-center justify-center rounded-full active:bg-raised"
            onPress={() => toggleList(!showList)}>
            <List size={22} color={showList ? colors.accent : colors.ink} />
          </Pressable>
        </View>
        {failed && <Text accessibilityLiveRegion="polite" className="px-page py-2 text-label text-danger">No se guardó el cambio. Volvé a intentar.</Text>}
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled"
          onLayout={onLayout} onScroll={onScroll} scrollEventThrottle={16}>
          <View className="px-page pb-6 pt-3">
            {showList ? (
              <>
                <Text accessibilityRole="header" className="text-title font-bold text-ink">Ejercicios</Text>
                <Text className="mb-5 mt-1 text-label text-muted">Elegí el que quieras hacer ahora.</Text>
                {exercises.map((item, i) => (
                  <Pressable key={item.id} accessibilityRole="button" disabled={saving} onPress={() => select(item.id)}
                    className="min-h-action flex-row items-center gap-3 border-b border-line py-4 active:opacity-60">
                    <Text className="text-label text-muted">{String(i + 1).padStart(2, "0")}</Text>
                    <Text className={item === exercise ? "flex-1 text-body font-semibold text-accent" : "flex-1 text-body text-ink"}>
                      {movements[selected(log, item)].name}{item.optional && " (opcional)"}
                    </Text>
                    <Text className="text-label text-muted">{series(log, item).filter(Boolean).length}/{item.rir.length}</Text>
                  </Pressable>
                ))}
              </>
            ) : (
              <>
                <Text className="text-caption font-bold tracking-widest text-accent">EJERCICIO {position + 1} DE {exercises.length}{exercise.optional && " · OPCIONAL"}</Text>
                <Text accessibilityRole="header" className="mb-2 mt-2 text-title font-bold text-ink">{movements[movement].name}</Text>
                <Text className="text-body text-ink">{entries.length} × {exercise.reps}{!exercise.timed && " reps"} · Descanso {exercise.rest}</Text>
                <ExerciseActions key={exercise.id} exercise={exercise} log={log} />
                <Text className="mb-4 text-label text-muted">
                  {movement === exercise.movement ? exercise.note : `En lugar de: ${movements[exercise.movement].name}`}
                </Text>
                <ExerciseSets key={exercise.id + ":" + movement} exercise={exercise} movement={movement}
                  entries={entries} record={record} focusRow={focusRow} />
                {done && <Text accessibilityLiveRegion="polite" className="mt-4 text-label font-medium text-accent">Todas las series guardadas</Text>}
                {done && next && (
                  <Pressable accessibilityRole="button" disabled={saving} onPress={() => select(next.id)}
                    className="mt-5 min-h-action items-center justify-center rounded-control bg-accent px-3 active:bg-pressed">
                    <Text className="text-body font-bold text-canvas">{next.optional ? "Hacer ejercicio opcional" : "Siguiente ejercicio"}</Text>
                  </Pressable>
                )}
                {ready && (
                  <Pressable accessibilityRole="button" disabled={saving}
                    onPress={() => save(finish(progress, session, Date.now()))}
                    className="mt-4 min-h-action items-center justify-center rounded-control bg-accent px-3 active:bg-pressed">
                    <Text className="text-body font-bold text-canvas">Finalizar entrenamiento</Text>
                  </Pressable>
                )}
                <Pressable accessibilityRole="button" onPress={() => toggleList(true)}
                  className="mt-2 min-h-touch items-center justify-center active:opacity-60">
                  <Text className="text-body font-semibold text-muted">Ver todos los ejercicios</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
        {log.rest && <RestTimer key={log.rest.source} rest={log.rest} />}
      </KeyboardAvoidingView>
    </View>
  );
}
