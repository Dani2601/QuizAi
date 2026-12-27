import { materials } from "./materials";
import { readPlan, shuffle } from "./quizPlan";

export function savedQuestions(entries: string[]) {
  return [...new Set(entries)].flatMap((entry) => {
    if (!/^(0|[1-9]\d*):(0|[1-9]\d*)-[0-3]$/.test(entry)) return [];
    const [id, plan] = entry.split(":");
    const material = materials[Number(id)];
    if (!material) return [];
    const [question] = readPlan(material.questions, plan);
    if (!question) return [];
    return [{ entry, id, plan, title: material.title, question }];
  });
}

export type SavedQuestion = ReturnType<typeof savedQuestions>[number];
export const defaultFilters = { material: "", difficulty: "", format: "" };

export function matchingQuestions(
  questions: SavedQuestion[],
  search: string,
  filters: typeof defaultFilters,
  oldest: boolean,
) {
  const query = search.trim().toLowerCase();
  const matches = questions.filter(
    ({ id, title, question }) =>
      (!filters.material || filters.material === id) &&
      (!filters.difficulty || filters.difficulty === question.level) &&
      (!filters.format || filters.format === question.format) &&
      [title, question.topic, question.prompt].some((value) =>
        value.toLowerCase().includes(query),
      ),
  );
  return oldest ? matches.reverse() : matches;
}

export function practicePlan(
  entries: string[],
  count: number,
  random: boolean,
) {
  if (!Number.isInteger(count) || count < 1 || count > entries.length)
    return "";
  const pool = entries.slice();
  if (random) shuffle(pool);
  return pool.slice(0, count).join(",");
}
