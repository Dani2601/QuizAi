import { View } from "react-native";
import { router } from "expo-router";
import {
  BookText,
  Layers,
  GraduationCap,
  ListChecks,
  CircleCheck,
} from "lucide-react-native";
import { Page, Label, c, s, Tap, Button, Back } from "../components/ui";
import { useMaterial } from "../data/useMaterial";
export default function Details() {
  const { material, id, topics } = useMaterial();
  function start(mode = "practice") {
    router.push({ pathname: "/configure", params: { id, mode } });
  }
  return (
    <Page footer={<Button title="Start Studying" onPress={() => start()} />}>
      <Back />
      <View
        style={{ padding: 9, backgroundColor: "#E3E9E5", borderRadius: 12 }}
      >
        <Label color={c.muted}>{material.type}</Label>
      </View>
      <Label bold size={26}>
        {material.title}
      </Label>
      <Label color={c.muted}>22 December 2026 · Sample</Label>
      <View
        style={[s.block, { backgroundColor: "#E1F0DE", gap: 10, padding: 12 }]}
      >
        <Label bold size={17}>
          Explore your material
        </Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {(
            [
              ["Summary", BookText, c.teal, null],
              ["Flashcards", Layers, "#DA6241", null],
              ["Quiz", ListChecks, "#C2770C", "practice"],
              ["Exam", GraduationCap, "#65901B", "exam"],
            ] as const
          ).map(([title, Icon, color, mode]) => {
            const content = (
              <>
                <Icon size={23} color={color} />
                <Label bold size={17}>
                  {title}
                </Label>
                <Label color={c.muted} size={13}>
                  {!mode
                    ? "Coming soon"
                    : mode === "exam"
                      ? "Get prepared"
                      : "Test yourself"}
                </Label>
              </>
            );
            const style = [
              s.card,
              { flexBasis: "47%" as const, flexGrow: 1, padding: 12 },
            ];
            return mode ? (
              <Tap key={title} style={style} onPress={() => start(mode)}>
                {content}
              </Tap>
            ) : (
              <View key={title} style={style}>
                {content}
              </View>
            );
          })}
        </View>
      </View>
      <Label size={20} bold>
        Available topics
      </Label>
      {topics.map((topic) => (
        <View key={topic} style={[s.row, { paddingVertical: 5 }]}>
          <CircleCheck color={c.teal} size={17} />
          <Label>{topic}</Label>
        </View>
      ))}
    </Page>
  );
}
