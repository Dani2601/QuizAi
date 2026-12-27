import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { BookOpen, ChevronDown, ChevronUp, Layers } from "lucide-react-native";
import { Back, Button, Label, Page, Tap, c } from "../components/ui";
import { useMaterial } from "../data/useMaterial";

export default function Summary() {
  const { material, id, topics } = useMaterial();
  const [expanded, setExpanded] = useState<string>();
  function review(index?: number) {
    router.push({
      pathname: "/flashcards",
      params: { id, ...(index === undefined ? {} : { topics: String(index) }) },
    });
  }
  return (
    <Page
      footer={
        <Button
          title="Review flashcards"
          icon={Layers}
          onPress={() => review()}
        />
      }
    >
      <Back
        action={
          <Label size={14} tone="forest" bold>
            Sample summary
          </Label>
        }
      />
      <Label size={26} bold>
        {material.title}
      </Label>
      <View className="rounded-panel bg-mint p-4 gap-2">
        <View className="flex-row gap-2 items-center">
          <BookOpen color={c.forest} size={21} />
          <Label bold size={19}>
            Overview
          </Label>
        </View>
        <Label>{material.overview}</Label>
      </View>
      <Label bold size={20}>
        Key concepts
      </Label>
      {topics.map((topic, index) => {
        const open = expanded === topic;
        const Icon = open ? ChevronUp : ChevronDown;
        const concepts = material.questions.filter((q) => q.topic === topic);
        return (
          <View
            key={topic}
            className="bg-white border border-border rounded-card p-4 gap-2"
          >
            <Label bold size={19}>
              {topic}
            </Label>
            <Label tone="muted">{material.summaries[topic]}</Label>
            <Tap
              selected={open}
              label={`${open ? "Hide" : "Show"} concepts for ${topic}`}
              onPress={() => setExpanded(open ? undefined : topic)}
              className="flex-row items-center justify-between gap-2"
            >
              <Label bold tone="forest" size={14}>
                {open ? "Hide concepts" : `Show ${concepts.length} concepts`}
              </Label>
              <Icon color={c.forest} size={18} />
            </Tap>
            {open &&
              concepts.map((q) => (
                <View
                  key={q.prompt}
                  className="border-t border-border py-2 gap-1"
                >
                  <Label bold>{q.options[q.correct]}</Label>
                  <Label size={14} tone="muted">
                    {q.explanation}
                  </Label>
                </View>
              ))}
            <Tap
              onPress={() => review(index)}
              label={`Review ${topic} flashcards`}
              className="flex-row gap-2 justify-center items-center bg-sage rounded-xl py-2"
            >
              <Layers color={c.forest} size={18} />
              <Label tone="forest" size={14} bold>
                Review this topic
              </Label>
            </Tap>
          </View>
        );
      })}
    </Page>
  );
}
