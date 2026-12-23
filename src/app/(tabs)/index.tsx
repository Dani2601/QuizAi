import { View } from "react-native";
import { router } from "expo-router";
import {
  BookOpen,
  CircleUserRound,
  Flame,
  Layers,
  Plus,
  Target,
} from "lucide-react-native";
import { Page, Label, IconButton, Tap, c } from "../../components/ui";
import { Materials } from "../../components/Materials";
import { StudyArt } from "../../components/StudyArt";

const stats = [
  ["12", "Quizzes", Layers, "bg-mint", c.forest],
  ["84%", "Accuracy", Target, "bg-yellow", c.amber],
  ["7", "Day streak", Flame, "bg-coral", c.orange],
] as const;

export default function Home() {
  return (
    <Page tab>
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
      <View className="gap-1">
        <Label size={30} bold>
          Hi, Daniel!
        </Label>
        <Label tone="muted" size={17}>
          Turn your notes into knowledge.
        </Label>
      </View>
      <View className="items-center">
        <View className="w-full rounded-panel overflow-hidden bg-mint pb-6">
          <StudyArt />
        </View>
        <Tap
          className="-mt-6 w-3/4 flex-row items-center justify-center gap-2 rounded-full bg-forest py-3"
          onPress={() => router.navigate("/create")}
        >
          <Plus color={c.white} size={22} />
          <Label bold tone="white" size={17}>
            Create Quiz
          </Label>
        </Tap>
      </View>
      <View className="flex-row gap-2">
        {stats.map(([value, title, Icon, background, color]) => (
          <View
            key={title}
            className={`flex-1 items-center rounded-card py-3 ${background}`}
          >
            <Icon size={23} color={color} />
            <Label bold size={22}>
              {value}
            </Label>
            <Label center size={13}>
              {title}
            </Label>
          </View>
        ))}
      </View>
      <View className="gap-1">
        <View className="flex-row items-center justify-between">
          <Label size={20} bold>
            Recent materials
          </Label>
          <Tap onPress={() => router.navigate("/library")}>
            <Label tone="forest" bold size={14}>
              See all
            </Label>
          </Tap>
        </View>
        <Materials />
      </View>
      <Label center tone="muted" size={12}>
        Preview · Sample materials and stats
      </Label>
    </Page>
  );
}
