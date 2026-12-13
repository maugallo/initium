import { Tabs } from "expo-router";
import House from "lucide-react-native/icons/house";
import Layers from "lucide-react-native/icons/layers";
import History from "lucide-react-native/icons/history";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "@/theme/colors.json";

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 64 + insets.bottom },
      tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
      sceneStyle: { backgroundColor: colors.canvas },
    }}>
      <Tabs.Screen name="index" options={{
        title: "Inicio", tabBarIcon: ({ color }) => <House size={22} color={color} />,
      }} />
      <Tabs.Screen name="program" options={{
        title: "Programa", tabBarIcon: ({ color }) => <Layers size={22} color={color} />,
      }} />
      <Tabs.Screen name="history" options={{
        title: "Historial", tabBarIcon: ({ color }) => <History size={22} color={color} />,
      }} />
    </Tabs>
  );
}
