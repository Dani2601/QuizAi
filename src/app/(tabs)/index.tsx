import { View } from "react-native";
import { router } from "expo-router";
import { CircleUserRound, Sparkles } from "lucide-react-native";
import { Page, Label, IconButton, c, Button } from "../../components/ui";
import { Materials } from "../../components/Materials";
export default function Home() {
  const hour = new Date().getHours();
  return (
    <Page tab>
      <View className="flex-row items-center justify-between gap-2">
        <Label size={21} tone="teal" bold>
          QuizMe AI
        </Label>
        <IconButton
          icon={CircleUserRound}
          label="Open profile"
          onPress={() => router.navigate("/profile")}
        />
      </View>
      <View className="gap-1.5">
        <Label size={25} bold>
          Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"},
          Student!
        </Label>
        <Label tone="muted" size={17}>
          Ready to learn today?
        </Label>
      </View>
      <View className="flex-row items-center gap-2">
        {(
          [
            ["12", "Quizzes", "bg-mint"],
            ["84%", "Accuracy", "bg-yellow"],
            ["7", "Day streak", "bg-coral"],
          ] as const
        ).map(([value, title, background]) => (
          <View
            key={title}
            className={`flex-1 rounded-[15px] py-3.5 gap-2.5 ${background}`}
          >
            <Label center bold size={24}>
              {value}
            </Label>
            <Label center size={13} tone="muted">
              {title}
            </Label>
          </View>
        ))}
      </View>
      <View className="rounded-panel p-4 gap-4 bg-mint">
        <Sparkles size={28} color={c.teal} />
        <Label bold size={23}>
          Create a new quiz
        </Label>
        <Label size={17} tone="muted">
          Turn your notes into knowledge.
        </Label>
        <Button
          title="Create Quiz"
          onPress={() => router.navigate("/create")}
        />
      </View>
      <Label bold size={20}>
        Recent materials
      </Label>
      <Materials />
      <Label center tone="muted" size={12}>
        Preview · Sample materials and stats
      </Label>
    </Page>
  );
}
