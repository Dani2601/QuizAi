import { TextInput, View } from "react-native";
import { useState } from "react";
import { Page, Label, Tap, c } from "../../components/ui";
import { Materials } from "../../components/Materials";
import { SavedQuestions } from "../../components/SavedQuestions";

const tabs = ["Materials", "Saved Questions"] as const;

export default function Library() {
  const [section, setSection] = useState<(typeof tabs)[number]>("Materials");
  const [search, setSearch] = useState("");
  return (
    <Page tab>
      <Label bold size={26}>
        Study library
      </Label>
      <View className="flex-row p-1 rounded-2xl bg-sand">
        {tabs.map((tab) => (
          <Tap
            key={tab}
            onPress={() => setSection(tab)}
            selected={section === tab}
            className={`flex-1 justify-center px-1 rounded-xl ${section === tab ? "bg-forest" : ""}`}
          >
            <Label
              center
              bold
              size={14}
              tone={section === tab ? "white" : "muted"}
            >
              {tab}
            </Label>
          </Tap>
        ))}
      </View>
      {section === "Materials" ? (
        <>
          <TextInput
            accessibilityLabel="Search materials"
            placeholder="Search materials"
            placeholderTextColor={c.muted}
            className="rounded-card border border-border bg-white p-4 text-base text-ink"
            value={search}
            onChangeText={setSearch}
          />
          <Materials search={search} />
        </>
      ) : (
        <SavedQuestions />
      )}
    </Page>
  );
}
