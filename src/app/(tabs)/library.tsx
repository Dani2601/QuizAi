import { TextInput } from "react-native";
import { useState } from "react";
import { Page, Label, s, c } from "../../components/ui";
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
        style={[s.card, { fontSize: 16, color: c.ink }]}
        value={search}
        onChangeText={setSearch}
      />
      <Materials search={search} />
    </Page>
  );
}
