import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { CircleCheck, CircleX, X } from "lucide-react-native";
import { Page, Bar, Label, c, IconButton, Tap, Button } from "../components/ui";
import { useMaterial } from "../data/useMaterial";
import { Results } from "../components/Results";
export default function Quiz() {
  const { material, selected, exam } = useMaterial();
  const questions = material.questions.filter((q) =>
    selected.includes(q.topic),
  );
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [expanded, expand] = useState(false);
  const question = questions[index];
  if (!question)
    return (
      <Results
        questions={questions}
        answers={answers}
        retry={() => {
          setAnswers([]);
          setIndex(0);
        }}
      />
    );
  const answer = answers[index];
  const reveal = answer !== undefined && !exam;
  const right = answer === question.correct;
  const last = index === questions.length - 1;
  return (
    <Page
      key={index}
      footer={
        <>
          {reveal && (
            <Tap
              className={`rounded-card p-3 gap-0.5 ${right ? "bg-green" : "bg-coral"}`}
              onPress={() => expand(!expanded)}
            >
              <Label bold center tone={right ? "success" : "error"}>
                {right ? "That's correct!" : "Not quite"}
              </Label>
              <Label center size={14} tone="muted">
                {expanded ? question.explanation : "View explanation"}
              </Label>
            </Tap>
          )}
          {answer !== undefined && (
            <Button
              accent
              title={
                last ? (exam ? "Submit Exam" : "View Results") : "Next Question"
              }
              onPress={() => {
                expand(false);
                setIndex(index + 1);
              }}
            />
          )}
        </>
      }
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Bar fraction={(index + 1) / questions.length} />
        </View>
        <IconButton label="Close quiz" icon={X} onPress={() => router.back()} />
      </View>
      <Label tone="muted" size={17}>
        Question {index + 1} of {questions.length}
      </Label>
      <Label bold size={23}>
        {question.prompt}
      </Label>
      {question.options.map((option, i) => {
        const chosen = i === answer;
        const correct = reveal && question.correct === i;
        const wrong = reveal && chosen && !correct;
        const answerClass = correct
          ? "bg-green border-success"
          : wrong
            ? "bg-coral border-error"
            : chosen
              ? "bg-mint border-teal"
              : "bg-white border-border";
        return (
          <Tap
            key={option}
            selected={chosen}
            onPress={() => {
              if (!reveal) setAnswers([...answers.slice(0, index), i]);
            }}
            className={`flex-row items-center gap-1.5 border rounded-[18px] p-[15px] ${answerClass}`}
          >
            <Label bold>{String.fromCharCode(65 + i)}.</Label>
            <View className="flex-1">
              <Label size={17}>{option}</Label>
            </View>
            {correct ? (
              <CircleCheck color={c.success} size={18} />
            ) : wrong ? (
              <CircleX color={c.error} size={18} />
            ) : null}
          </Tap>
        );
      })}
    </Page>
  );
}
