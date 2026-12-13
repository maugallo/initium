import ArrowLeftRight from "lucide-react-native/icons/arrow-left-right";
import Check from "lucide-react-native/icons/check";
import CirclePlay from "lucide-react-native/icons/circle-play";
import { useState } from "react";
import { Keyboard, Linking, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { movements } from "@/programs/movements";
import type { Exercise } from "@/programs/types";
import colors from "@/theme/colors.json";
import { changeMovement, preferred, selected, type Log } from "@/training/progress";
import { useTraining } from "@/training/provider";
import { ExerciseNote } from "./exercise-note";

type Movement = Exercise["movement"];

export function ExerciseActions({ exercise, log }: { exercise: Exercise; log: Log }) {
  const { progress, saving, failed, save } = useTraining();
  const { bottom } = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [remember, setRemember] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const current = selected(log, exercise);
  const usual = preferred(progress, exercise);
  const marked = remember ? usual : current;
  const general = "general" in movements[current];

  function toggle(visible: boolean) {
    Keyboard.dismiss();
    setRemember(false);
    setVideoError(false);
    setOpen(visible);
  }

  function choose(id: Movement) {
    if (id === marked && id === current) return;
    void save(changeMovement(progress, exercise, id, remember));
  }

  async function play(id: Movement) {
    Keyboard.dismiss();
    setVideoError(false);
    try {
      await Linking.openURL(movements[id].video);
    } catch {
      setVideoError(true);
    }
  }

  const error = videoError && (
    <Text accessibilityLiveRegion="polite" className="text-label text-danger">
      No se pudo abrir YouTube. Revisá tu conexión y volvé a intentar.
    </Text>
  );

  return (
    <>
      <View className="mt-2 flex-row flex-wrap gap-x-4">
        <Pressable accessibilityRole="link" accessibilityLabel={general ? "Ver video general de sentadilla en YouTube" : "Ver técnica en YouTube"}
          onPress={() => play(current)} className="min-h-touch flex-row items-center gap-2 active:opacity-60">
          <CirclePlay size={20} color={colors.accent} />
          <Text className="text-label font-semibold text-accent">{general ? "Video general" : "YouTube"}</Text>
        </Pressable>
        {exercise.alternatives.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Cambiar ejercicio" disabled={saving}
            onPress={() => toggle(true)} className="min-h-touch flex-row items-center gap-2 active:opacity-60">
            <ArrowLeftRight size={19} color={colors.ink} />
            <Text className="text-label font-semibold text-ink">Cambiar</Text>
          </Pressable>
        )}
        <ExerciseNote key={current} movement={current} />
      </View>
      {!!progress.notes?.[current] && (
        <Text numberOfLines={2} className="mb-2 rounded-control bg-surface px-3 py-2 text-label text-ink">
          <Text className="font-semibold text-accent">Mi nota · </Text>{progress.notes[current]}
        </Text>
      )}
      {!open && error}
      {open && (
        <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={() => toggle(false)}>
          <View className="flex-1 justify-end bg-black/60">
            <Pressable accessible={false} className="absolute inset-0" onPress={() => toggle(false)} />
            <View accessibilityViewIsModal className="mx-auto max-h-full w-full max-w-xl rounded-t-panel bg-surface px-page pt-3"
              style={{ paddingBottom: bottom }}>
              <View className="flex-row items-center justify-between">
                <Text accessibilityRole="header" className="flex-1 text-heading font-bold text-ink">Cambiar ejercicio</Text>
                <Pressable accessibilityRole="button" disabled={saving} onPress={() => toggle(false)}
                  className="min-h-touch min-w-touch items-center justify-center active:opacity-60">
                  <Text className="text-body font-semibold text-accent">Listo</Text>
                </Pressable>
              </View>
              <View className="mb-2 flex-row rounded-control bg-canvas p-1">
                {[false, true].map(scope => (
                  <Pressable key={String(scope)} accessibilityRole="radio" accessibilityState={{ checked: remember === scope }}
                    onPress={() => setRemember(scope)}
                    className={remember === scope ? "min-h-touch flex-1 items-center justify-center rounded-control bg-raised" : "min-h-touch flex-1 items-center justify-center"}>
                    <Text className={remember === scope ? "text-label font-bold text-accent" : "text-label text-muted"}>
                      {scope ? "Desde ahora" : "Solo hoy"}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text className="mb-3 text-label text-muted">
                {remember ? "Tu elección se aplica hoy y cada vez que vuelva a tocar este ejercicio."
                  : "Tu elección se aplica solo a este entrenamiento."}
              </Text>
              {failed && <Text className="text-label text-danger">No se guardó el cambio. Volvé a intentar.</Text>}
              {error}
              <ScrollView className="shrink" showsVerticalScrollIndicator={false}>
                {[exercise.movement, ...exercise.alternatives].map(id => {
                  const option = movements[id];
                  const active = id === marked;
                  return (
                    <View key={id} className="flex-row items-center border-t border-line">
                      <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} disabled={saving}
                        onPress={() => choose(id)} className="min-h-action flex-1 flex-row items-center gap-2 py-3 active:opacity-60">
                        <View className="flex-1">
                          <Text className={active ? "text-body font-semibold text-accent" : "text-body text-ink"}>{option.name}</Text>
                          {id === exercise.movement && <Text className="text-caption text-muted">Principal</Text>}
                        </View>
                        {active && <Check size={18} color={colors.accent} />}
                      </Pressable>
                      {!("general" in option) && (
                        <Pressable accessibilityRole="link" accessibilityLabel={`Ver en YouTube: ${option.name}`}
                          className="size-touch items-center justify-center active:opacity-60" onPress={() => play(id)}>
                          <CirclePlay size={21} color={colors.muted} />
                        </Pressable>
                      )}
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
