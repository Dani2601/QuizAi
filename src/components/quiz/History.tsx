import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import {
  Attempt,
  clearHistory,
  describeAttempt,
  loadHistory,
} from "../../data/history";
import { materials } from "../../data/materials";
import { c, Label, Tap } from "../ui";

export function useHistory() {
  const [items, setItems] = useState<Attempt[]>();
  const [error, setError] = useState("");
  const request = useRef(0);
  const reload = useCallback(async () => {
    const current = ++request.current;
    setError("");
    setItems(undefined);
    try {
      const list = await loadHistory();
      if (current === request.current) setItems(list);
    } catch {
      if (current === request.current)
        setError("Couldn’t load history on this device.");
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void reload();
      return () => {
        request.current++;
      };
    }, [reload]),
  );
  return { items, error, reload };
}

export function History() {
  const { items, error, reload } = useHistory();
  const [limit, setLimit] = useState(5);
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);
  async function clear() {
    try {
      await clearHistory();
      setFailed(false);
      setConfirm(false);
      setLimit(5);
      reload();
    } catch {
      setFailed(true);
    }
  }
  return (
    <View className="gap-3">
      <Label size={20} bold>
        Quiz history
      </Label>
      {error ? (
        <>
          <Label tone="error">{error}</Label>
          <Tap onPress={reload}>
            <Label tone="forest" bold>
              Reload history
            </Label>
          </Tap>
        </>
      ) : !items ? (
        <Label tone="muted">Loading history…</Label>
      ) : !items.length ? (
        <View className="rounded-card bg-sage p-4 gap-2">
          <Label bold>No attempts yet</Label>
          <Label tone="muted">
            Finish a practice quiz or exam to see your results here.
          </Label>
        </View>
      ) : (
        <>
          <Label size={14} tone="muted">
            Saved on this device · {items.length}{" "}
            {items.length === 1 ? "attempt" : "attempts"}
          </Label>
          {items.slice(0, limit).map((item) => {
            const hits = item.outcomes.filter(
              (status) => status === "Correct",
            ).length;
            const total = item.outcomes.length;
            return (
              <Tap
                key={item.id}
                onPress={() =>
                  router.push({
                    pathname: "/attempt",
                    params: { attemptId: item.id },
                  })
                }
                className="rounded-card border border-border bg-white p-4 gap-2"
              >
                <Label bold>{materials[item.material].title}</Label>
                <Label size={13} tone="muted">
                  {describeAttempt(item)}
                </Label>
                <View className="flex-row items-center gap-2 flex-wrap">
                  <View className="rounded-full px-3 py-1 bg-mint">
                    <Label bold tone="forest">
                      {Math.round((hits * 100) / total)}%
                    </Label>
                  </View>
                  <View className="flex-1">
                    <Label size={14}>
                      {hits} of {total} correct
                    </Label>
                  </View>
                  <ChevronRight color={c.forest} size={20} />
                </View>
              </Tap>
            );
          })}
          {items.length > limit && (
            <Tap onPress={() => setLimit(limit + 5)}>
              <Label center bold tone="forest">
                Show more attempts
              </Label>
            </Tap>
          )}
        </>
      )}
      {(error || !!items?.length) &&
        (confirm ? (
          <View className="bg-coral rounded-card p-4 gap-2">
            <Label bold>Delete all attempts on this device?</Label>
            <Label size={14}>
              This cannot be undone. Your bookmarks will stay saved.
            </Label>
            {failed && (
              <Label tone="error">Couldn’t clear history. Try again.</Label>
            )}
            <Tap onPress={clear}>
              <Label center bold tone="error">
                Delete all attempts
              </Label>
            </Tap>
            <Tap
              onPress={() => {
                setConfirm(false);
                setFailed(false);
              }}
            >
              <Label center bold>
                Cancel
              </Label>
            </Tap>
          </View>
        ) : (
          <Tap onPress={() => setConfirm(true)}>
            <Label center tone="error">
              Clear history
            </Label>
          </Tap>
        ))}
    </View>
  );
}
