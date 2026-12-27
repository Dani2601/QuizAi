import { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Bookmark, Clock, Target } from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { Page, Label, Button, Tap, Bar, c } from "./ui";
import { sessionTitle, type SessionItem } from "../data/sessionPlan";
import { Answer } from "../data/quizPlan";
import { filters, Filter, grade, summarize } from "../data/results";
import { Attempt, describeAttempt, saveAttempt } from "../data/history";
import type { useBookmarks } from "./quiz/Bookmarks";

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 51;
  return (
    <View className="items-center justify-center min-h-[116px] min-w-[116px]">
      <View className="absolute">
        <Svg width={116} height={116}>
          <Circle
            cx={58}
            cy={58}
            r={51}
            fill="none"
            stroke={c.white}
            strokeWidth={10}
          />
          {score > 0 && (
            <Circle
              cx={58}
              cy={58}
              r={51}
              fill="none"
              stroke={c.forest}
              strokeWidth={10}
              strokeLinecap="round"
              transform="rotate(-90 58 58)"
              strokeDasharray={[circumference, circumference]}
              strokeDashoffset={circumference * (1 - score / 100)}
            />
          )}
        </Svg>
      </View>
      <Label bold size={26} tone="forest">
        {score}%
      </Label>
    </View>
  );
}

type Controls = {
  questions: SessionItem[];
  bookmarks: ReturnType<typeof useBookmarks>;
  retry: (indices?: number[]) => void;
};

type Completion = Controls &
  Omit<Attempt, "id" | "completed" | "outcomes"> & {
    answers: (Answer | undefined)[];
  };

// Only mount for a newly finished session. Opening history never writes an attempt.
export function CompletedResults({
  questions,
  answers,
  bookmarks,
  retry,
  ...details
}: Completion) {
  const [attempt] = useState<Attempt>(() => ({
    ...details,
    id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
    completed: Date.now(),
    outcomes: grade(questions, answers),
  }));
  const [failed, setFailed] = useState(false);
  const [revision, retrySave] = useState(0);
  useEffect(() => {
    saveAttempt(attempt).catch(() => setFailed(true));
  }, [attempt, revision]);
  return (
    <Results
      questions={questions}
      answers={answers}
      attempt={attempt}
      bookmarks={bookmarks}
      retry={retry}
      retrySave={
        failed
          ? () => {
              setFailed(false);
              retrySave((n) => n + 1);
            }
          : undefined
      }
    />
  );
}

export function Results({
  questions,
  answers,
  attempt,
  bookmarks,
  retry,
  retrySave,
}: Controls & {
  attempt: Attempt;
  answers?: (Answer | undefined)[];
  retrySave?: () => void;
}) {
  const { exam, expired, elapsed, outcomes, material } = attempt;
  const archived = !answers;
  const [filter, setFilter] = useState<Filter>("All");
  const { counts, rows, mistakes, breakdown, feedback, score, accuracy } =
    summarize(questions, outcomes);
  const time =
    Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0");
  return (
    <Page
      footer={
        <>
          <Button title="Try Again" onPress={() => retry()} />
          <Tap
            onPress={() => router.dismissTo(archived ? "/progress" : "/home")}
          >
            <Label bold center tone="forest">
              {archived ? "Back to Progress" : "Back to Home"}
            </Label>
          </Tap>
        </>
      }
    >
      <Label center bold size={24}>
        {archived
          ? sessionTitle(material)
          : exam
            ? "Exam complete!"
            : "Quiz complete!"}
      </Label>
      {archived && (
        <Label center tone="muted" size={14}>
          {describeAttempt(attempt)}
        </Label>
      )}
      {retrySave && (
        <View className="rounded-card bg-coral p-3">
          <Label tone="error">Couldn’t save this attempt on this device.</Label>
          <Tap onPress={retrySave}>
            <Label bold center>
              Retry saving
            </Label>
          </Tap>
        </View>
      )}
      {expired && (
        <Label center>
          Time’s up. Your answers were submitted automatically.
        </Label>
      )}
      <View className="rounded-panel bg-mint p-4 gap-3">
        <View className="flex-row flex-wrap items-center justify-center gap-4">
          <ScoreRing score={score} />
          <View className="gap-2 flex-1 min-w-[122px]">
            <Label bold size={17}>
              {counts.Correct} of {counts.All} correct
            </Label>
            <View className="flex-row items-center gap-1.5">
              <Clock size={16} color={c.forest} />
              <Label size={14}>Time · {time}</Label>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Target size={16} color={c.forest} />
              <Label size={14}>
                Accuracy · {accuracy === null ? "—" : accuracy + "%"}
              </Label>
            </View>
          </View>
        </View>
        {counts.Unanswered > 0 && (
          <Label size={13} tone="muted">
            Score includes all questions. Accuracy counts only answered
            questions.
          </Label>
        )}
        <View className="bg-white rounded-2xl px-3 py-2">
          <Label size={14} tone="forest" bold>
            {feedback}
          </Label>
        </View>
      </View>
      <View className="rounded-card bg-white border border-border p-4 gap-3">
        <Label bold size={19}>
          Performance by topic
        </Label>
        {breakdown.map(({ name, hits, total }) => (
          <View key={name} className="gap-1.5">
            <View className="flex-row justify-between flex-wrap gap-1">
              <Label size={14}>{name}</Label>
              <Label size={14} tone="forest" bold>
                {hits} / {total}
              </Label>
            </View>
            <Bar fraction={hits / total} />
          </View>
        ))}
      </View>
      {!!mistakes.length && (
        <Tap
          className="rounded-button border border-forest justify-center py-3"
          onPress={() => retry(mistakes)}
        >
          <Label bold center tone="forest">
            Retry incorrect ({mistakes.length})
          </Label>
        </Tap>
      )}
      {!archived && !retrySave && (
        <Tap onPress={() => router.dismissTo("/progress")}>
          <Label bold center tone="forest">
            View quiz history
          </Label>
        </Tap>
      )}
      <Label bold size={21}>
        Answer review
      </Label>
      <View className="flex-row flex-wrap gap-2">
        {filters.map((name) => (
          <Tap
            key={name}
            selected={filter === name}
            onPress={() => setFilter(name)}
            className={`flex-grow basis-[46%] justify-center rounded-2xl px-1 ${filter === name ? "bg-forest" : "bg-sand"}`}
          >
            <Label
              center
              bold
              size={14}
              tone={filter === name ? "white" : "ink"}
            >
              {name} ({counts[name]})
            </Label>
          </Tap>
        ))}
      </View>
      {!!bookmarks.error && <Label tone="error">{bookmarks.error}</Label>}
      {!counts[filter] && (
        <Label center tone="muted">
          No {filter.toLowerCase()} answers.
        </Label>
      )}
      {rows
        .filter(({ status }) => filter === "All" || filter === status)
        .map(({ question: q, index, status }) => {
          const answer = answers?.[index];
          const id = questions[index].bookmarkId;
          const saved = bookmarks.saved?.includes(id);
          return (
            <View
              key={id}
              className="rounded-card border border-border bg-white p-4 gap-2"
            >
              <View className="flex-row items-center justify-between">
                <View
                  className={`rounded-full px-3 py-1 ${status === "Correct" ? "bg-green" : status === "Incorrect" ? "bg-coral" : "bg-yellow"}`}
                >
                  <Label size={13} bold>
                    {status}
                  </Label>
                </View>
                {bookmarks.saved && (
                  <Tap
                    label={`${saved ? "Remove bookmark for" : "Bookmark"} question ${index + 1}`}
                    onPress={() => bookmarks.toggle(id)}
                    className="w-11 justify-center items-center"
                  >
                    <Bookmark
                      color={c.forest}
                      fill={saved ? c.forest : "none"}
                      size={21}
                    />
                  </Tap>
                )}
              </View>
              {material === "saved" && (
                <Label size={13} tone="muted">
                  {sessionTitle(questions[index].materialId)} ·{" "}
                  {questions[index].format}
                </Label>
              )}
              <Label bold>
                {index + 1}. {q.prompt}
              </Label>
              {!archived && status !== "Correct" && (
                <Label tone={status === "Incorrect" ? "error" : "muted"}>
                  Your answer ·{" "}
                  {typeof answer === "number"
                    ? q.options[answer]
                    : (answer ?? "Unanswered")}
                </Label>
              )}
              <Label tone="success">Correct · {q.options[q.correct]}</Label>
              <Label tone="muted" size={14}>
                {q.explanation}
              </Label>
            </View>
          );
        })}
    </Page>
  );
}
