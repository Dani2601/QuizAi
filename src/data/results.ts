import { Question } from "./materials";
import { Answer, correct } from "./quizPlan";

export const filters = ["All", "Correct", "Incorrect", "Unanswered"] as const;
export type Filter = (typeof filters)[number];

export type Outcome = Exclude<Filter, "All">;

export function grade(
  questions: Question[],
  answers: (Answer | undefined)[],
): Outcome[] {
  return questions.map((question, index) => {
    const answer = answers[index];
    if (answer === undefined) return "Unanswered";
    return correct(question, answer) ? "Correct" : "Incorrect";
  });
}

export function summarize(questions: Question[], outcomes: Outcome[]) {
  const topics = new Map<
    string,
    { name: string; hits: number; total: number }
  >();
  const counts = {
    All: questions.length,
    Correct: 0,
    Incorrect: 0,
    Unanswered: 0,
  };
  const mistakes: number[] = [];
  const rows = questions.map((question, index) => {
    const status = outcomes[index];
    counts[status]++;
    if (status === "Incorrect") mistakes.push(index);
    const name = question.topic;
    const topic = topics.get(name) ?? { name, hits: 0, total: 0 };
    topic.total++;
    if (status === "Correct") topic.hits++;
    topics.set(name, topic);
    return { question, index, status };
  });

  const breakdown = [...topics.values()];
  const weakest = breakdown.reduce((lowest, item) =>
    item.hits / item.total < lowest.hits / lowest.total ? item : lowest,
  );
  const answered = counts.All - counts.Unanswered;
  const feedback =
    counts.Correct === counts.All
      ? "Perfect score! Try a harder set next."
      : !answered
        ? "Try answering one question at a time in Practice."
        : `Review ${weakest.name} next. You got ${weakest.hits} of ${weakest.total} right.`;

  return {
    counts,
    rows,
    mistakes,
    breakdown,
    feedback,
    score: Math.round((100 * counts.Correct) / counts.All),
    accuracy: answered ? Math.round((100 * counts.Correct) / answered) : null,
  };
}
