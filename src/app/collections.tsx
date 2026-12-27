import { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react-native";
import {
  Back,
  Button,
  IconButton,
  Label,
  Page,
  Tap,
  c,
} from "../components/ui";
import { SavedChoice } from "../components/SavedChoice";
import { useBookmarks } from "../components/quiz/Bookmarks";
import type { Collection } from "../data/bookmarkStore";
import { savedQuestions } from "../data/savedQuestions";

export default function Collections() {
  const {
    saved,
    collections,
    saveCollection,
    deleteCollection,
    busy,
    error,
    reload,
    clearError,
  } = useBookmarks();
  const [draft, setDraft] = useState<Collection>();
  const [deleting, setDeleting] = useState<string>();
  const [validation, setValidation] = useState("");
  const questions = savedQuestions(saved ?? []);
  function edit(group?: Collection) {
    if (busy) return;
    clearError();
    setValidation("");
    setDeleting(undefined);
    setDraft(group);
  }
  async function submit() {
    if (!draft || busy) return;
    const name = draft.name.trim();
    if (!name) return setValidation("Enter a collection name.");
    if (
      collections.some(
        (group) =>
          group.id !== draft.id &&
          group.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return setValidation("A collection with this name already exists.");
    const entries = questions
      .filter((row) => draft.entries.includes(row.entry))
      .map((row) => row.entry);
    if (
      await saveCollection({
        id: draft.id,
        name,
        entries,
      })
    )
      setDraft(undefined);
  }
  if (!saved)
    return (
      <Page>
        <Back />
        <Label>{error || "Loading collections…"}</Label>
        {!!error && (
          <Button title="Retry loading collections" onPress={reload} />
        )}
      </Page>
    );

  if (draft)
    return (
      <Page
        key="editor"
        footer={
          <>
            {!!(validation || error) && (
              <Label center tone="error">
                {validation || error}
              </Label>
            )}
            <Button
              title={
                busy
                  ? "Saving…"
                  : draft.id
                    ? "Save changes"
                    : "Create collection"
              }
              onPress={submit}
            />
          </>
        }
      >
        <View className="flex-row gap-2 items-center">
          <View className="flex-1">
            <Label bold size={24}>
              {draft.id ? "Edit collection" : "New collection"}
            </Label>
          </View>
          <Tap onPress={() => edit()}>
            <Label bold tone="forest">
              Cancel
            </Label>
          </Tap>
        </View>
        <View className="gap-2">
          <Label bold>Collection name</Label>
          <TextInput
            accessibilityLabel="Collection name"
            placeholder="e.g. Midterm review"
            placeholderTextColor={c.muted}
            className="px-4 min-h-[52px] font-inter text-base text-ink bg-white border border-border rounded-2xl"
            editable={!busy}
            value={draft.name}
            onChangeText={(name) => {
              setValidation("");
              setDraft({ ...draft, name });
            }}
          />
        </View>
        <Label bold size={19}>
          Questions ({draft.entries.length})
        </Label>
        <Label tone="muted" size={14}>
          {questions.length
            ? "Choose any saved questions. Each can belong to more than one collection."
            : "You can add questions here once you’ve bookmarked them."}
        </Label>
        {questions.map((item) => {
          const included = draft.entries.includes(item.entry);
          return (
            <SavedChoice
              key={item.entry}
              item={item}
              included={included}
              onPress={() => {
                if (!busy)
                  setDraft({
                    ...draft,
                    entries: included
                      ? draft.entries.filter((id) => id !== item.entry)
                      : [...draft.entries, item.entry],
                  });
              }}
            />
          );
        })}
      </Page>
    );

  return (
    <Page key="list">
      <Back />
      <Label bold size={26}>
        Collections
      </Label>
      <Button
        title="New collection"
        icon={Plus}
        onPress={() => edit({ name: "", entries: [], id: "" })}
      />
      {!collections.length && (
        <View className="bg-sage items-center rounded-panel p-6 gap-3">
          <FolderOpen color={c.forest} size={32} />
          <Label center bold size={19}>
            No collections yet
          </Label>
          <Label center tone="muted">
            Group your saved questions by topic or exam and practice them
            together.
          </Label>
        </View>
      )}
      {collections.map((group) => {
        const entries = questions
          .filter((row) => group.entries.includes(row.entry))
          .map((row) => row.entry);
        return (
          <View
            key={group.id}
            className="gap-3 rounded-card border border-border bg-white p-4"
          >
            <View className="flex-row gap-1 items-center">
              <View className="flex-1 gap-1">
                <Label bold size={19}>
                  {group.name}
                </Label>
                <Label size={14} tone="muted">
                  {entries.length}{" "}
                  {entries.length === 1 ? "question" : "questions"}
                </Label>
              </View>
              <IconButton
                icon={Pencil}
                label={`Edit ${group.name}`}
                onPress={() => edit(group)}
              />
              <IconButton
                icon={Trash2}
                label={`Delete ${group.name}`}
                onPress={() => {
                  if (!busy) {
                    clearError();
                    setDeleting(group.id);
                  }
                }}
              />
            </View>
            {deleting === group.id ? (
              <View className="gap-2 rounded-2xl bg-coral p-3">
                <Label bold>Delete this collection?</Label>
                <Label size={14}>
                  Your bookmarks and practice history will stay saved.
                </Label>
                {!!error && <Label tone="error">{error}</Label>}
                <Tap
                  onPress={async () => {
                    if (await deleteCollection(group.id))
                      setDeleting(undefined);
                  }}
                >
                  <Label center bold tone="error">
                    Delete collection
                  </Label>
                </Tap>
                <Tap
                  onPress={() => {
                    if (!busy) setDeleting(undefined);
                  }}
                >
                  <Label center bold>
                    Cancel
                  </Label>
                </Tap>
              </View>
            ) : entries.length ? (
              <Tap
                className="rounded-xl bg-mint justify-center py-3"
                label={`Practice ${group.name}`}
                onPress={() =>
                  router.push({
                    pathname: "/saved-practice",
                    params: { entries: entries.join(",") },
                  })
                }
              >
                <Label center bold tone="forest">
                  Practice collection
                </Label>
              </Tap>
            ) : (
              <Tap
                onPress={() => edit(group)}
                className="rounded-xl bg-sand justify-center"
              >
                <Label center bold tone="forest">
                  Add questions
                </Label>
              </Tap>
            )}
          </View>
        );
      })}
    </Page>
  );
}
