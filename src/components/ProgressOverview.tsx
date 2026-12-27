import { useMemo, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { needsReview, topicSetup } from "../data/recommendations";
import { StudySuggestion } from "./StudySuggestion";
import { Bar, Label, Tap } from "./ui";
import type { Attempt } from "../data/history";
import { accuracy, progressStats, ranges, Range } from "../data/progress";
import { useToday } from "../data/useToday";

function duration(seconds: number) {
  if (seconds < 60) return seconds + "s";
  const minutes = Math.floor(seconds / 60);
  return minutes < 60
    ? minutes + "m"
    : Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
}

function percent(value: number | null) {
  return value === null ? "—" : value + "%";
}

function Switcher<T extends string>({
  options,
  value,
  select,
}: {
  options: readonly T[];
  value: T;
  select: (value: T) => void;
}) {
  return (
    <View className="bg-sand rounded-2xl p-1 flex-row">
      {options.map((option) => (
        <Tap
          key={option}
          selected={option === value}
          onPress={() => select(option)}
          className={`flex-1 justify-center rounded-xl px-1 ${option === value ? "bg-forest" : ""}`}
        >
          <Label
            bold
            center
            size={14}
            tone={option === value ? "white" : "muted"}
          >
            {option}
          </Label>
        </Tap>
      ))}
    </View>
  );
}

export function ProgressOverview({ items }: { items: Attempt[] }) {
  const [range, setRange] = useState<Range>("7 days");
  const [metric, setMetric] = useState<"Attempts" | "Accuracy">("Attempts");
  const now = useToday();
  const { total, buckets, topics, activeDays, change, width } = useMemo(
    () => progressStats(items, range, now),
    [items, range, now],
  );
  const attempts = metric === "Attempts";
  const max = attempts ? Math.max(1, ...buckets.map((b) => b.attempts)) : 100;
  const stats = [
    [total.attempts, "Attempts"],
    [activeDays, "Active days"],
    [duration(total.elapsed), "Study time"],
  ] as const;
  return (
    <>
      <Switcher options={ranges} value={range} select={setRange} />
      {!total.attempts ? (
        <View className="rounded-card bg-mint p-4 gap-2">
          <Label bold>No attempts in the last {range}</Label>
          <Tap onPress={() => setRange("All time")}>
            <Label tone="forest" bold>
              See all activity
            </Label>
          </Tap>
        </View>
      ) : (
        <>
          <View className="rounded-panel bg-mint p-4 gap-3">
            <View className="gap-1">
              <Label bold tone="forest" size={14}>
                Overall accuracy
              </Label>
              <Label bold size={30}>
                {percent(accuracy(total))}
              </Label>
              <Label size={14}>
                {total.answered
                  ? `${total.correct} correct · ${total.answered - total.correct} incorrect · ${total.blanks} blank`
                  : "No questions answered in this period."}
              </Label>
              {change !== null && (
                <Label size={14} tone="forest" bold>
                  {change === 0
                    ? "Same as"
                    : `${Math.abs(change)} percentage ${Math.abs(change) === 1 ? "point" : "points"} ${change > 0 ? "higher than" : "lower than"}`}{" "}
                  the previous {range}
                </Label>
              )}
            </View>
            <View className="flex-row border-t border-forest/20 pt-3">
              {stats.map(([value, title]) => (
                <View className="flex-1" key={title}>
                  <Label bold size={19} center>
                    {value}
                  </Label>
                  <Label center size={13} tone="muted">
                    {title}
                  </Label>
                </View>
              ))}
            </View>
          </View>
          <StudySuggestion topics={topics} />
          <View className="rounded-card p-4 gap-3 bg-white border border-border">
            <Label bold size={20}>
              Study activity
            </Label>
            <Switcher
              options={["Attempts", "Accuracy"] as const}
              value={metric}
              select={setMetric}
            />
            <View className="flex-row items-end">
              {buckets.map((bucket) => {
                const value = attempts ? bucket.attempts : accuracy(bucket);
                const text = attempts ? String(value) : percent(value);
                return (
                  <View
                    key={bucket.period}
                    accessible
                    accessibilityLabel={`${bucket.period}, ${metric}: ${value === null ? "no answers" : text}`}
                    className="flex-1 items-center gap-1"
                  >
                    <Label center size={12} bold>
                      {text}
                    </Label>
                    <View className="h-24 w-5 rounded-full bg-sand justify-end overflow-hidden">
                      <View
                        className={`w-full rounded-full ${attempts ? "bg-forest" : "bg-violet"}`}
                        style={{ height: `${(100 * (value ?? 0)) / max}%` }}
                      />
                    </View>
                    <Label center size={12} tone="muted">
                      {bucket.label}
                    </Label>
                  </View>
                );
              })}
            </View>
            {width > 1 && (
              <Label size={13} tone="muted">
                Each bar starts on the date shown (M/D) and covers up to {width}{" "}
                days.
              </Label>
            )}
            {!attempts && (
              <Label size={13} tone="muted">
                A dash means no questions were answered.
              </Label>
            )}
          </View>
          <View className="gap-3 rounded-card p-4 bg-white border border-border">
            <Label size={20} bold>
              Accuracy by topic
            </Label>
            {topics.some(needsReview) && (
              <Label size={13} tone="muted">
                Review is suggested below 70% accuracy with at least 3 answers.
              </Label>
            )}
            {topics.map((topic) => (
              <View key={topic.material + ":" + topic.name} className="gap-1.5">
                <View className="flex-row items-center gap-2">
                  <View className="flex-1">
                    <Label bold>{topic.name}</Label>
                  </View>
                  <Label tone="forest" bold>
                    {percent(accuracy(topic))}
                  </Label>
                </View>
                {topic.answered > 0 && (
                  <Bar fraction={topic.correct / topic.answered} />
                )}
                <Label size={13} tone="muted">
                  {topic.answered
                    ? `${topic.correct} of ${topic.answered} answered correctly`
                    : "No answers"}{" "}
                  · {topic.blanks} blank
                </Label>
                {needsReview(topic) && (
                  <Tap
                    className="bg-sand justify-center rounded-xl px-2"
                    onPress={() => router.push(topicSetup(topic, "practice"))}
                  >
                    <Label bold center tone="forest" size={14}>
                      Review {topic.name}
                    </Label>
                  </Tap>
                )}
              </View>
            ))}
          </View>
        </>
      )}
    </>
  );
}
