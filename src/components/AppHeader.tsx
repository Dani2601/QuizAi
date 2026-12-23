import { View } from "react-native";
import { router } from "expo-router";
import { BookOpen, CircleUserRound } from "lucide-react-native";
import { Label, IconButton, c } from "./ui";

export function AppHeader() {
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
      <IconButton
        icon={CircleUserRound}
        label="Open profile"
        onPress={() => router.navigate("/profile")}
      />
    </View>
  );
}
