import { View } from "react-native";
import { router } from "expo-router";
import {
  BookText,
  Layers,
  GraduationCap,
  ListChecks,
  CircleCheck,
} from "lucide-react-native";
import { Page, Label, c, Tap, Button, Back } from "../components/ui";
import { useMaterial } from "../data/useMaterial";
export default function Details() {
  const { material, id, topics } = useMaterial();
  function start(mode = "practice") {
    router.push({ pathname: "/configure", params: { id, mode } });
  }
  return (
    <Page footer={<Button title="Start Studying" onPress={() => start()} />}>
      <Back />
      <View className="p-[9px] bg-badge rounded-xl">
        <Label tone="muted">{material.type}</Label>
      </View>
      <Label bold size={26}>
        {material.title}
      </Label>
      <Label tone="muted">22 December 2026 · Sample</Label>
      <View className="rounded-panel bg-sage gap-2.5 p-3">
        <Label bold size={17}>
          Explore your material
        </Label>
        <View className="flex-row flex-wrap gap-2">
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
                <Label tone="muted" size={13}>
                  {!mode
                    ? "Coming soon"
                    : mode === "exam"
                      ? "Get prepared"
                      : "Test yourself"}
                </Label>
              </>
            );
            const className =
              "basis-[47%] grow p-3 rounded-card bg-white gap-2";
            return mode ? (
              <Tap
                key={title}
                className={className}
                onPress={() => start(mode)}
              >
                {content}
              </Tap>
            ) : (
              <View key={title} className={className}>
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
        <View key={topic} className="flex-row items-center gap-3 py-[5px]">
          <CircleCheck color={c.teal} size={17} />
          <Label>{topic}</Label>
        </View>
      ))}
    </Page>
  );
}
