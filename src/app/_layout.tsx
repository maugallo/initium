import "../../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import colors from "@/theme/colors.json";
import { TrainingProvider } from "@/training/provider";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <TrainingProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} />
      </TrainingProvider>
    </>
  );
}
