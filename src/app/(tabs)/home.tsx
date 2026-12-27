import { AppHeader } from "../../components/AppHeader";
import { useCallback, useState } from "react";
import { AppState, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Flame, Layers, Plus, Target } from "lucide-react-native";
import { Page, Label, Tap, c } from "../../components/ui";
import { Materials } from "../../components/Materials";
import { StudyArt } from "../../components/StudyArt";

import { homeStats } from "../../data/analytics";
import { useHistory } from "../../data/useHistory";

function DashboardStats() {
  const { items, error, reload } = useHistory();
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
  if (error)
    return (
      <View className="rounded-card bg-sand p-3">
        <Label center tone="error">
          {error}
        </Label>
        <Tap onPress={reload}>
          <Label center bold tone="forest">
            Retry loading stats
          </Label>
        </Tap>
      </View>
    );
  if (!items)
    return (
      <View className="min-h-24 justify-center">
        <Label center tone="muted">
          Loading study stats…
        </Label>
      </View>
    );
  const { attempts, accuracy, streak } = homeStats(items, now);
  const stats = [
    [attempts, "Attempts", Layers, "bg-mint", c.forest],
    [
      accuracy === null ? "—" : accuracy + "%",
      "Accuracy",
      Target,
      "bg-yellow",
      c.amber,
    ],
    [streak, "Day streak", Flame, "bg-coral", c.orange],
  ] as const;
  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        {stats.map(([value, title, Icon, background, color]) => (
          <View
            key={title}
            className={`flex-1 items-center rounded-card py-3 ${background}`}
          >
            <Icon size={23} color={color} />
            <Label bold size={22} center>
              {value}
            </Label>
            <Label center size={13}>
              {title}
            </Label>
          </View>
        ))}
      </View>
      {accuracy === null && (
        <Label center tone="muted" size={14}>
          Finish a quiz with an answer to see your accuracy and start a streak.
        </Label>
      )}
    </View>
  );
}

export default function Home() {
  return (
    <Page tab>
      <AppHeader />
      <View className="gap-1">
        <Label size={30} bold>
          Hi, Daniel!
        </Label>
        <Label tone="muted" size={17}>
          Turn your notes into knowledge.
        </Label>
      </View>
      <View className="items-center">
        <View className="w-full rounded-panel overflow-hidden bg-mint pb-6">
          <StudyArt />
        </View>
        <Tap
          className="-mt-6 w-3/4 flex-row items-center justify-center gap-2 rounded-full bg-forest py-3"
          onPress={() => router.navigate("/create")}
        >
          <Plus color={c.white} size={22} />
          <Label bold tone="white" size={17}>
            Create Quiz
          </Label>
        </Tap>
      </View>
      <DashboardStats />
      <View className="gap-1">
        <View className="flex-row items-center justify-between">
          <Label size={20} bold>
            Recent materials
          </Label>
          <Tap onPress={() => router.navigate("/library")}>
            <Label tone="forest" bold size={14}>
              See all
            </Label>
          </Tap>
        </View>
        <Materials />
      </View>
      <Label center tone="muted" size={12}>
        Sample materials · Stats from this device
      </Label>
    </Page>
  );
}
