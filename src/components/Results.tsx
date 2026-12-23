import { View } from "react-native";
import { router } from "expo-router";
import { Page, Label, Button, Tap } from "./ui";
import { Question } from "../data/materials";
export function Results({
  questions,
  answers,
  retry,
}: {
  questions: Question[];
  answers: number[];
  retry: () => void;
}) {
  const score = questions.filter((q, i) => q.correct === answers[i]).length;
  return (
    <Page
      footer={
        <>
          <Button title="Try Again" onPress={retry} />
          <Tap onPress={() => router.dismissTo("/home")}>
            <Label bold center tone="forest">
              Back to Home
            </Label>
          </Tap>
        </>
      }
    >
      <View className="rounded-panel p-4 gap-4 bg-mint">
        <Label center bold size={24}>
          Quiz complete!
        </Label>
        <Label center size={40} bold tone="forest">
          {Math.round((score / questions.length) * 100)}%
        </Label>
        <Label center>
          {score} of {questions.length} correct
        </Label>
      </View>
      <Label bold size={21}>
        Answer review
      </Label>
      {questions.map((q, i) => (
        <View
          key={q.prompt}
          className="rounded-card border border-border bg-white p-4 gap-2"
        >
          <Label bold>
            {i + 1}. {q.prompt}
          </Label>
          {answers[i] !== q.correct && (
            <Label tone="error">Your answer · {q.options[answers[i]]}</Label>
          )}
          <Label tone="success">Correct · {q.options[q.correct]}</Label>
          <Label tone="muted">{q.explanation}</Label>
        </View>
      ))}
    </Page>
  );
}
