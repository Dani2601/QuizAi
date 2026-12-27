import { useMemo, useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  ArrowDownUp,
  Bookmark,
  ChevronRight,
  FolderOpen,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react-native";
import { materials } from "../data/materials";
import { formats, levels } from "../data/quizPlan";
import {
  defaultFilters,
  matchingQuestions,
  savedQuestions,
  type SavedQuestion,
} from "../data/savedQuestions";
import { useBookmarks } from "./quiz/Bookmarks";
import { Button, Label, Tap, c } from "./ui";

const groups = [
  {
    key: "material",
    title: "Material",
    options: materials.map((m) => m.title),
  },
  { key: "difficulty", title: "Difficulty", options: levels },
  { key: "format", title: "Question type", options: formats },
] as const;

function Filters({
  filters,
  update,
  close,
}: {
  filters: typeof defaultFilters;
  update: (filters: typeof defaultFilters) => void;
  close: () => void;
}) {
  return (
    <View className="gap-4 rounded-card border border-border bg-white p-4">
      {groups.map(({ key, title, options }) => (
        <View key={key} className="gap-2">
          <Label bold>{title}</Label>
          <View className="flex-row flex-wrap gap-2">
            {options.map((option, index) => {
              const value = key === "material" ? String(index) : option;
              const selected = filters[key] === value;
              return (
                <Tap
                  key={option}
                  selected={selected}
                  label={`Filter by ${option}`}
                  onPress={() =>
                    update({ ...filters, [key]: selected ? "" : value })
                  }
                  className={`rounded-xl justify-center px-3 py-2 ${selected ? "bg-forest" : "bg-sand"}`}
                >
                  <Label center size={14} tone={selected ? "white" : "ink"}>
                    {option}
                  </Label>
                </Tap>
              );
            })}
          </View>
        </View>
      ))}
      <View className="flex-row gap-2">
        <Tap
          className="flex-1 justify-center"
          onPress={() => update(defaultFilters)}
        >
          <Label bold center tone="forest">
            Reset filters
          </Label>
        </Tap>
        <Tap
          className="flex-1 rounded-xl bg-mint justify-center"
          onPress={close}
        >
          <Label bold center tone="forest">
            Done
          </Label>
        </Tap>
      </View>
    </View>
  );
}

function QuestionCard({
  item,
  remove,
  busy,
  confirm,
  setConfirm,
  error,
}: {
  item: SavedQuestion;
  remove: () => void;
  busy: boolean;
  confirm: boolean;
  setConfirm: (value: boolean) => void;
  error?: string;
}) {
  const { id, title, plan, question } = item;
  const open = () =>
    router.push({ pathname: "/quiz", params: { id, plan, mode: "practice" } });
  return (
    <View className="bg-white border border-border rounded-card px-4 pt-2 pb-4 gap-1">
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <Label bold tone="forest" size={14}>
            {title}
          </Label>
        </View>
        <Tap
          label={`Remove bookmark: ${question.prompt} (${question.format})`}
          onPress={() => setConfirm(!confirm)}
          className="w-11 items-center justify-center -mr-2"
        >
          <Bookmark size={21} color={c.forest} fill={c.forest} />
        </Tap>
      </View>
      <Tap onPress={open} className="gap-3 justify-center">
        <Label bold>{question.prompt}</Label>
        <View className="flex-row flex-wrap items-center gap-2">
          <View
            className={`rounded-full px-2 py-1 ${question.level === "Easy" ? "bg-green" : question.level === "Medium" ? "bg-yellow" : "bg-coral"}`}
          >
            <Label size={13} bold>
              {question.level}
            </Label>
          </View>
          <View className="flex-1">
            <Label size={13} tone="muted">
              {question.topic} · {question.format}
            </Label>
          </View>
          <ChevronRight size={18} color={c.forest} />
        </View>
      </Tap>
      {confirm && (
        <View className="mt-2 pt-3 gap-1 border-t border-border">
          <Label size={14} bold>
            Remove this bookmark from the Library and all collections?
          </Label>
          {!!error && <Label tone="error">{error}</Label>}
          <View className="flex-row">
            <Tap
              onPress={() => setConfirm(false)}
              className="flex-1 justify-center"
            >
              <Label center bold>
                Cancel
              </Label>
            </Tap>
            <Tap onPress={remove} className="flex-1 justify-center">
              <Label center bold tone="error">
                {busy ? "Removing…" : "Remove"}
              </Label>
            </Tap>
          </View>
        </View>
      )}
    </View>
  );
}

export function SavedQuestions() {
  const { saved, collections, error, toggle, reload, busy, failedId } =
    useBookmarks();
  const [removing, setRemoving] = useState<string>();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [expanded, setExpanded] = useState(false);
  const [oldest, setOldest] = useState(false);
  const questions = useMemo(() => savedQuestions(saved ?? []), [saved]);
  const active = Object.values(filters).filter(Boolean).length;
  const matches = matchingQuestions(questions, search, filters, oldest);
  if (!saved)
    return error ? (
      <View className="gap-2">
        <Label tone="error">{error}</Label>
        <Tap onPress={reload}>
          <Label bold tone="forest">
            Retry loading bookmarks
          </Label>
        </Tap>
      </View>
    ) : (
      <Label tone="muted">Loading saved questions…</Label>
    );
  const collectionLink = (
    <Tap
      onPress={() => router.push("/collections")}
      className="bg-sage px-4 py-3 flex-row items-center gap-3 rounded-2xl"
    >
      <FolderOpen size={21} color={c.forest} />
      <View className="flex-1">
        <Label bold tone="forest">
          Collections ({collections.length})
        </Label>
      </View>
      <ChevronRight size={18} color={c.forest} />
    </Tap>
  );
  if (!questions.length)
    return (
      <>
        {collectionLink}
        <View className="rounded-panel bg-sage p-6 items-center gap-3">
          <Bookmark size={28} color={c.forest} />
          <Label center bold size={19}>
            No saved questions yet
          </Label>
          <Label center tone="muted">
            Tap the bookmark in Practice or answer review to save a question
            here.
          </Label>
        </View>
      </>
    );
  return (
    <>
      {collectionLink}
      <View className="flex-row items-center gap-2 rounded-2xl border border-border bg-white px-3">
        <Search size={19} color={c.muted} />
        <TextInput
          accessibilityLabel="Search saved questions"
          placeholder="Question, topic or material"
          placeholderTextColor={c.muted}
          className="flex-1 min-h-[52px] text-base font-inter text-ink py-0"
          value={search}
          onChangeText={setSearch}
        />
        {!!search && (
          <Tap
            label="Clear search"
            onPress={() => setSearch("")}
            className="w-11 items-center justify-center -mr-2"
          >
            <X color={c.muted} size={19} />
          </Tap>
        )}
      </View>
      <View className="flex-row justify-between gap-2 flex-wrap">
        <Tap
          selected={expanded}
          onPress={() => setExpanded(!expanded)}
          className="flex-row items-center px-3 gap-2 rounded-xl bg-mint"
        >
          <SlidersHorizontal color={c.forest} size={17} />
          <Label bold size={14} tone="forest">
            {active ? `Filters (${active})` : "Filters"}
          </Label>
        </Tap>
        <Tap
          onPress={() => setOldest(!oldest)}
          className="flex-row items-center gap-2 px-2"
        >
          <ArrowDownUp size={17} color={c.forest} />
          <Label size={14} bold tone="forest">
            {oldest ? "Oldest first" : "Newest first"}
          </Label>
        </Tap>
      </View>
      {expanded && (
        <Filters
          filters={filters}
          update={setFilters}
          close={() => setExpanded(false)}
        />
      )}
      <Label bold size={17}>
        {matches.length !== questions.length ? `${matches.length} of ` : ""}
        {questions.length} saved{" "}
        {questions.length === 1 ? "question" : "questions"}
      </Label>
      {matches.length > 0 && (
        <Button
          title={
            matches.length === questions.length
              ? "Practice saved questions"
              : "Practice matching questions"
          }
          onPress={() =>
            router.push({
              pathname: "/saved-practice",
              params: { entries: matches.map((item) => item.entry).join(",") },
            })
          }
        />
      )}
      {!matches.length && (
        <View className="rounded-card p-4 bg-sand gap-2">
          <Label center>No saved questions match.</Label>
          <Tap
            onPress={() => {
              setFilters(defaultFilters);
              setSearch("");
              setExpanded(false);
            }}
          >
            <Label bold center tone="forest">
              Clear search and filters
            </Label>
          </Tap>
        </View>
      )}
      {matches.map((item) => (
        <QuestionCard
          key={item.entry}
          item={item}
          busy={busy}
          confirm={removing === item.entry}
          setConfirm={(value) => {
            if (!busy) setRemoving(value ? item.entry : undefined);
          }}
          error={failedId === item.entry ? error : undefined}
          remove={async () => {
            if (await toggle(item.entry)) setRemoving(undefined);
          }}
        />
      ))}
    </>
  );
}
