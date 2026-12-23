import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleX,
  X,
} from "lucide-react-native";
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
          {answer !== undefined && (
            <Button
              accent
              icon={ArrowRight}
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
      <View className="-ml-2.5">
        <IconButton label="Close quiz" icon={X} onPress={() => router.back()} />
      </View>
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Bar fraction={(index + 1) / questions.length} />
        </View>
        <Label bold tone="forest">
          {Math.round((100 * (index + 1)) / questions.length)}%
        </Label>
      </View>
      <Label tone="muted" size={17}>
        Question {index + 1} of {questions.length}
      </Label>
      <Label bold size={25}>
        {question.prompt}
      </Label>
      <View className="gap-2.5">
        {question.options.map((option, i) => {
          const chosen = i === answer;
          const correct = reveal && question.correct === i;
          const wrong = reveal && chosen && !correct;
          const answerClass = correct
            ? "bg-green border-success"
            : wrong
              ? "bg-coral border-error"
              : chosen
                ? "bg-mint border-forest"
                : "bg-bg border-border";
          return (
            <Tap
              key={option}
              selected={chosen}
              onPress={() => {
                if (!reveal) setAnswers([...answers.slice(0, index), i]);
              }}
              className={`flex-row items-center gap-1.5 border rounded-xl p-[15px] ${answerClass}`}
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
      </View>
      {reveal && (
        <View className="gap-2 mt-2">
          <View
            accessibilityLiveRegion="polite"
            className={`flex-row items-center gap-3 p-3 rounded-2xl ${right ? "bg-green" : "bg-coral"}`}
          >
            {right ? (
              <CircleCheck color={c.success} size={28} />
            ) : (
              <CircleX color={c.error} size={28} />
            )}
            <Label size={21} bold tone={right ? "success" : "error"}>
              {right ? "Correct!" : "Not quite"}
            </Label>
          </View>
          <Tap
            className="bg-sand rounded-xl p-3 gap-2"
            onPress={() => expand(!expanded)}
          >
            <View className="flex-row items-center justify-between">
              <Label bold>
                {expanded ? "Hide explanation" : "View explanation"}
              </Label>
              {expanded ? (
                <ChevronUp size={20} color={c.ink} />
              ) : (
                <ChevronDown size={20} color={c.ink} />
              )}
            </View>
            {expanded && <Label tone="muted">{question.explanation}</Label>}
          </Tap>
        </View>
      )}
    </Page>
  );
}
