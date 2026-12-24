import { useState, useEffect, useMemo } from "react";
import { TextInput, View, Keyboard, AppState } from "react-native";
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
import { Answer, correct as isCorrect, readPlan, Item } from "../data/quizPlan";
export default function Quiz() {
  const { material, selected, exam, plan, minutes } = useMaterial();
  const questions = useMemo<Item[]>(() => {
    if (plan) return readPlan(material.questions, plan);
    return material.questions
      .filter((q) => selected.includes(q.topic))
      .map((q) => ({ ...q, format: "Multiple choice" }));
  }, [material, plan, selected]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [draft, setDraft] = useState("");
  const duration =
    Number.isInteger(minutes) && minutes > 0 && minutes <= 180
      ? minutes * 60
      : 0;
  const [deadline, setDeadline] = useState(() => Date.now() + duration * 1000);
  const [seconds, setSeconds] = useState(duration);
  const [index, setIndex] = useState(0);
  const [expanded, expand] = useState(false);
  const question = questions[index];
  useEffect(() => {
    if (!duration || !question) return;
    function tick() {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {
        Keyboard.dismiss();
        setIndex(questions.length);
      }
    }
    tick();
    const timer = setInterval(tick, 500);
    const listener = AppState.addEventListener("change", tick);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [deadline, duration, question, questions.length]);
  if (!questions.length)
    return (
      <Page>
        <Label>These questions are unavailable.</Label>
        <Button
          title="Back to Home"
          onPress={() => router.dismissTo("/home")}
        />
      </Page>
    );
  if (!question)
    return (
      <Results
        questions={questions}
        answers={answers}
        retry={() => {
          setAnswers([]);
          setSeconds(duration);
          setDeadline(Date.now() + duration * 1000);
          setDraft("");
          expand(false);
          setIndex(0);
        }}
      />
    );
  const answer = answers[index];
  const reveal = answer !== undefined && !exam;
  const right = isCorrect(question, answer);
  const typed =
    question.format === "Identification" ||
    question.format === "Fill in the blanks";
  function record(value: Answer, now: number) {
    if (reveal || (duration && now >= deadline)) return;
    setAnswers([...answers.slice(0, index), value]);
  }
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
                Keyboard.dismiss();
                setDraft("");
                expand(false);
                setIndex(index + 1);
              }}
            />
          )}
        </>
      }
    >
      <View className="-ml-2.5 flex-row justify-between items-center">
        {duration > 0 && (
          <Label bold tone="forest">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </Label>
        )}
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
      <Label tone="forest" size={14}>
        {question.level} · {question.format}
      </Label>
      <Label bold size={25}>
        {question.prompt}
      </Label>
      <View className="gap-2.5">
        {typed ? (
          <View className="gap-3">
            <TextInput
              autoCorrect={false}
              accessibilityLabel="Your answer"
              placeholder="Your answer"
              placeholderTextColor={c.muted}
              className="font-inter text-ink text-[16px] min-h-[52px] px-3 py-0 bg-white rounded-xl border border-border"
              value={draft}
              editable={!reveal}
              onChangeText={(value) => {
                setDraft(value);
                if (exam) {
                  if (value.trim()) record(value.trim(), Date.now());
                  else setAnswers(answers.slice(0, index));
                }
              }}
            />
            {!exam && !reveal && draft.trim().length > 0 && (
              <Button
                title="Check answer"
                onPress={() => {
                  Keyboard.dismiss();
                  record(draft.trim(), Date.now());
                }}
              />
            )}
            {reveal && !right && (
              <Label tone="success">
                Correct · {question.options[question.correct]}
              </Label>
            )}
          </View>
        ) : (
          question.options.map((option, i) => {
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
                  record(i, Date.now());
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
          })
        )}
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
