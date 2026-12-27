import type { Attempt } from "./history";
import { materials } from "./materials";
import { readPlan } from "./quizPlan";
import type { Outcome } from "./results";

export const ranges = ["7 days", "30 days", "All time"] as const;
export type Range = (typeof ranges)[number];

// Map local dates to consecutive integers, even across daylight saving changes.
const dayMs = 86400000;
function localDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs;
}

function tally() {
  return { correct: 0, answered: 0, blanks: 0 };
}
type Tally = ReturnType<typeof tally>;
export type TopicStats = Tally & { material: number; name: string };

function count(totals: Tally, outcome: Outcome) {
  if (outcome === "Unanswered") totals.blanks++;
  else {
    totals.answered++;
    if (outcome === "Correct") totals.correct++;
  }
}

export function accuracy({ correct, answered }: Tally) {
  return answered ? Math.round((100 * correct) / answered) : null;
}

export function progressStats(items: Attempt[], range: Range, now: Date) {
  const today = localDay(now);
  const dated = items.map((item) => ({
    item,
    day: localDay(new Date(item.completed)),
  }));
  const earliest = dated.reduce((min, row) => Math.min(min, row.day), today);
  const days =
    range === "7 days"
      ? 7
      : range === "30 days"
        ? 30
        : Math.max(7, today - earliest + 1);
  const start = today - days + 1;
  const width = Math.ceil(days / 7);
  const buckets = Array.from({ length: Math.ceil(days / width) }, (_, i) => {
    const first = start + i * width;
    const last = Math.min(today, first + width - 1);
    const date = new Date(first * dayMs);
    const full = (day: number) =>
      new Date(day * dayMs).toLocaleDateString(undefined, { timeZone: "UTC" });
    return {
      label:
        width === 1
          ? date.toLocaleDateString("en-US", {
              weekday: "short",
              timeZone: "UTC",
            })
          : `${date.getUTCMonth() + 1}/${date.getUTCDate()}`,
      period: first === last ? full(first) : full(first) + " – " + full(last),
      attempts: 0,
      ...tally(),
    };
  });
  const total = { attempts: 0, elapsed: 0, ...tally() };
  const previous = tally();
  const active = new Set<number>();
  const topics = new Map<string, TopicStats>();
  for (const { item, day } of dated) {
    if (day > today || day < start - days) continue;
    if (day < start) {
      for (const outcome of item.outcomes) count(previous, outcome);
      continue;
    }
    const bucket = buckets[Math.floor((day - start) / width)];
    bucket.attempts++;
    total.attempts++;
    total.elapsed += item.elapsed;
    const questions = readPlan(materials[item.material].questions, item.plan);
    item.outcomes.forEach((outcome, index) => {
      if (outcome !== "Unanswered") active.add(day);
      count(total, outcome);
      count(bucket, outcome);
      const name = questions[index].topic;
      const key = item.material + ":" + name;
      const topic = topics.get(key) ?? {
        ...tally(),
        name,
        material: item.material,
      };
      count(topic, outcome);
      topics.set(key, topic);
    });
  }
  const current = accuracy(total);
  const prior = accuracy(previous);
  return {
    total,
    activeDays: active.size,
    buckets,
    topics: [...topics.values()],
    width,
    change:
      current === null || prior === null || range === "All time"
        ? null
        : current - prior,
  };
}
