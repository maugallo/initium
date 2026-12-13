import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, AppState, Platform, Pressable, Text, View } from "react-native";
import { minMax } from "@/programs/min-max";
import colors from "@/theme/colors.json";
import { cycleHistory, defaults, pendingSessions, restore, schedule, type Progress } from "./progress";

const program = minMax;
const plan = schedule(program);
const byId = new Map(plan.map(item => [item.session.id, item]));
// Conservamos la clave original para recuperar también los registros del primer ciclo.
const storageKey = `initium:${program.id}:cycle:1`;

type Training = {
  progress: Progress;
  saving: boolean;
  save: (next: Progress) => Promise<boolean>;
  failed: boolean;
};

const TrainingContext = createContext<Training | null>(null);

export function useTraining() {
  const value = useContext(TrainingContext);
  if (!value) throw new Error("Falta el contexto de entrenamiento");
  const cycleLogs = cycleHistory(value.progress, plan.length);
  const skipped = cycleLogs.filter(log => log.skipped).length;
  const completed = cycleLogs.length - skipped;
  const [current, following] = pendingSessions(value.progress, plan);
  return {
    ...value, program, plan, byId, cycleLogs, completed, skipped, current, following,
    cycle: value.progress.cycle ?? 1,
    settings: value.progress.settings ?? defaults,
  };
}

export function TrainingProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const endsAt = progress?.settings?.haptics === false ? undefined : progress?.active?.rest?.endsAt;

  useEffect(() => {
    if (!endsAt || Platform.OS === "web") return;
    const delay = endsAt - Date.now();
    if (delay <= 0) return;
    const timeout = setTimeout(() => {
      if (AppState.currentState === "active" && Date.now() - endsAt < 1500) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    }, delay);
    return () => clearTimeout(timeout);
  }, [endsAt]);

  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(storageKey)
      .then(raw => restore(raw, program))
      .then(value => { if (live) setProgress(value); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [attempt]);

  async function save(next: Progress) {
    if (!progress || busy.current) return false;
    busy.current = true;
    setSaving(true);
    setFailed(false);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      setProgress(next);
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  if (!progress) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-page">
        {failed ? (
          <>
            <Text className="text-center text-body text-ink">No pudimos leer tu progreso. Tus datos siguen intactos.</Text>
            <Pressable accessibilityRole="button" className="min-h-touch justify-center active:opacity-60"
              onPress={() => { setFailed(false); setAttempt(attempt + 1); }}>
              <Text className="text-body font-bold text-accent">Reintentar</Text>
            </Pressable>
          </>
        ) : <ActivityIndicator color={colors.accent} />}
      </View>
    );
  }
  return (
    <TrainingContext.Provider value={{ progress, saving, save, failed }}>
      {children}
    </TrainingContext.Provider>
  );
}
