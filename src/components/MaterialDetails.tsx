import { View } from "react-native";
import { router } from "expo-router";
import {
  BookOpen,
  FileText,
  Layers,
  GraduationCap,
  ListChecks,
  ChevronRight,
  Play,
} from "lucide-react-native";
import { Page, Label, c, Tap, Button, Back } from "./ui";
import { MaterialIcon } from "./Materials";
import { useMaterial } from "../data/useMaterial";

const tools = [
  ["Summary", FileText, c.success, null, "Coming soon"],
  ["Flashcards", Layers, c.amber, null, "Coming soon"],
  ["Quiz", ListChecks, c.violet, "practice", "Practice with feedback."],
  ["Exam", GraduationCap, c.blue, "exam", "Review after submission."],
] as const;

export function MaterialDetails({
  draft,
}: {
  draft?: { title: string; subject: string; type: string };
}) {
  const { material, id, topics } = useMaterial();
  function start(mode = "practice", topic?: number) {
    router.push({
      pathname: "/configure",
      params: {
        id,
        mode,
        ...(topic === undefined ? {} : { topics: String(topic) }),
      },
    });
  }
  return (
    <Page
      footer={
        <Button title="Start Studying" icon={Play} onPress={() => start()} />
      }
    >
      <Back />
      <View className="flex-row items-center gap-4">
        <MaterialIcon type={draft?.type ?? material.type} large />
        <View className="flex-1 gap-1">
          <Label bold size={24}>
            {draft ? draft.subject + " — " + draft.title : material.title}
          </Label>
          <Label tone="muted" size={14}>
            Sample · {material.questions.length} questions
          </Label>
        </View>
      </View>
      {draft && (
        <Label size={14} tone="muted">
          Demo questions from {material.title}. Your material hasn’t been
          analyzed.
        </Label>
      )}
      <View className="rounded-panel bg-sage gap-3 p-3">
        <Label bold size={21}>
          Study tools
        </Label>
        <View className="flex-row flex-wrap gap-2">
          {tools.map(([title, Icon, color, mode, subtitle]) => {
            const content = (
              <>
                <View className="flex-row items-center justify-between">
                  <Icon size={26} color={color} />
                  {mode && <ChevronRight size={18} color={c.muted} />}
                </View>
                <Label bold size={17}>
                  {title}
                </Label>
                <Label size={13} tone="muted">
                  {subtitle}
                </Label>
              </>
            );
            const className = "basis-[47%] grow rounded-2xl bg-white p-3 gap-1";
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
      <View className="gap-2">
        <Label bold size={20}>
          {draft ? "Sample topics" : "Topics in this material"}
        </Label>
        {topics.map((topic, index) => (
          <Tap
            key={topic}
            className="flex-row items-center gap-3 rounded-xl border border-border px-3 py-2"
            onPress={() => start("practice", index)}
          >
            <BookOpen size={19} color={c.forest} />
            <View className="flex-1">
              <Label>{topic}</Label>
            </View>
            <ChevronRight size={18} color={c.muted} />
          </Tap>
        ))}
      </View>
    </Page>
  );
}
