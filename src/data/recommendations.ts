import { materials, materialTopics } from "./materials";
import type { TopicStats } from "./progress";

export function needsReview(topic: TopicStats) {
  return topic.answered >= 3 && topic.correct / topic.answered < 0.7;
}

function priority(topic: TopicStats) {
  if (needsReview(topic)) return 0;
  if (topic.correct < topic.answered) return 1;
  if (topic.blanks) return 2;
  if (topic.answered < 3) return 3;
  return 4;
}

// Rank a copy so changing the recommendation never reorders the topic chart.
export function recommend(topics: TopicStats[]) {
  const [topic] = [...topics].sort(
    (a, b) =>
      priority(a) - priority(b) ||
      a.correct * b.answered - b.correct * a.answered ||
      b.answered - a.answered ||
      b.blanks - a.blanks ||
      a.material - b.material ||
      a.name.localeCompare(b.name),
  );
  if (!topic) return null;
  const { correct, answered, blanks } = topic;
  const missed = answered - correct;
  if (needsReview(topic))
    return {
      topic,
      title: "Focus your practice",
      reason: `You got ${correct} of ${answered} right. Review the explanations as you practice this topic.`,
      mode: "practice" as const,
    };
  if (missed)
    return {
      topic,
      title: "Review your mistakes",
      reason: `You missed ${missed} of ${answered}. Try another round with instant feedback.`,
      mode: "practice" as const,
    };
  if (blanks)
    return {
      topic,
      title: "Pick up where you left off",
      reason: `You left ${blanks} ${blanks === 1 ? "question" : "questions"} blank. Practice at your own pace.`,
      mode: "practice" as const,
    };
  if (answered < 3)
    return {
      topic,
      title: "Keep practicing",
      reason: `You got ${correct} of ${answered} right. Try a few more questions to check your understanding.`,
      mode: "practice" as const,
    };
  return {
    topic,
    title: "Ready for a challenge?",
    reason: `You got all ${answered} right. Try an exam and check your answers at the end.`,
    mode: "exam" as const,
  };
}

export function topicSetup(topic: TopicStats, mode: "practice" | "exam") {
  const id = topic.material;
  const index = materialTopics(materials[id]).indexOf(topic.name);
  return {
    pathname: "/configure" as const,
    params: { id, topics: String(index), mode },
  };
}
