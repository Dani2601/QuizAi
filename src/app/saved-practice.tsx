import { useMemo, useState } from "react";
import { Switch, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SavedChoice } from "../components/SavedChoice";
import { Shuffle } from "lucide-react-native";
import { Back, Button, Label, Page, Tap, c } from "../components/ui";
import { practicePlan, savedQuestions } from "../data/savedQuestions";

export default function SavedPractice() {
  const { entries } = useLocalSearchParams<{ entries?: string }>();
  const pool = useMemo(
    () => savedQuestions(entries?.split(",") ?? []),
    [entries],
  );
  const [excluded, setExcluded] = useState<string[]>([]);
  const [random, setRandom] = useState(false);
  const [custom, setCustom] = useState<string>();
  const selected = pool.filter((row) => !excluded.includes(row.entry));
  const count = custom ?? String(selected.length);
  const valid =
    /^\d+$/.test(count) &&
    Number(count) > 0 &&
    Number(count) <= selected.length;
  const all = selected.length === pool.length;
  function select(next: string[]) {
    setExcluded(next);
    setCustom(undefined);
  }
  function start() {
    const plan = practicePlan(
      selected.map((row) => row.entry),
      Number(count),
      random,
    );
    if (plan)
      router.replace({
        pathname: "/quiz",
        params: { id: "saved", mode: "practice", plan },
      });
  }
  return (
    <Page
      footer={
        valid ? (
          <Button title={`Start practice (${Number(count)})`} onPress={start} />
        ) : (
          <Label center tone="error">
            {!pool.length
              ? "No saved questions are available."
              : !selected.length
                ? "Select at least one question."
                : `Enter a number from 1 to ${selected.length}.`}
          </Label>
        )
      }
    >
      <Back />
      <Label size={26} bold>
        Practice saved questions
      </Label>
      {!!pool.length && (
        <>
          <View className="rounded-panel p-4 gap-3 bg-mint">
            <View className="flex-row items-center gap-3">
              <View className="flex-1 gap-1">
                <Label bold>Question count</Label>
                <Label tone="muted" size={14}>
                  {selected.length} selected
                </Label>
              </View>
              <TextInput
                accessibilityLabel="Question count"
                keyboardType="number-pad"
                selectTextOnFocus
                className="bg-white font-inter-bold text-ink text-base text-center rounded-xl w-20 min-h-12 py-0"
                value={count}
                onChangeText={setCustom}
                editable={!!selected.length}
              />
            </View>
            <View className="flex-row items-center gap-2">
              <Shuffle color={c.forest} size={18} />
              <View className="flex-1">
                <Label bold>Shuffle</Label>
              </View>
              <Switch
                accessibilityLabel="Shuffle"
                value={random}
                onValueChange={setRandom}
                trackColor={{ true: c.forest }}
              />
            </View>
            <Label size={14} tone="muted">
              {random
                ? "Questions are picked in random order."
                : "Questions follow the order below."}{" "}
              Each keeps its saved format.
            </Label>
          </View>
          <View className="flex-row items-center justify-between gap-2">
            <Label size={19} bold>
              Questions
            </Label>
            <Tap
              onPress={() => select(all ? pool.map((row) => row.entry) : [])}
            >
              <Label tone="forest" bold>
                {all ? "Clear all" : "Select all"}
              </Label>
            </Tap>
          </View>
          {pool.map((item) => {
            const { entry } = item;
            const included = !excluded.includes(entry);
            return (
              <SavedChoice
                key={entry}
                item={item}
                included={included}
                onPress={() =>
                  select(
                    included
                      ? [...excluded, entry]
                      : excluded.filter((id) => id !== entry),
                  )
                }
              />
            );
          })}
        </>
      )}
    </Page>
  );
}
