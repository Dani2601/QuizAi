import "../../global.css";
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
    <View className="flex-1 bg-canvas">
      <View className="flex-1 w-full max-w-[600px] self-center bg-bg">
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
