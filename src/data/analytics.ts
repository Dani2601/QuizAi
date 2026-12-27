import type { Attempt } from "./history";

// Use local calendar dates so a daylight saving change doesn't split a streak.
function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth(), date.getDate()].join("-");
}

export function homeStats(attempts: readonly Attempt[], now = new Date()) {
  const days = new Set<string>();
  let answered = 0;
  let correct = 0;
  for (const attempt of attempts) {
    const before = answered;
    for (const outcome of attempt.outcomes) {
      if (outcome === "Unanswered") continue;
      answered++;
      if (outcome === "Correct") correct++;
    }
    if (answered > before) days.add(dayKey(new Date(attempt.completed)));
  }

  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    attempts: attempts.length,
    accuracy: answered ? Math.round((100 * correct) / answered) : null,
    streak,
  };
}
