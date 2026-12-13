import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import Timer from "lucide-react-native/icons/timer";
import { useEffect, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import colors from "@/theme/colors.json";
import { adjustRest, remaining, type Rest } from "@/training/progress";
import { useTraining } from "@/training/provider";

export function RestTimer({ rest }: { rest: Rest }) {
  const { progress, save, saving } = useTraining();
  const [compact, setCompact] = useState(false);
  const [now, setNow] = useState(Date.now);
  const seconds = remaining(rest, now);
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const Chevron = compact ? ChevronUp : ChevronDown;

  useEffect(() => {
    function update() {
      const time = Date.now();
      setNow(time);
      if (time >= rest.endsAt) clearInterval(timer);
    }
    const timer = setInterval(update, 1000);
    const listener = AppState.addEventListener("change", update);
    update();
    return () => {
      listener.remove();
      clearInterval(timer);
    };
  }, [rest.endsAt]);

  function adjust(delta: number) {
    if (progress.active) {
      void save({ ...progress, active: adjustRest(progress.active, delta, now) });
    }
  }

  if (!seconds) return null;
  return (
    <View className="border-t border-line bg-surface px-page">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: !compact }}
        accessibilityLabel={compact ? "Ampliar descanso" : "Minimizar descanso"}
        className="min-h-touch flex-row items-center gap-2 active:opacity-60" onPress={() => setCompact(!compact)}>
        <Timer color={colors.accent} size={19} />
        <Text className="flex-1 text-label font-semibold text-ink">Descanso</Text>
        <Text className="text-heading font-bold text-accent tabular-nums">{minutes}:{String(seconds % 60).padStart(2, "0")}</Text>
        <Chevron color={colors.muted} size={18} />
      </Pressable>
      {!compact && (
        <View className="flex-row items-center gap-2 pb-2">
          {[-15, 15, 0].map(delta => (
            <Pressable key={delta} accessibilityRole="button" disabled={saving} onPress={() => adjust(delta)}
              accessibilityLabel={delta === 0 ? "Omitir descanso" : delta > 0 ? "Sumar 15 segundos" : "Restar 15 segundos"}
              className="min-h-touch flex-1 items-center justify-center rounded-control bg-raised active:opacity-60">
              <Text className="text-label font-semibold text-ink">{delta === 0 ? "Omitir" : delta > 0 ? "+15 s" : "−15 s"}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
