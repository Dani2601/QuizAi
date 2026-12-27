import { useCallback, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";

export function useToday() {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout>;
      function refreshDay() {
        clearTimeout(timer);
        const today = new Date();
        setNow(today);
        const midnight = new Date(today);
        midnight.setHours(24, 0, 0, 0);
        timer = setTimeout(refreshDay, midnight.getTime() - today.getTime());
      }
      refreshDay();
      const listener = AppState.addEventListener("change", (state) => {
        if (state === "active") refreshDay();
      });
      return () => {
        clearTimeout(timer);
        listener.remove();
      };
    }, []),
  );
  return now;
}
