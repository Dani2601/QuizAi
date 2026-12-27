import { useLocalSearchParams } from "expo-router";
import { materials, materialTopics } from "./materials";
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
  const topics = materialTopics(material);
  const selected = topics.filter((_, i) =>
    params.topics?.split(",").includes(String(i)),
  );
  return {
    fromSaved: params.id === "saved",
    plan: params.plan,
    minutes: Number(params.minutes),
    material,
    id,
    topics,
    selected: selected.length ? selected : topics,
    exam: params.id !== "saved" && params.mode === "exam",
  };
}
