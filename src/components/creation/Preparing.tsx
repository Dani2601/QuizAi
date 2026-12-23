import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  useWindowDimensions,
  Modal,
  View,
} from "react-native";
import { CircleCheck, Circle } from "lucide-react-native";
import { Bar, Label, Page, Tap, c } from "../ui";

const materialStages = [
  "Reading your material",
  "Identifying key concepts",
  "Preparing study tools",
];
export function Preparing({
  name,
  cancel,
  finish,
  quiz,
}: {
  name: string;
  quiz?: { shuffle: boolean; exam: boolean };
  cancel: () => void;
  finish: () => void;
}) {
  const stages = quiz
    ? [
        "Collecting topics",
        "Selecting questions",
        quiz.shuffle ? "Shuffling questions" : "Checking settings",
      ]
    : materialStages;
  const { height, width } = useWindowDimensions();
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setPercent((p) => Math.min(100, p + 1)),
      45,
    );
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (percent === 100) finish();
  }, [percent, finish]);
  const step = Math.floor((percent * 3) / 100);
  return (
    <Modal visible animationType="fade" onRequestClose={cancel}>
      <Page
        footer={
          <Tap onPress={cancel}>
            <Label center bold tone="forest">
              Cancel
            </Label>
          </Tap>
        }
      >
        <View className="self-center rounded-full bg-mint px-4 py-2 mt-6">
          <Label bold tone="forest" size={14}>
            Demo preview
          </Label>
        </View>
        <Image
          resizeMode="contain"
          accessible={false}
          className="self-center"
          style={{
            width: Math.min(330, width - 32),
            height: Math.min(224, height * 0.27),
          }}
          source={
            quiz
              ? require("../../../assets/quiz-checklist.png")
              : require("../../../assets/onboarding/book.png")
          }
        />
        <View className="gap-2">
          <Label center bold size={25}>
            {quiz
              ? quiz.exam
                ? "Preparing your exam"
                : "Preparing your quiz"
              : "Preparing your material"}
          </Label>
          <Label center tone="muted">
            {name}
          </Label>
        </View>
        <View className="flex-row items-center gap-3 my-3">
          <View className="flex-1">
            <Bar fraction={percent / 100} />
          </View>
          <Label bold>{percent}%</Label>
        </View>
        {stages.map((title, i) => (
          <View key={title} className="flex-row items-center gap-3 px-3">
            {i === step ? (
              <ActivityIndicator color={c.forest} />
            ) : i < step ? (
              <CircleCheck color={c.forest} size={22} />
            ) : (
              <Circle color={c.border} size={22} />
            )}
            <View className="flex-1">
              <Label tone={i > step ? "muted" : "ink"}>{title}</Label>
            </View>
          </View>
        ))}
        <Label center size={14} tone="muted">
          This demo uses sample questions.
          {!quiz && " Your material stays on this device."}
        </Label>
      </Page>
    </Modal>
  );
}
