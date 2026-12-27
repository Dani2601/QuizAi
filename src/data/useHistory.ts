import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Attempt, loadHistory } from "./history";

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
