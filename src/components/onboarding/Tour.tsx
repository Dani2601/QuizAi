import { useEffect, useMemo, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowRight, BookOpen } from "lucide-react-native";
import { Button, c, Label, Tap } from "../ui";

const slides = [
  {
    title: "Turn notes into knowledge",
    description:
      "Start with a lesson and turn key ideas into practice questions.",
    image: require("../../../assets/onboarding/notes.png"),
  },
  {
    title: "Study smarter",
    description:
      "Practice with instant feedback or test yourself in exam mode.",
    image: require("../../../assets/onboarding/study.png"),
  },
  {
    title: "Track your improvement",
    description: "Review your results and see which topics need more practice.",
    image: require("../../../assets/onboarding/results.png"),
  },
];

function Dot({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [scale] = useState(() => new Animated.Value(active ? 1 : 0));
  useEffect(() => {
    const animation = Animated.timing(scale, {
      toValue: active ? 1 : 0,
      duration: reduced ? 0 : 180,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [active, reduced, scale]);
  return (
    <Animated.View
      style={{
        height: 10,
        borderRadius: 5,
        width: scale.interpolate({ inputRange: [0, 1], outputRange: [10, 30] }),
        backgroundColor: active ? c.forest : c.border,
      }}
    />
  );
}

export function Tour({
  onFinish,
  reduced,
}: {
  onFinish: () => void;
  reduced: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 32, 420, height * 0.42);
  const [index, setIndex] = useState(0);
  const [offset] = useState(() => new Animated.Value(0));
  const slide = slides[index];
  const last = index === slides.length - 1;
  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) =>
          Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) < 42) return;
          setIndex((current) =>
            Math.max(
              0,
              Math.min(slides.length - 1, current + (g.dx < 0 ? 1 : -1)),
            ),
          );
        },
      }),
    [],
  );
  useEffect(() => {
    if (reduced) return;
    offset.setValue(16);
    const transition = Animated.timing(offset, {
      toValue: 0,
      duration: 230,
      useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [index, offset, reduced]);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center gap-2 px-6 pt-3 min-h-16">
        <BookOpen color={c.forest} size={30} />
        <View className="flex-1">
          <Label size={21} bold>
            QuizMe AI
          </Label>
        </View>
        {!last && (
          <Tap
            label="Skip"
            onPress={onFinish}
            className="min-w-11 justify-center items-end"
          >
            <Label bold tone="forest">
              Skip
            </Label>
          </Tap>
        )}
      </View>
      <View className="flex-1 web:touch-pan-y" {...swipe.panHandlers}>
        <ScrollView
          key={index}
          contentContainerClassName="grow justify-center py-4 px-4"
        >
          <Animated.View
            accessibilityLiveRegion="polite"
            style={{ transform: [{ translateY: offset }] }}
          >
            <View className="items-center gap-5">
              <Image
                source={slide.image}
                accessible={false}
                resizeMode="contain"
                style={{ width: size, height: size * 0.84 }}
              />
              <View className="items-center px-3 gap-4 max-w-[380px]">
                <Label center size={30} bold>
                  {slide.title}
                </Label>
                <Label center size={19}>
                  {slide.description}
                </Label>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
      <View className="gap-5 px-6 pb-6 pt-3">
        <View
          accessible
          accessibilityLabel={`Page ${index + 1} of ${slides.length}`}
          className="flex-row justify-center gap-2.5"
        >
          {slides.map((item, i) => (
            <Dot key={item.title} active={i === index} reduced={reduced} />
          ))}
        </View>
        <Button
          title={last ? "Get Started" : "Next"}
          icon={ArrowRight}
          onPress={last ? onFinish : () => setIndex(index + 1)}
        />
      </View>
    </SafeAreaView>
  );
}
