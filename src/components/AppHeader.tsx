import { useProfile } from "../data/profile";
import { View } from "react-native";
import { router } from "expo-router";
import { BookOpen } from "lucide-react-native";
import { Avatar } from "./Avatar";
import { Label, Tap, c } from "./ui";

export function AppHeader() {
  const { profile } = useProfile();
  return (
    <View className="flex-row items-center gap-2">
      <View className="rounded-xl bg-forest p-2">
        <BookOpen color={c.white} size={24} />
      </View>
      <View className="flex-1">
        <Label size={21} bold>
          QuizMe AI
        </Label>
      </View>
      <Tap label="Open profile" onPress={() => router.navigate("/profile")}>
        <Avatar small name={profile.avatar} />
      </Tap>
    </View>
  );
}
