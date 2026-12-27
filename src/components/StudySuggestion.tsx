import { View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, Sprout } from "lucide-react-native";
import { materials } from "../data/materials";
import type { TopicStats } from "../data/progress";
import { recommend, topicSetup } from "../data/recommendations";
import { Button, Label, c } from "./ui";

export function StudySuggestion({ topics }: { topics: TopicStats[] }) {
  const suggestion = recommend(topics);
  if (!suggestion) return null;
  const { topic, title, reason, mode } = suggestion;
  return (
    <View className="rounded-card bg-yellow p-4 gap-3">
      <View className="flex-row items-center gap-2">
        <Sprout color={c.forest} size={20} />
        <View className="flex-1">
          <Label bold tone="forest" size={14}>
            {title}
          </Label>
        </View>
      </View>
      <View className="gap-1">
        <Label bold size={20}>
          {topic.name}
        </Label>
        <Label size={13} tone="muted">
          {materials[topic.material].title}
        </Label>
      </View>
      <Label size={14}>{reason}</Label>
      <Button
        icon={ArrowRight}
        title={mode === "exam" ? "Set up exam" : "Practice this topic"}
        onPress={() => router.push(topicSetup(topic, mode))}
      />
    </View>
  );
}
