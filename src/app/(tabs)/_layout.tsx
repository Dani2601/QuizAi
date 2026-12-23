import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";
import {
  House,
  BookOpen,
  SquarePlus,
  ChartNoAxesColumn,
  UserRound,
} from "lucide-react-native";
import { c } from "../../components/ui";
const tabs = [
  ["index", "Home", House],
  ["library", "Library", BookOpen],
  ["create", "Create", SquarePlus],
  ["progress", "Progress", ChartNoAxesColumn],
  ["profile", "Profile", UserRound],
] as const;
export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.forest,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: {
          backgroundColor: c.bg,
          borderTopWidth: 0,
          elevation: 0,
          height: 72 + bottom,
          paddingTop: 6,
          paddingHorizontal: 12,
          paddingBottom: bottom + 8,
        },
        tabBarBackground: () => (
          <View className="mx-2 mt-0.5 h-16 rounded-full border border-border bg-bg shadow-sm" />
        ),
        tabBarLabelPosition: "below-icon",
        tabBarActiveBackgroundColor: c.mint,
        tabBarItemStyle: {
          borderRadius: 32,
          overflow: "hidden",
          marginHorizontal: 1,
          paddingVertical: 0,
        },
        tabBarLabelStyle: { fontFamily: "Inter_400Regular", fontSize: 11 },
      }}
    >
      {tabs.map(([name, title, Icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => (
              <Icon
                color={name === "create" ? c.forest : color}
                size={name === "create" ? 23 : 21}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
