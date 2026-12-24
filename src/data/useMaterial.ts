import { useLocalSearchParams } from "expo-router";
import { materials } from "./materials";
export function useMaterial() {
  const params = useLocalSearchParams<{
    id?: string;
    mode?: string;
    topics?: string;
    plan?: string;
    minutes?: string;
  }>();
  const id = Number(params.id) || 0;
  const material = materials[id] ?? materials[0];
  const topics = Array.from(new Set(material.questions.map((q) => q.topic)));
  const selected = topics.filter((_, i) =>
    params.topics?.split(",").includes(String(i)),
  );
  return {
    plan: params.plan,
    minutes: Number(params.minutes),
    material,
    id,
    topics,
    selected: selected.length ? selected : topics,
    exam: params.mode === "exam",
  };
}
