import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlossaryButton } from "@/components/glossary";
import { SessionPreview } from "@/components/session-preview";
import type { Session } from "@/programs/types";
import colors from "@/theme/colors.json";
import { useTraining } from "@/training/provider";
import { sessionStatus } from "@/training/progress";

export default function ProgramScreen() {
  const { current, program, completed, skipped, cycleLogs, plan, cycle } = useTraining();
  const [selection, setSelection] = useState<{ cycle: number; week: number | null }>();
  const expanded = selection?.cycle === cycle ? selection.week : current?.week.number ?? null;
  const [preview, setPreview] = useState<Session | null>(null);
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <ScrollView>
        <View className="mx-auto w-full max-w-xl px-page py-5">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2">
            <Text accessibilityRole="header" className="text-title font-bold text-ink">Programa</Text>
            <GlossaryButton />
          </View>
          <Text className="mt-1 text-body text-muted">{program.name} · Ciclo {cycle} · {plan.length} sesiones</Text>
          <Text className="mt-1 text-label text-muted">Completadas {completed}{skipped > 0 && ` · Omitidas ${skipped}`}</Text>
          {program.weeks.map((week, i) => {
            const open = week.number === expanded;
            const active = current?.week.number === week.number;
            const Chevron = open ? ChevronDown : ChevronRight;
            return (
              <View key={week.number}>
                {program.weeks[i - 1]?.block !== week.block && (
                  <Text className="mb-2 mt-7 text-caption font-bold tracking-widest text-accent">BLOQUE {week.block}</Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  className="min-h-action flex-row items-center gap-3 border-t border-line py-3 active:opacity-60"
                  onPress={() => setSelection({ cycle, week: open ? null : week.number })}
                >
                  <View className="flex-1">
                    <Text className="text-body font-semibold text-ink">Semana {String(week.number).padStart(2, "0")}</Text>
                    <Text className="text-label text-muted">{week.phase}</Text>
                  </View>
                  {active && <Text className="text-label text-accent">Actual</Text>}
                  <Chevron size={18} color={colors.muted} />
                </Pressable>
                {open && (
                  <View className="mb-4 rounded-panel bg-surface px-4 py-2">
                    <Text className="py-2 text-label text-muted">{week.guidance}</Text>
                    {week.sessions.map((session, day) => {
                      const status = sessionStatus(cycleLogs, session.id);
                      return (
                        <Pressable
                          key={session.id}
                          accessibilityRole="button"
                          onPress={() => setPreview(session)}
                          className="min-h-touch flex-row items-center gap-2 border-t border-line py-2 active:opacity-60"
                        >
                          <Text className="text-label text-muted">0{day + 1}</Text>
                          <Text className="flex-1 text-body text-ink">{session.title}</Text>
                          {status && <Text className={status === "Omitido" ? "text-label text-muted" : "text-label text-accent"}>{status}</Text>}
                          <ChevronRight color={colors.muted} size={16} />
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
      {preview && expanded && <SessionPreview session={preview} week={expanded} onClose={() => setPreview(null)} />}
    </View>
  );
}
