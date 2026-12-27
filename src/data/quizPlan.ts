import { Level, Question } from "./materials";

export const formats = [
  "Multiple choice",
  "True or false",
  "Identification",
  "Fill in the blanks",
] as const;
export type Format = (typeof formats)[number];
export const levels = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = Level | "Mixed";
export type Item = Question & { format: Format };
export type Answer = number | string;

export function eligible(
  bank: Question[],
  topics: string[],
  difficulty: Difficulty,
) {
  return bank
    .map((q, i) => i)
    .filter(
      (i) =>
        topics.includes(bank[i].topic) &&
        (difficulty === "Mixed" || bank[i].level === difficulty),
    );
}

// Assign each remaining seat to the largest unmet quota with questions left.
export function allocate(bank: Question[], pool: number[], count: number) {
  const slots = levels.map((level, i) => ({
    level,
    available: pool.filter((id) => bank[id].level === level).length,
    target: count * [3, 5, 2][i],
    total: 0,
  }));
  for (let i = 0; i < count; i++) {
    const next = slots
      .filter((s) => s.total < s.available)
      .sort((a, b) => b.target - 10 * b.total - (a.target - 10 * a.total))[0];
    if (!next) break;
    next.total++;
  }
  return slots;
}

export function shuffle<T>(values: T[]) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
}

export function makePlan(
  bank: Question[],
  pool: number[],
  count: number,
  types: Format[],
  random: boolean,
) {
  if (
    count < 1 ||
    count > pool.length ||
    !Number.isInteger(count) ||
    !types.length ||
    types.length > count
  )
    throw new Error("Invalid quiz settings");
  const remaining = allocate(bank, pool, count);
  const candidates = [...pool];
  if (random) shuffle(candidates);
  const chosen: number[] = [];
  // Prefer underrepresented topics within each difficulty quota.
  const used = new Map<string, number>();
  while (chosen.length < count) {
    const available = candidates.filter(
      (i) =>
        !chosen.includes(i) &&
        remaining.some((s) => s.level === bank[i].level && s.total),
    );
    const uses = (i: number) => used.get(bank[i].topic) ?? 0;
    const first = available.sort((a, b) => uses(a) - uses(b))[0];
    chosen.push(first);
    used.set(bank[first].topic, uses(first) + 1);
    remaining.find((s) => s.level === bank[first].level)!.total--;
  }
  if (random) shuffle(chosen);
  else chosen.sort((a, b) => a - b);
  return chosen
    .map((id, i) => id + "-" + formats.indexOf(types[i % types.length]))
    .join(",");
}

export function readPlan(bank: Question[], plan: string): Item[] {
  const seen = new Set<number>();
  const result: Item[] = [];
  for (const entry of plan.split(",")) {
    if (!/^\d+-[0-3]$/.test(entry)) return [];
    const [id, kind] = entry.split("-").map(Number);
    const q = bank[id];
    if (!q || seen.has(id)) return [];
    seen.add(id);
    const format = formats[kind];
    if (format === "True or false") {
      const truth = id % 2 === 0;
      const word =
        q.options[truth ? q.correct : (q.correct + 1) % q.options.length];
      result.push({
        ...q,
        format,
        prompt: "True or false? " + q.blank.replace("___", word),
        options: ["True", "False"],
        correct: truth ? 0 : 1,
      });
    } else
      result.push({
        ...q,
        format,
        prompt: format === "Fill in the blanks" ? q.blank : q.prompt,
      });
  }
  return result;
}

function normalize(value: string) {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function correct(q: Question, answer?: Answer) {
  return typeof answer === "string"
    ? [q.options[q.correct], ...(q.aliases ?? [])].some(
        (a) => normalize(a) === normalize(answer),
      )
    : answer === q.correct;
}
