import { router } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Backup } from "@/components/backup";
import colors from "@/theme/colors.json";
import { updateSettings, type Settings } from "@/training/progress";
import { useTraining } from "@/training/provider";

const durations = [
  { id: "min", label: "Mínimo", example: "1 min" },
  { id: "mid", label: "Medio", example: "1 min 30 s" },
  { id: "max", label: "Máximo", example: "2 min" },
] as const;

type ToggleProps = {
  title: string;
  description: string;
  value: boolean;
  disabled: boolean;
  onChange: (enabled: boolean) => void;
};

function Toggle({ title, description, value, disabled, onChange }: ToggleProps) {
  return (
    <View className="flex-row items-center gap-4 py-4">
      <View className="flex-1 gap-1">
        <Text className="text-body font-semibold text-ink">{title}</Text>
        <Text className="text-label text-muted">{description}</Text>
      </View>
      <Switch accessibilityLabel={title} value={value} disabled={disabled}
        hitSlop={12} trackColor={{ true: colors.accent, false: colors.line }}
        thumbColor={value ? colors.line : colors.muted} onValueChange={onChange} />
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, progress, save, saving, failed, cycle, program, plan, completed, skipped } = useTraining();
  const insets = useSafeAreaInsets();
  function update(change: Partial<Settings>) {
    void save(updateSettings(progress, { ...settings, ...change }));
  }

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="mx-auto w-full max-w-xl flex-1">
        <View className="flex-row items-center gap-1 px-2 py-1">
          <Pressable accessibilityRole="button" accessibilityLabel="Volver a Inicio" onPress={() => router.dismissTo("./")}
            className="size-touch items-center justify-center rounded-full active:bg-raised">
            <ChevronLeft size={26} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" className="text-heading font-bold text-ink">Ajustes</Text>
        </View>
        <ScrollView>
          <View className="px-page pb-6 pt-5">
            <Text className="text-caption font-bold tracking-widest text-accent">ENTRENAMIENTO</Text>
            {failed && <Text accessibilityLiveRegion="polite" className="mt-3 text-label text-danger">No se guardó el ajuste. Volvé a intentar.</Text>}
            <Toggle title="Descanso automático" value={settings.autoRest} disabled={saving}
              description="Inicia el reloj al guardar una serie. Si lo desactivás, se cancela el descanso actual."
              onChange={autoRest => update({ autoRest })} />
            {settings.autoRest && (
              <View className="mb-4 gap-3 rounded-panel bg-surface p-4">
                <Text className="text-body font-semibold text-ink">Duración del descanso</Text>
                <Text className="text-label text-muted">Se aplica desde la próxima serie según el rango de cada ejercicio. Ejemplo para 1–2 min</Text>
                <View className="flex-row gap-1">
                  {durations.map(({ id, label, example }) => {
                    const active = settings.duration === id;
                    return (
                      <Pressable key={id} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: active }}
                        disabled={saving} onPress={() => update({ duration: id })}
                        className={active ? "min-h-action flex-1 items-center justify-center rounded-control bg-accent py-2" : "min-h-action flex-1 items-center justify-center rounded-control bg-raised py-2 active:opacity-60"}>
                        <Text className={active ? "text-label font-bold text-canvas" : "text-label font-bold text-ink"}>{label}</Text>
                        <Text className={active ? "text-caption text-canvas" : "text-caption text-muted"}>{example}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
            <View className="border-t border-line">
              <Toggle title="Vibración" value={settings.haptics} disabled={saving}
                description="Al guardar una serie o terminar un temporizador con la app abierta."
                onChange={haptics => update({ haptics })} />
            </View>
            <Text className="mb-3 mt-6 text-caption font-bold tracking-widest text-accent">PROGRAMA</Text>
            <Text className="text-body font-semibold text-ink">{program.name} · Ciclo {cycle}</Text>
            <Text className="mt-1 text-label text-muted">{completed} de {plan.length} sesiones completadas</Text>
            {skipped > 0 && <Text className="mt-1 text-label text-muted">Omitidas en este ciclo · {skipped}</Text>}
            <Backup />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
