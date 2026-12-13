import NotebookPen from "lucide-react-native/icons/notebook-pen";
import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { movements } from "@/programs/movements";
import type { Exercise } from "@/programs/types";
import colors from "@/theme/colors.json";
import { updateNote } from "@/training/progress";
import { useTraining } from "@/training/provider";

export function ExerciseNote({ movement }: { movement: Exercise["movement"] }) {
  const { progress, saving, save } = useTraining();
  const { top, bottom } = useSafeAreaInsets();
  const [draft, setDraft] = useState<string>();
  const [failed, setFailed] = useState(false);
  const note = progress.notes?.[movement] ?? "";

  function close() {
    if (!saving) setDraft(undefined);
  }

  async function submit() {
    if (draft === undefined) return;
    if (draft.trim() === note || await save(updateNote(progress, movement, draft))) {
      setDraft(undefined);
    } else {
      setFailed(true);
    }
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={note ? "Editar nota" : "Agregar nota"}
        disabled={saving} onPress={() => { Keyboard.dismiss(); setFailed(false); setDraft(note); }}
        className="min-h-touch flex-row items-center gap-2 active:opacity-60">
        <NotebookPen size={19} color={note ? colors.accent : colors.ink} />
        <Text className={note ? "text-label font-semibold text-accent" : "text-label font-semibold text-ink"}>Nota</Text>
      </Pressable>
      {draft !== undefined && (
        <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}
            className="flex-1 justify-end bg-black/60" style={{ paddingTop: top }}>
            <View accessibilityViewIsModal className="mx-auto max-h-full w-full max-w-xl rounded-t-panel bg-surface"
              style={{ paddingBottom: bottom }}>
              <ScrollView keyboardShouldPersistTaps="handled">
                <View className="gap-3 px-page py-4">
                  <Text accessibilityRole="header" className="text-heading font-bold text-ink">Nota personal</Text>
                  <Text className="text-body font-semibold text-ink">{movements[movement].name}</Text>
                  <TextInput accessibilityLabel="Nota del ejercicio" autoFocus multiline textAlignVertical="top"
                    className="h-32 rounded-control bg-raised p-3 text-body text-ink"
                    placeholder="Ej. Asiento en 4, agarre neutro" placeholderTextColor={colors.muted}
                    editable={!saving} value={draft} onChangeText={setDraft} />
                  <Text className="text-label text-muted">Vas a ver esta nota cada vez que hagas esta variante.</Text>
                  {failed && <Text accessibilityLiveRegion="polite" className="text-label text-danger">No se guardó la nota. Volvé a intentar.</Text>}
                  <View className="flex-row items-center gap-3">
                    <Pressable accessibilityRole="button" onPress={close} disabled={saving}
                      className="min-h-touch flex-1 items-center justify-center active:opacity-60">
                      <Text className="text-body font-semibold text-ink">Cancelar</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={submit} disabled={saving}
                      className="min-h-touch flex-1 items-center justify-center rounded-control bg-accent active:bg-pressed">
                      <Text className="text-body font-bold text-canvas">{note && !draft.trim() ? "Borrar nota" : "Guardar nota"}</Text>
                    </Pressable>
                  </View>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </>
  );
}
