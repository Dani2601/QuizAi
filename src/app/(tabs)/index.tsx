import { View } from "react-native";
import { router } from "expo-router";
import { CircleUserRound, Sparkles } from "lucide-react-native";
import { Page, Label, IconButton, s, c, Button } from "../../components/ui";
import { Materials } from "../../components/Materials";
export default function Home() {
  const hour = new Date().getHours();
  return (
    <Page tab>
      <View style={s.between}>
        <Label size={21} color={c.teal} bold>
          QuizMe AI
        </Label>
        <IconButton
          icon={CircleUserRound}
          label="Open profile"
          onPress={() => router.navigate("/profile")}
        />
      </View>
      <View style={{ gap: 6 }}>
        <Label size={25} bold>
          Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"},
          Student!
        </Label>
        <Label color={c.muted} size={17}>
          Ready to learn today?
        </Label>
      </View>
      <View style={[s.row, { gap: 8 }]}>
        {(
          [
            ["12", "Quizzes", c.mint],
            ["84%", "Accuracy", c.yellow],
            ["7", "Day streak", c.coral],
          ] as const
        ).map(([value, title, backgroundColor]) => (
          <View
            key={title}
            style={{
              flex: 1,
              backgroundColor,
              borderRadius: 15,
              paddingVertical: 14,
              gap: 10,
            }}
          >
            <Label center bold size={24}>
              {value}
            </Label>
            <Label center size={13} color={c.muted}>
              {title}
            </Label>
          </View>
        ))}
      </View>
      <View style={[s.block, { backgroundColor: c.mint }]}>
        <Sparkles size={28} color={c.teal} />
        <Label bold size={23}>
          Create a new quiz
        </Label>
        <Label size={17} color={c.muted}>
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
      <Label center color={c.muted} size={12}>
        Preview · Sample materials and stats
      </Label>
    </Page>
  );
}
