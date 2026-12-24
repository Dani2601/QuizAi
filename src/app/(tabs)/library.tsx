import { BookmarkedQuestions } from "../../components/quiz/Bookmarks";
import { TextInput } from "react-native";
import { useState } from "react";
import { Page, Label, c } from "../../components/ui";
import { Materials } from "../../components/Materials";
export default function Library() {
  const [search, setSearch] = useState("");
  return (
    <Page tab>
      <Label bold size={26}>
        Study library
      </Label>
      <TextInput
        accessibilityLabel="Search materials"
        placeholder="Search materials"
        placeholderTextColor={c.muted}
        className="rounded-card border border-border bg-white p-4 text-base text-ink"
        value={search}
        onChangeText={setSearch}
      />
      <Materials search={search} />
      <BookmarkedQuestions search={search} />
    </Page>
  );
}
