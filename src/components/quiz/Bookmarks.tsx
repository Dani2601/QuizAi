import { useCallback, useState } from "react";
import { View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Bookmark, ChevronRight } from "lucide-react-native";
import { materials } from "../../data/materials";
import { readPlan } from "../../data/quizPlan";
import { Label, Tap, c } from "../ui";

const key = "quizme.practice.bookmarks.v1";

// Store only material and question/format identifiers, never submitted answers.
export function useBookmarks(enabled = true) {
  const [saved, setSaved] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let current = true;
      AsyncStorage.getItem(key)
        .then((raw) => {
          const list: unknown = JSON.parse(raw ?? "[]");
          if (!Array.isArray(list)) throw new Error();
          if (current) {
            setSaved(list.filter((item) => typeof item === "string"));
            setError("");
          }
        })
        .catch(() => {
          if (current) setError("Bookmarks are unavailable on this device.");
        });
      return () => {
        current = false;
      };
    }, [enabled]),
  );
  async function toggle(id: string) {
    if (!saved || busy) return;
    const next = saved.includes(id)
      ? saved.filter((entry) => entry !== id)
      : [id, ...saved];
    setBusy(true);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      setSaved(next);
      setError("");
    } catch {
      setError("Couldn’t update bookmarks. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return { saved, toggle, error };
}

export function BookmarkedQuestions({ search }: { search: string }) {
  const { saved, error } = useBookmarks();
  if (error) return <Label tone="error">{error}</Label>;
  if (!saved?.length) return null;
  const rows = saved
    .map((entry) => {
      const [id, plan] = entry.split(":");
      const material = materials[Number(id)];
      if (!material || !plan || !/^\d+-[0-3]$/.test(plan)) return null;
      const [question] = readPlan(material.questions, plan);
      if (
        !question ||
        ![question.topic, question.prompt, material.title]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
        return null;
      return (
        <Tap
          key={entry}
          className="flex-row items-center gap-3 p-3 rounded-2xl border border-border"
          onPress={() =>
            router.push({
              pathname: "/quiz",
              params: { id, plan, mode: "practice" },
            })
          }
        >
          <Bookmark color={c.forest} fill={c.forest} size={21} />
          <View className="flex-1 gap-1">
            <Label bold size={14}>
              {question.prompt}
            </Label>
            <Label size={13} tone="muted">
              {question.topic} · {question.format}
            </Label>
          </View>
          <ChevronRight size={18} color={c.muted} />
        </Tap>
      );
    })
    .filter(Boolean);
  if (!rows.length) return null;
  return (
    <View className="gap-2">
      <Label bold size={19}>
        Bookmarked questions
      </Label>
      {rows}
    </View>
  );
}
