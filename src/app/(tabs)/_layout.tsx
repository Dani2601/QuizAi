import { Tabs } from "expo-router";
import {
  House,
  Library,
  CirclePlus,
  ChartNoAxesColumn,
  UserRound,
} from "lucide-react-native";
import { c } from "../../components/ui";
const tabs = [
  ["index", "Home", House],
  ["library", "Library", Library],
  ["create", "Create", CirclePlus],
  ["progress", "Progress", ChartNoAxesColumn],
  ["profile", "Profile", UserRound],
] as const;
export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.teal,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.bg, borderTopWidth: 0, elevation: 0 },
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
                color={name === "create" ? c.teal : color}
                size={name === "create" ? 28 : 21}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
