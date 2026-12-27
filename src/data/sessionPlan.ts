import { materials } from "./materials";
import { readPlan, type Item } from "./quizPlan";
import { savedQuestions } from "./savedQuestions";

export type Source = number | "saved";
export type SessionItem = Item & { materialId: number; bookmarkId: string };

export function sessionTitle(source: Source) {
  return source === "saved" ? "Saved Questions" : materials[source].title;
}

// Existing single-material plans contain question-format pairs. Saved practice
// retains the material prefix on each pair so retries never depend on live bookmarks.
export function readSession(source: Source, plan: string): SessionItem[] {
  const entries = plan.split(",");
  if (source === "saved") {
    const rows = savedQuestions(entries);
    if (rows.length !== entries.length) return [];
    return rows.map(({ question, id, entry }) => ({
      ...question,
      materialId: Number(id),
      bookmarkId: entry,
    }));
  }
  if (!Number.isInteger(source) || !materials[source]) return [];
  return readPlan(materials[source].questions, plan).map((question, i) => ({
    ...question,
    materialId: source,
    bookmarkId: source + ":" + entries[i],
  }));
}
