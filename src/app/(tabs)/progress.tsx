import { History } from "../../components/quiz/History";
import { View } from "react-native";
import { Page, Label, Bar } from "../../components/ui";
export default function Progress() {
  return (
    <Page tab>
      <Label bold size={26}>
        Study progress
      </Label>
      <History />
      <Label size={20} bold>
        Sample statistics
      </Label>
      <View className="rounded-panel p-4 gap-4 bg-yellow">
        <Label bold size={30}>
          84% accuracy
        </Label>
        <Label>12 quizzes · 7-day streak</Label>
      </View>
      <Label size={20} bold>
        By topic
      </Label>
      {(
        [
          ["Cell Structure", 92],
          ["Cell Functions", 88],
          ["Cell Division", 72],
        ] as const
      ).map(([topic, score]) => (
        <View
          key={topic}
          className="rounded-card border border-border bg-white p-4 gap-2"
        >
          <View className="flex-row items-center justify-between gap-2">
            <Label>{topic}</Label>
            <Label bold>{score}%</Label>
          </View>
          <Bar fraction={score / 100} />
        </View>
      ))}
      <Label tone="muted">
        These sample statistics are separate from your quiz history.
      </Label>
    </Page>
  );
}
