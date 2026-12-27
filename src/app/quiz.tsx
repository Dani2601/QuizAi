import { type ComponentRef, useRef, useState, useEffect, useMemo } from "react";
import { ScrollView, TextInput, View, Keyboard, AppState } from "react-native";
import { router } from "expo-router";
import {
  ArrowRight,
  SkipForward,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleX,
} from "lucide-react-native";
import { Page, Bar, Label, c, Tap, Button } from "../components/ui";
import { useMaterial } from "../data/useMaterial";
import { CompletedResults } from "../components/Results";
import { readSession, sessionTitle } from "../data/sessionPlan";
import { Answer, correct as isCorrect } from "../data/quizPlan";
import { PracticeHeader, SkippedQuestions } from "../components/quiz/Practice";
import { Exam } from "../components/quiz/Exam";
import { useBookmarks } from "../components/quiz/Bookmarks";

export default function Quiz() {
  const { id, material, selected, exam, plan, minutes, fromSaved } =
    useMaterial();
  const source = fromSaved ? "saved" : id;
  const [retryPlan, setRetryPlan] = useState<string>();
  const activePlan =
    retryPlan ??
    plan ??
    (fromSaved
      ? ""
      : material.questions
          .flatMap((q, i) => (selected.includes(q.topic) ? [i + "-0"] : []))
          .join(","));
  const questions = useMemo(
    () => readSession(source, activePlan),
    [source, activePlan],
  );
  const entries = activePlan.split(",");
  const [answers, setAnswers] = useState<(Answer | undefined)[]>([]);
  const [drafts, setDrafts] = useState<string[]>([]);
  const [stage, setStage] = useState<"first" | "skipped" | "review">("first");

  const duration =
    Number.isInteger(minutes) && minutes > 0 && minutes <= 180
      ? minutes * 60
      : 0;
  const [started, setStarted] = useState(Date.now);
  const [elapsed, setElapsed] = useState(0);
  const deadline = started + duration * 1000;
  const [seconds, setSeconds] = useState(duration);
  const [index, setIndex] = useState(0);
  const [expanded, expand] = useState(false);
  const question = questions[index];
  const finished = !question;
  const bookmarks = useBookmarks(!exam || finished);
  const { saved, error, toggle } = bookmarks;
  const answer = answers[index];
  const reveal = answer !== undefined && !exam;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    if (!reveal) return;
    const frame = requestAnimationFrame(() =>
      scroll.current?.scrollToEnd({ animated: false }),
    );
    return () => cancelAnimationFrame(frame);
  }, [reveal, expanded]);
  useEffect(() => {
    if (!duration || finished) return;
    function tick() {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {
        Keyboard.dismiss();
        setElapsed(duration);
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
  }, [deadline, duration, finished, questions.length]);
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
      <CompletedResults
        material={source}
        plan={activePlan}
        minutes={duration / 60}
        questions={questions}
        answers={answers}
        exam={exam}
        expired={!!duration && seconds === 0}
        elapsed={elapsed}
        bookmarks={bookmarks}
        retry={(indices) => {
          setRetryPlan(indices?.map((i) => entries[i]).join(","));
          setAnswers([]);
          setSeconds(duration);
          setStarted(Date.now());
          setDrafts([]);
          setStage("first");
          expand(false);
          setIndex(0);
        }}
      />
    );
  const time = duration
    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
    : undefined;
  const remaining = questions.flatMap((_, i) =>
    answers[i] === undefined ? [i] : [],
  );
  const draft = drafts[index] ?? "";
  function open(i: number) {
    Keyboard.dismiss();
    expand(false);
    if (i === questions.length) {
      const now = Date.now();
      const expired = duration > 0 && now >= deadline;
      if (expired) setSeconds(0);
      setElapsed(
        expired ? duration : Math.max(0, Math.floor((now - started) / 1000)),
      );
    }
    setIndex(i);
  }
  function record(value: Answer | undefined, now: number) {
    if (reveal || (duration && now >= deadline)) return;
    setAnswers((previous) => {
      const next = previous.slice();
      next[index] =
        typeof value === "string" && !value.trim() ? undefined : value;
      return next;
    });
    if (!exam) expand(!isCorrect(question, value));
  }
  if (exam)
    return (
      <Exam
        questions={questions}
        index={index}
        answers={answers}
        seconds={duration ? seconds : undefined}
        open={open}
        record={record}
      />
    );
  if (stage === "skipped")
    return (
      <SkippedQuestions
        questions={questions}
        time={time}
        remaining={remaining}
        open={(i) => {
          setStage("review");
          open(i);
        }}
        finish={() => open(questions.length)}
      />
    );
  const bookmark = question.bookmarkId;

  const right = isCorrect(question, answer);
  const typed =
    question.format === "Identification" ||
    question.format === "Fill in the blanks";
  const last = index === questions.length - 1;
  const showList = stage === "review" || last;
  const nextTitle = !remaining.length
    ? "View Results"
    : showList
      ? "Review skipped questions"
      : "Next Question";
  function advance() {
    if (showList && remaining.length) {
      Keyboard.dismiss();
      setStage("skipped");
    } else open(stage === "review" ? questions.length : index + 1);
  }
  return (
    <Page
      key={index}
      scrollRef={scroll}
      footer={
        answer !== undefined ? (
          <Button
            accent
            icon={ArrowRight}
            title={nextTitle}
            onPress={advance}
          />
        ) : (
          <Tap
            className="rounded-button flex-row items-center gap-2 justify-center border border-forest py-3"
            onPress={advance}
          >
            <Label bold tone="forest">
              Skip for now
            </Label>
            <SkipForward size={20} color={c.forest} />
          </Tap>
        )
      }
    >
      <PracticeHeader
        time={time}
        saved={saved?.includes(bookmark)}
        toggle={saved ? () => toggle(bookmark) : undefined}
      />
      {!!error && (
        <Label tone="error" size={14}>
          {error}
        </Label>
      )}
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Bar fraction={(index + 1) / questions.length} />
        </View>
        <Label bold tone="forest">
          {Math.round((100 * (index + 1)) / questions.length)}%
        </Label>
      </View>
      <View className="flex-row items-center justify-between flex-wrap gap-2">
        <Label tone="muted" size={17}>
          Question {index + 1} of {questions.length}
        </Label>
        <View
          className={`rounded-full px-3 py-1 ${question.level === "Easy" ? "bg-green" : question.level === "Medium" ? "bg-yellow" : "bg-coral"}`}
        >
          <Label tone="ink" size={14} bold>
            {question.level}
          </Label>
        </View>
      </View>
      {fromSaved && (
        <Label tone="muted" size={14}>
          {sessionTitle(question.materialId)} · {question.topic}
        </Label>
      )}
      {typed && (
        <Label tone="forest" size={14}>
          {question.format}
        </Label>
      )}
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
                setDrafts((previous) => {
                  const next = previous.slice();
                  next[index] = value;
                  return next;
                });
              }}
            />
            {!reveal && draft.trim().length > 0 && (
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
      {!reveal && !typed && (
        <Label center tone="muted" size={14}>
          Tap an answer for instant feedback.
        </Label>
      )}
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
