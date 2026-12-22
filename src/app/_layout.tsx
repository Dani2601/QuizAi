import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { c } from "../components/ui";
export default function Root() {
  const [ready, error] = useFonts({ Inter_400Regular, Inter_700Bold });
  if (!ready && !error) return null;
  return (
    <View style={{ flex: 1, backgroundColor: "#E8EEEB" }}>
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 600,
          alignSelf: "center",
          backgroundColor: c.bg,
        }}
      >
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: c.bg },
          }}
        />
      </View>
    </View>
  );
}
