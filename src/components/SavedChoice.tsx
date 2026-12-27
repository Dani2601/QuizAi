import { View } from "react-native";
import { Circle, CircleCheck } from "lucide-react-native";
import { Label, Tap, c } from "./ui";
import type { SavedQuestion } from "../data/savedQuestions";

export function SavedChoice({
  item: { title, question },
  included,
  onPress,
}: {
  item: SavedQuestion;
  included: boolean;
  onPress: () => void;
}) {
  const Mark = included ? CircleCheck : Circle;
  return (
    <Tap
      selected={included}
      label={`${question.prompt} (${question.format})`}
      className={`flex-row rounded-card p-4 gap-3 border ${included ? "border-forest bg-sage" : "border-border bg-white"}`}
      onPress={onPress}
    >
      <Mark color={included ? c.forest : c.muted} size={22} />
      <View className="gap-1 flex-1">
        <Label tone="forest" size={13} bold>
          {title}
        </Label>
        <Label bold>{question.prompt}</Label>
        <Label size={13} tone="muted">
          {question.topic} · {question.format}
        </Label>
      </View>
    </Tap>
  );
}
