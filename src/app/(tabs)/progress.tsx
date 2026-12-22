import { View } from "react-native";
import { Page, Label, c, s, Bar } from "../../components/ui";
export default function Progress() {
  return (
    <Page tab>
      <Label bold size={26}>
        Study progress
      </Label>
      <View style={[s.block, { backgroundColor: c.yellow }]}>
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
        <View key={topic} style={s.card}>
          <View style={s.between}>
            <Label>{topic}</Label>
            <Label bold>{score}%</Label>
          </View>
          <Bar fraction={score / 100} />
        </View>
      ))}
      <Label color={c.muted}>
        Sample history · Preview quizzes don’t change these stats.
      </Label>
    </Page>
  );
}
