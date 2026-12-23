import { ReactNode } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BookOpen } from "lucide-react-native";
import { Back, Label, Tap, c } from "../ui";

const illustrations = [
  "login",
  "register",
  "forgot",
  "verify",
  "reset",
  "complete",
] as const;
type Illustration = (typeof illustrations)[number];

// Six square illustrations in two rows, left to right.
function Art({ name }: { name: Illustration }) {
  const { height, width } = useWindowDimensions();
  const index = illustrations.indexOf(name);
  const size = Math.floor(
    name === "register"
      ? Math.min(width * 0.34, 126)
      : Math.min(width - 48, height * (name === "complete" ? 0.36 : 0.24), 240),
  );
  return (
    <View
      className="self-center overflow-hidden"
      style={{ width: size, height: size }}
    >
      <Image
        accessible={false}
        source={require("../../../assets/auth-art.png")}
        style={{
          width: size * 3,
          height: size * 2,
          left: -(index % 3) * size,
          top: -Math.floor(index / 3) * size,
        }}
      />
    </View>
  );
}

export function Brand() {
  return (
    <View className="flex-row items-center gap-2">
      <BookOpen size={30} color={c.forest} />
      <Label bold size={22}>
        QuizMe AI
      </Label>
    </View>
  );
}

export function AuthPage({
  children,
  art,
  title,
}: {
  children: ReactNode;
  art?: Illustration;
  title?: string;
}) {
  const centered = !art || art === "complete";
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="grow px-6 py-4 gap-3"
        >
          {centered ? (
            <Brand />
          ) : (
            <Back
              action={
                <Label size={13} tone="forest" bold>
                  UI preview
                </Label>
              }
            />
          )}
          <View className="grow justify-center gap-4">
            {art === "register" ? (
              <View className="flex-row items-center">
                <View className="flex-1">
                  <Label bold size={30}>
                    {title}
                  </Label>
                </View>
                <Art name={art} />
              </View>
            ) : (
              <>
                {art && <Art name={art} />}
                {title && (
                  <Label bold size={30} center={centered}>
                    {title}
                  </Label>
                )}
              </>
            )}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function LinkButton({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  return (
    <Tap onPress={onPress}>
      <Label center bold tone="forest">
        {title}
      </Label>
    </Tap>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <View accessibilityLiveRegion="polite" className="bg-sage rounded-2xl p-3">
      <Label size={14} tone="forest">
        {children}
      </Label>
    </View>
  );
}
