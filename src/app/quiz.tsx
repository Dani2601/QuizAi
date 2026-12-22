import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { CircleCheck, CircleX, X } from "lucide-react-native";
import {
  Page,
  Bar,
  Label,
  c,
  s,
  IconButton,
  Tap,
  Button,
} from "../components/ui";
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
              style={[
                s.card,
                {
                  backgroundColor: right ? c.green : c.coral,
                  padding: 12,
                  gap: 2,
                },
              ]}
              onPress={() => expand(!expanded)}
            >
              <Label bold center color={right ? c.success : c.error}>
                {right ? "That's correct!" : "Not quite"}
              </Label>
              <Label center size={14} color={c.muted}>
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
      <View style={s.row}>
        <View style={s.grow}>
          <Bar fraction={(index + 1) / questions.length} />
        </View>
        <IconButton label="Close quiz" icon={X} onPress={() => router.back()} />
      </View>
      <Label color={c.muted} size={17}>
        Question {index + 1} of {questions.length}
      </Label>
      <Label bold size={23}>
        {question.prompt}
      </Label>
      {question.options.map((option, i) => {
        const chosen = i === answer;
        const correct = reveal && question.correct === i;
        const wrong = reveal && chosen && !correct;
        const borderColor = correct
          ? c.success
          : wrong
            ? c.error
            : chosen
              ? c.teal
              : c.border;
        return (
          <Tap
            key={option}
            selected={chosen}
            onPress={() => {
              if (!reveal) setAnswers([...answers.slice(0, index), i]);
            }}
            style={[
              s.row,
              {
                backgroundColor: correct
                  ? c.green
                  : wrong
                    ? c.coral
                    : chosen
                      ? c.mint
                      : c.white,
                borderWidth: 1,
                borderColor,
                borderRadius: 18,
                padding: 15,
                gap: 6,
              },
            ]}
          >
            <Label bold>{String.fromCharCode(65 + i)}.</Label>
            <View style={s.grow}>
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
