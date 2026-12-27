import AsyncStorage from "@react-native-async-storage/async-storage";
import { z } from "zod";
import type { Material } from "./materials";

export const ratings = ["Again", "Learning", "Got it"] as const;
export type Rating = (typeof ratings)[number];
const schema = z.record(z.string(), z.enum(ratings));
export type Confidence = z.infer<typeof schema>;
export const filters = ["All cards", "New", "Needs review"] as const;
export type DeckFilter = (typeof filters)[number];

export function deckFor(
  material: Material,
  topics: string[],
  confidence: Confidence,
  filter: DeckFilter,
) {
  return material.questions.flatMap((question, index) => {
    if (!topics.includes(question.topic)) return [];
    const rating = confidence[index];
    if (filter === "New" && rating) return [];
    if (filter === "Needs review" && (!rating || rating === "Got it"))
      return [];
    return [index];
  });
}

// Sample indices are stable within each version of the material bank.
function key(material: number) {
  return "quizme.flashcards.v1." + material;
}
export async function loadConfidence(material: number) {
  const raw = await AsyncStorage.getItem(key(material));
  return schema.parse(JSON.parse(raw ?? "{}"));
}
export async function saveConfidence(material: number, confidence: Confidence) {
  await AsyncStorage.setItem(key(material), JSON.stringify(confidence));
}
