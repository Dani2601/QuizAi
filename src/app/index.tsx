import { Image, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { AuthPage } from "../components/auth/layout";
import { Label, Button, Tap } from "../components/ui";

export default function Welcome() {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 32, height * 0.44, 420);
  return (
    <AuthPage>
      <Image
        className="self-center"
        resizeMode="contain"
        accessible={false}
        source={require("../../assets/onboarding/book.png")}
        style={{ width: size, height: size * 0.8 }}
      />
      <View className="gap-2 mb-3">
        <Label size={30} center bold>
          Welcome to QuizMe AI
        </Label>
        <Label center size={17} tone="muted">
          Turn your notes into knowledge.
        </Label>
      </View>
      <Button title="Log In" onPress={() => router.push("/auth/login")} />
      <Tap
        className="border border-forest rounded-button py-3.5"
        onPress={() => router.push("/auth/register")}
      >
        <Label center bold>
          Create Account
        </Label>
      </Tap>
    </AuthPage>
  );
}
