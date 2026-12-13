import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { AppState, Keyboard, Platform, Pressable, Text, View } from "react-native";
import { drops, weightText } from "@/training/loads";
import { useTraining } from "@/training/provider";
import { techniques } from "@/training/techniques";

function TechniqueClock({ seconds }: { seconds: number }) {
  const { settings } = useTraining();
  const [end, setEnd] = useState<number>();
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!end) return;
    function tick() {
      if (!end) return;
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        setEnd(undefined);
        if (settings.haptics && Platform.OS !== "web" && AppState.currentState === "active") {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      }
    }
    const id = setInterval(tick, 250);
    const listener = AppState.addEventListener("change", tick);
    return () => { clearInterval(id); listener.remove(); };
  }, [end, settings.haptics]);

  function start() {
    Keyboard.dismiss();
    setLeft(seconds);
    setEnd(Date.now() + seconds * 1000);
  }
  return (
    <Pressable accessibilityRole="button" disabled={!!end} onPress={start}
      className="min-h-touch items-center justify-center rounded-control bg-raised active:opacity-60">
      <Text className="text-label font-bold text-accent">
        {end ? `${left} s` : `${left ? "Iniciar" : "Repetir"} · ${seconds} s`}
      </Text>
    </Pressable>
  );
}

export function FinalTechnique({ name, weight }: { name: string; weight: string }) {
  const [first, second] = drops(weight);
  return (
    <View className="gap-2">
      <Text className="text-label font-semibold text-accent">Al final de la serie · {name}</Text>
      <Text className="text-label text-ink">
        {techniques[name]}
        {name === "2 drops" && first !== null && second !== null && `\n1.º ≈ ${weightText(first)} kg   ·   2.º ≈ ${weightText(second)} kg`}
      </Text>
      {name === "Myo-reps" && <TechniqueClock seconds={5} />}
      {name === "Isométrico 30 s" && <TechniqueClock seconds={30} />}
      <Text className="text-label text-muted">Guardá la serie al terminar la técnica.</Text>
    </View>
  );
}
