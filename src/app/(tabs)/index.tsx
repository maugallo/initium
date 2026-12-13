import { Home, HomeHeader } from "@/components/home";
import { LastSkip } from "@/components/undo-skip";
import { useTraining } from "@/training/provider";
import { nextCycle } from "@/training/progress";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CircleCheck from "lucide-react-native/icons/circle-check";
import colors from "@/theme/colors.json";

export default function Index() {
  const { program, current, plan, completed, skipped, cycleLogs, cycle, progress, save, saving, failed } = useTraining();
  const insets = useSafeAreaInsets();
  if (!current) {
    return (
      <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
        <ScrollView>
          <View className="mx-auto w-full max-w-xl px-page pb-6 pt-2">
            <HomeHeader />
            <View className="mt-8 gap-4 rounded-panel bg-surface p-5">
              <CircleCheck color={colors.accent} size={36} />
              <Text accessibilityRole="header" className="text-title font-bold text-ink">{skipped ? `Fin del ciclo ${cycle}` : `¡Ciclo ${cycle} completo!`}</Text>
              <Text className="text-body font-semibold text-accent">{program.weeks.length} semanas · {plan.length} sesiones</Text>
              {skipped > 0 && <Text className="text-body text-ink">Completadas {completed} · Omitidas {skipped}</Text>}
              <Text className="text-body text-ink">
                Registraste {cycleLogs.reduce((sum, log) => sum + Object.keys(log.sets).length, 0)} series efectivas. Podés revisar cada entrenamiento en Historial.
              </Text>
              <LastSkip />
            </View>
            <Text className="mb-5 mt-6 text-body text-muted">
              El próximo ciclo empieza en la semana 1 con los RIR de introducción. Conservás tus cargas anteriores, las variantes elegidas para el futuro y los ajustes.
            </Text>
            <Pressable accessibilityRole="button" disabled={saving} onPress={() => save(nextCycle(progress, program))}
              className="min-h-action items-center justify-center rounded-control bg-accent px-4 active:bg-pressed">
              <Text className="text-body font-bold text-canvas">Empezar ciclo {cycle + 1}</Text>
            </Pressable>
            {failed && <Text accessibilityLiveRegion="polite" className="mt-2 text-label text-danger">No se pudo guardar. Volvé a intentar.</Text>}
          </View>
        </ScrollView>
      </View>
    );
  }
  return <Home program={program} week={current.week} next={current.session} />;
}
