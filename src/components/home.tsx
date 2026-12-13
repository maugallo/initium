import ArrowRight from "lucide-react-native/icons/arrow-right";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Clock3 from "lucide-react-native/icons/clock-3";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Settings2 from "lucide-react-native/icons/settings-2";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import type { Program, ProgramWeek, Session } from "@/programs/types";
import colors from "@/theme/colors.json";
import { SessionPreview } from "./session-preview";
import { SessionActions } from "./session-actions";
import { LastSkip } from "./undo-skip";
import { router } from "expo-router";
import { useTraining } from "@/training/provider";
import { begin, sessionStatus } from "@/training/progress";

function Contours() {
  return (
    <View pointerEvents="none" className="absolute right-0 top-0 h-40 w-40">
      <Svg width="100%" height="100%" viewBox="0 0 160 160">
        {Array.from({ length: 20 }, (_, i) => (
          <Path
            key={i}
            d={`M ${18 + i * 6} -4 C ${106 + i * 4} 46 ${4 + i * 6} ${112 - i * 4} 166 ${154 - i * 6}`}
            fill="none"
            stroke={colors.accent}
            strokeOpacity={0.08 + i * 0.019}
          />
        ))}
      </Svg>
    </View>
  );
}

type Props = {
  program: Program;
  week: ProgramWeek;
  next: Session;
};

export function HomeHeader() {
  const { program, cycle } = useTraining();
  return (
    <View className="flex-row items-center gap-2">
      <Image source={require("../../assets/brand/mark.png")} className="!h-6 !w-6" accessible={false} />
      <Text className="text-body font-bold tracking-widest text-ink">INITIUM</Text>
      <Text className="flex-1 text-right text-label text-muted">{program.name} · Ciclo {cycle}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Ajustes" onPress={() => router.navigate("/settings")}
        className="size-touch items-center justify-center rounded-full active:bg-raised">
        <Settings2 size={22} color={colors.ink} />
      </Pressable>
    </View>
  );
}

export function Home({ program, week, next }: Props) {
  const [preview, setPreview] = useState<Session | null>(null);
  const insets = useSafeAreaInsets();
  const { progress, cycleLogs, save, saving, failed } = useTraining();
  const active = progress.active;
  const recovered = progress.reopened?.find(log => log.sessionId === next.id);
  const savedSets = Object.keys(active?.sets ?? recovered?.sets ?? {}).length;
  async function start() {
    if (active || await save(begin(progress, next))) {
      router.navigate("/workout");
    }
  }

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mx-auto w-full max-w-xl px-page pb-6 pt-2">
          <HomeHeader />

          <View className="mb-5 mt-5 gap-3">
            <View className="flex-row flex-wrap items-baseline justify-between gap-1">
              <Text accessibilityRole="header" className="text-title font-bold text-ink">
                Semana {String(week.number).padStart(2, "0")}
                <Text className="text-heading font-medium text-muted"> / {program.weeks.length}</Text>
              </Text>
              <Text className="text-label text-muted">Bloque {week.block} · {week.phase}</Text>
            </View>
            <View className="flex-row gap-1">
              {program.weeks.map((_, i) => (
                <View key={i} className={i < week.number ? "h-1 flex-1 rounded-full bg-accent" : "h-1 flex-1 rounded-full bg-line"} />
              ))}
            </View>
          </View>

          <View className="overflow-hidden rounded-panel bg-surface px-5 pb-2 pt-5">
            <Contours />
            <Text className="text-caption font-bold tracking-widest text-accent">{active ? "EN CURSO" : "PRÓXIMO ENTRENAMIENTO"}</Text>
            <Text className="mt-4 text-title font-bold tracking-tight text-ink">{next.title}</Text>
            <Text className="text-body text-muted">Día {week.sessions.indexOf(next) + 1}{active || savedSets ? ` · Series guardadas: ${savedSets}` : ""}</Text>
            <View className="mb-5 mt-4 flex-row flex-wrap gap-5">
              <View className="flex-row items-center gap-2">
                <Dumbbell color={colors.muted} size={18} />
                <Text className="text-label text-ink">{next.exercises.length} ejercicios</Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Clock3 color={colors.muted} size={17} />
                <Text className="text-label text-ink">{next.minutes} min aprox.</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              className="min-h-action flex-row items-center justify-center gap-3 rounded-control bg-accent px-4 py-3 active:bg-pressed"
              disabled={saving}
              onPress={start}
            >
              <Text className="shrink text-body font-bold text-canvas">{active || savedSets ? "Continuar entrenamiento" : "Empezar entrenamiento"}</Text>
              <ArrowRight size={21} color={colors.canvas} />
            </Pressable>
            <SessionActions key={next.id} />
            <LastSkip />
            {failed && <Text accessibilityLiveRegion="polite" className="mb-2 text-label text-danger">No se pudo guardar. Volvé a intentar.</Text>}
          </View>

          <Text accessibilityRole="header" className="mb-2 mt-7 text-heading font-semibold text-ink">Esta semana</Text>
          {week.sessions.map((session, i) => {
            const current = session.id === next.id;
            const day = String(i + 1).padStart(2, "0");
            const status = sessionStatus(cycleLogs, session.id);
            const label = current ? active ? "En curso" : "Próximo entrenamiento" : status;
            return (
              <Pressable
                key={session.id}
                accessibilityRole="button"
                accessibilityLabel={`Día ${day}, ${session.title}${label ? ", " + label : ""}`}
                onPress={() => setPreview(session)}
                className="min-h-action flex-row items-center gap-4 border-b border-line py-4 active:opacity-60"
              >
                <Text className={current ? "text-label font-bold text-accent" : "text-label font-medium text-muted"}>
                  {day}
                </Text>
                <Text className="flex-1 text-body font-semibold text-ink">{session.title}</Text>
                {current && <Text className="text-label font-medium text-accent">{active ? "En curso" : "Próximo"}</Text>}
                {status && <Text className="text-label text-muted">{status}</Text>}
                <ChevronRight size={18} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {preview && <SessionPreview session={preview} week={week.number} onClose={() => setPreview(null)} />}
    </View>
  );
}
