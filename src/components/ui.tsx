import { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  StyleProp,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft, LucideIcon } from "lucide-react-native";

export const c = {
  bg: "#F8F7F2",
  white: "#FFFFFF",
  ink: "#182522",
  muted: "#596C67",
  teal: "#087F75",
  progress: "#14B8A6",
  orange: "#FF642E",
  mint: "#D4F1ED",
  yellow: "#FFF0CF",
  coral: "#FFDCD4",
  green: "#E2F3DC",
  success: "#327234",
  error: "#A4342C",
  border: "#E3E9E5",
};
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  card: { backgroundColor: c.white, borderRadius: 20, padding: 16, gap: 8 },
  block: { borderRadius: 24, padding: 16, gap: 16 },
  grow: { flex: 1 },
});
export function Label({
  children,
  size = 16,
  bold,
  color = c.ink,
  center = false,
}: {
  children: ReactNode;
  size?: number;
  bold?: boolean;
  color?: string;
  center?: boolean;
}) {
  return (
    <Text
      style={{
        fontFamily: bold ? "Inter_700Bold" : "Inter_400Regular",
        fontSize: size,
        lineHeight: Math.round(size * 1.4),
        color,
        textAlign: center ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}
export function Tap({
  children,
  onPress,
  style,
  label,
  selected,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: 44, justifyContent: "center" },
        style,
        pressed && { opacity: 0.7 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function IconButton({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  return (
    <Tap
      label={label}
      onPress={onPress}
      style={{ width: 44, alignItems: "center" }}
    >
      <Icon size={23} color={c.ink} />
    </Tap>
  );
}
export function Button({
  title,
  onPress,
  accent = false,
}: {
  title: string;
  onPress: () => void;
  accent?: boolean;
}) {
  return (
    <Tap
      onPress={onPress}
      style={{
        borderRadius: 17,
        backgroundColor: accent ? c.orange : c.teal,
        minHeight: 52,
        padding: 12,
      }}
    >
      <Label bold center color={accent ? "#24160D" : c.white}>
        {title}
      </Label>
    </Tap>
  );
}
export function Page({
  children,
  footer,
  tab = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  tab?: boolean;
}) {
  return (
    <SafeAreaView
      edges={
        tab ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]
      }
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16 }}
      >
        {children}
      </ScrollView>
      {footer && (
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}>
          {footer}
        </View>
      )}
    </SafeAreaView>
  );
}
export function Back({ action }: { action?: ReactNode }) {
  return (
    <View style={[s.between, { marginHorizontal: -10 }]}>
      <IconButton
        label="Back"
        icon={ArrowLeft}
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/")
        }
      />
      {action}
    </View>
  );
}
export function Bar({ fraction }: { fraction: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
      style={{ height: 10, borderRadius: 8, backgroundColor: "#DCEAE6" }}
    >
      <View
        style={{
          height: 10,
          borderRadius: 8,
          width: `${fraction * 100}%`,
          backgroundColor: c.progress,
        }}
      />
    </View>
  );
}
