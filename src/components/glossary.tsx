import colors from "@/theme/colors.json";
import { techniques } from "@/training/techniques";
import BookOpen from "lucide-react-native/icons/book-open";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { Keyboard, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const basics = {
  "RIR · Repeticiones en reserva": "Cuántas repeticiones más podrías hacer con buena técnica. Si hiciste 8 y te quedaban 2, terminaste en RIR 2. El objetivo puede cambiar de una serie a otra.",
  "Fallo · RIR 0": "Ya no te queda otra repetición completa con buena técnica. En el registro contá las repeticiones que completaste.",
  "Series de calentamiento": "Son las series previas con menos carga. El porcentaje se calcula sobre el peso de trabajo de ese ejercicio.",
  "Series efectivas": "Son las que registrás. Si ves 2 × 6–8, son dos series de entre 6 y 8 repeticiones cada una, además del calentamiento.",
  "Kg por mancuerna": "Anotá el peso de una sola mancuerna. Si usás dos de 20 kg, ingresá 20.",
};

function Definitions({ terms }: { terms: Record<string, string> }) {
  return Object.entries(terms).map(([name, description]) => (
    <View key={name} className="gap-1 border-b border-line py-4">
      <Text accessibilityRole="header" className="text-body font-semibold text-ink">{name}</Text>
      <Text className="text-body text-muted">{description}</Text>
    </View>
  ));
}

export function GlossaryButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const { top, bottom } = useSafeAreaInsets();
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Glosario"
        onPress={() => { Keyboard.dismiss(); setOpen(true); }}
        className="min-h-touch min-w-touch flex-row items-center justify-center gap-2 rounded-control active:bg-raised">
        <BookOpen size={21} color={compact ? colors.ink : colors.accent} />
        {!compact && <Text className="text-label font-semibold text-accent">Glosario</Text>}
      </Pressable>
      {open && (
        <Modal statusBarTranslucent navigationBarTranslucent onRequestClose={() => setOpen(false)}>
          <View accessibilityViewIsModal className="flex-1 bg-canvas" style={{ paddingTop: top, paddingBottom: bottom }}>
            <View className="mx-auto w-full max-w-xl flex-1">
              <View className="flex-row items-center justify-between border-b border-line py-1 pl-page pr-2">
                <Text accessibilityRole="header" className="text-heading font-bold text-ink">Glosario</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Cerrar glosario" onPress={() => setOpen(false)}
                  className="size-touch items-center justify-center rounded-full active:bg-raised">
                  <X size={23} color={colors.ink} />
                </Pressable>
              </View>
              <ScrollView>
                <View className="px-page pb-6">
                  <Text className="mt-6 text-caption font-bold tracking-widest text-accent">CONCEPTOS BÁSICOS</Text>
                  <Definitions terms={basics} />
                  <Text className="mt-6 text-caption font-bold tracking-widest text-accent">TÉCNICAS DE INTENSIDAD</Text>
                  <Text className="mt-2 text-body text-ink">En esta rutina se aplican al final de la última serie efectiva, solo cuando lo indica el ejercicio.</Text>
                  <Definitions terms={techniques} />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
