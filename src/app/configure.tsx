import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Circle, CircleCheck } from "lucide-react-native";
import { Page, Label, c, Back, Button, Tap } from "../components/ui";
import { useMaterial } from "../data/useMaterial";
export default function Configure() {
  const { material, id, topics, selected, exam } = useMaterial();
  const [isExam, setExam] = useState(exam);
  const [selection, setSelection] = useState(selected);
  const count = material.questions.filter((q) =>
    selection.includes(q.topic),
  ).length;
  return (
    <Page
      footer={
        count > 0 ? (
          <Button
            title={`Start ${isExam ? "Exam" : "Quiz"} · ${count} ${count === 1 ? "question" : "questions"}`}
            onPress={() =>
              router.push({
                pathname: "/quiz",
                params: {
                  id,
                  mode: isExam ? "exam" : "practice",
                  topics: topics
                    .map((_, i) => i)
                    .filter((i) => selection.includes(topics[i]))
                    .join(","),
                },
              })
            }
          />
        ) : (
          <Label center>Select a topic to continue.</Label>
        )
      }
    >
      <Back />
      <Label bold size={26}>
        Create a quiz
      </Label>
      <Label tone="muted">{material.title}</Label>
      <Label bold size={19}>
        Mode
      </Label>
      <View className="flex-row items-center gap-3">
        {["Practice", "Exam"].map((mode, i) => (
          <Tap
            key={mode}
            selected={isExam === !!i}
            onPress={() => setExam(!!i)}
            className={`flex-1 rounded-card border border-border p-4 justify-center ${isExam === !!i ? "bg-mint" : "bg-white"}`}
          >
            <Label bold center>
              {mode}
            </Label>
          </Tap>
        ))}
      </View>
      <Label tone="muted">
        {isExam
          ? "Review your answers after you submit."
          : "Get feedback and explanations as you go."}
      </Label>
      <Label bold size={19}>
        Topics
      </Label>
      {topics.map((topic) => {
        const active = selection.includes(topic);
        const Icon = active ? CircleCheck : Circle;
        return (
          <Tap
            key={topic}
            className="rounded-card border border-border bg-white p-4 flex-row items-center gap-3"
            selected={active}
            onPress={() =>
              setSelection(
                active
                  ? selection.filter((t) => t !== topic)
                  : [...selection, topic],
              )
            }
          >
            <Icon size={21} color={active ? c.forest : c.muted} />
            <Label>{topic}</Label>
          </Tap>
        );
      })}
      <Label tone="muted" size={14}>
        Preview uses sample multiple-choice questions.
      </Label>
    </Page>
  );
}
