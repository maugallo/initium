import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  title: string;
  detail: string;
  message: string;
  confirm: string;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmAction({ title, detail, message, confirm, saving, onCancel, onConfirm }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={() => { if (!saving) onCancel(); }}>
      <View className="flex-1 justify-end bg-black/60" style={{ paddingTop: top }}>
        <Pressable accessible={false} className="absolute inset-0" disabled={saving} onPress={onCancel} />
        <View accessibilityViewIsModal className="mx-auto max-h-full w-full max-w-xl rounded-t-panel bg-surface"
          style={{ paddingBottom: bottom }}>
          <ScrollView>
            <View className="gap-3 p-page">
              <Text accessibilityRole="header" className="text-heading font-bold text-ink">{title}</Text>
              <Text className="text-body font-semibold text-ink">{detail}</Text>
              <Text className="text-body text-muted">{message}</Text>
              <View className="mt-2 flex-row items-center gap-3">
                <Pressable accessibilityRole="button" disabled={saving} onPress={onCancel}
                  className="min-h-touch flex-1 items-center justify-center rounded-control bg-raised px-2 active:opacity-60">
                  <Text className="text-body font-semibold text-ink">Cancelar</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={saving} onPress={onConfirm}
                  className="min-h-touch flex-1 items-center justify-center rounded-control bg-accent px-2 active:bg-pressed">
                  <Text className="text-center text-body font-bold text-canvas">{confirm}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
