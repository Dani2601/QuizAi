import AsyncStorage from "@react-native-async-storage/async-storage";
import { ReactNode, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Image,
  View,
  useWindowDimensions,
} from "react-native";
import { Label } from "../ui";
import { Tour } from "./Tour";

const completionKey = "quizme.onboarding.completed.v1";

function Splash({ reduced }: { reduced: boolean }) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 32, 380, height * 0.52);
  const [scale] = useState(() => new Animated.Value(reduced ? 1 : 0.88));
  useEffect(() => {
    if (reduced) return;
    scale.setValue(0.88);
    const intro = Animated.timing(scale, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    });
    intro.start();
    return () => intro.stop();
  }, [scale, reduced]);
  return (
    <View className="flex-1 items-center justify-center bg-bg px-5 gap-3">
      <Animated.View style={{ transform: [{ scale }] }}>
        <Image
          source={require("../../../assets/onboarding/book.png")}
          accessible={false}
          resizeMode="contain"
          style={{ width: size, height: size * 0.8 }}
        />
      </Animated.View>
      <Label center size={40} bold>
        QuizMe AI
      </Label>
      <Label center size={19}>
        Turn your notes into knowledge.
      </Label>
    </View>
  );
}

export function Launch({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"loading" | "tour" | "app">("loading");
  const [reduced, setReduced] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      const [completed, reduce] = await Promise.all([
        AsyncStorage.getItem(completionKey).catch(() => null),
        AccessibilityInfo.isReduceMotionEnabled().catch(() => true),
      ]);
      if (!active) return;
      setReduced(reduce);
      const destination = completed === "yes" ? "app" : "tour";
      if (reduce || completed === "yes") setPhase(destination);
      else timer = setTimeout(() => setPhase(destination), 1000);
    }
    void load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  async function finish() {
    if (saving) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(completionKey, "yes");
    } catch {
      // Storage may be disabled. Let the user continue for this session.
      console.warn(
        "Could not save onboarding completion. The tour may appear again.",
      );
    }
    setPhase("app");
  }

  if (phase === "loading") return <Splash reduced={reduced} />;
  if (phase === "tour") return <Tour reduced={reduced} onFinish={finish} />;
  return <>{children}</>;
}
