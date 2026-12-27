import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Bookmark, Clock, Target } from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { Page, Label, Button, Tap, Bar, c } from "./ui";
import { Question } from "../data/materials";
import { Answer } from "../data/quizPlan";
import { filters, Filter, summarize } from "../data/results";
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

export function Results({
  questions,
  answers,
  exam,
  expired,
  elapsed,
  bookmarks,
  bookmarkIds,
  retry,
}: {
  questions: Question[];
  answers: (Answer | undefined)[];
  exam: boolean;
  expired: boolean;
  elapsed: number;
  bookmarks: ReturnType<typeof useBookmarks>;
  bookmarkIds: string[];
  retry: (indices?: number[]) => void;
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const { counts, rows, mistakes, breakdown, feedback, score, accuracy } =
    summarize(questions, answers);
  const time =
    Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0");
  return (
    <Page
      footer={
        <>
          <Button title="Try Again" onPress={() => retry()} />
          <Tap onPress={() => router.dismissTo("/home")}>
            <Label bold center tone="forest">
              Back to Home
            </Label>
          </Tap>
        </>
      }
    >
      <Label center bold size={24}>
        {exam ? "Exam complete!" : "Quiz complete!"}
      </Label>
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
        .map(({ question: q, index, answer, status }) => {
          const id = bookmarkIds[index];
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
              <Label bold>
                {index + 1}. {q.prompt}
              </Label>
              {status !== "Correct" && (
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
