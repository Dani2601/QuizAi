import { View } from "react-native";
import { router } from "expo-router";
import { Page, Label, c, s, Button, Tap } from "./ui";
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
          <Tap onPress={() => router.dismissTo("/")}>
            <Label bold center color={c.teal}>
              Back to Home
            </Label>
          </Tap>
        </>
      }
    >
      <View style={[s.block, { backgroundColor: c.mint }]}>
        <Label center bold size={24}>
          Quiz complete!
        </Label>
        <Label center size={40} bold color={c.teal}>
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
        <View key={q.prompt} style={s.card}>
          <Label bold>
            {i + 1}. {q.prompt}
          </Label>
          {answers[i] !== q.correct && (
            <Label color={c.error}>Your answer · {q.options[answers[i]]}</Label>
          )}
          <Label color={c.success}>Correct · {q.options[q.correct]}</Label>
          <Label color={c.muted}>{q.explanation}</Label>
        </View>
      ))}
    </Page>
  );
}
