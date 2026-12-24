import { type ComponentRef, ReactNode, type Ref } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft, LucideIcon } from "lucide-react-native";

import c from "../theme/colors.json";
export { c };

const textSizes = {
  12: "text-[12px] leading-[17px]",
  13: "text-[13px] leading-[18px]",
  14: "text-[14px] leading-[20px]",
  16: "text-[16px] leading-[22px]",
  17: "text-[17px] leading-[24px]",
  19: "text-[19px] leading-[27px]",
  20: "text-[20px] leading-[28px]",
  21: "text-[21px] leading-[29px]",
  22: "text-[22px] leading-[31px]",
  23: "text-[23px] leading-[32px]",
  24: "text-[24px] leading-[34px]",
  25: "text-[25px] leading-[35px]",
  26: "text-[26px] leading-[36px]",
  30: "text-[30px] leading-[42px]",
  40: "text-[40px] leading-[56px]",
};
const tones = {
  ink: "text-ink",
  muted: "text-muted",
  forest: "text-forest",
  error: "text-error",
  success: "text-success",
  white: "text-white",
};
export function Label({
  children,
  size = 16,
  bold,
  tone = "ink",
  center = false,
}: {
  children: ReactNode;
  size?: keyof typeof textSizes;
  bold?: boolean;
  tone?: keyof typeof tones;
  center?: boolean;
}) {
  return (
    <Text
      className={`${bold ? "font-inter-bold" : "font-inter"} ${textSizes[size]} ${tones[tone]} ${center ? "text-center" : "text-left"}`}
    >
      {children}
    </Text>
  );
}
export function Tap({
  children,
  onPress,
  className = "justify-center",
  label,
  selected,
}: {
  children: ReactNode;
  onPress: () => void;
  className?: string;
  label?: string;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-11 active:opacity-70 ${className}`}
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
      className="w-11 items-center justify-center"
    >
      <Icon size={23} color={c.ink} />
    </Tap>
  );
}
export function Button({
  title,
  onPress,
  accent = false,
  icon: Icon,
}: {
  title: string;
  onPress: () => void;
  accent?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <Tap
      onPress={onPress}
      className={`flex-row items-center gap-2 justify-center rounded-button py-[15px] px-3 ${accent ? "bg-orange" : "bg-forest"}`}
    >
      <Label bold center tone="white">
        {title}
      </Label>
      {Icon && <Icon size={20} color={c.white} />}
    </Tap>
  );
}
export function Page({
  children,
  footer,
  tab = false,
  scrollRef,
}: {
  children: ReactNode;
  footer?: ReactNode;
  tab?: boolean;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
}) {
  return (
    <SafeAreaView
      edges={
        tab ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]
      }
      className="flex-1 bg-bg"
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="p-4 gap-4"
      >
        {children}
      </ScrollView>
      {footer && <View className="px-4 py-3 gap-3">{footer}</View>}
    </SafeAreaView>
  );
}
export function Back({ action }: { action?: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-2 -mx-2.5">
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
      className="h-2.5 rounded-lg bg-track"
    >
      <View
        className="h-2.5 rounded-lg bg-progress"
        style={{ width: `${fraction * 100}%` }}
      />
    </View>
  );
}
