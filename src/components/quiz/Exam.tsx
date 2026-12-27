import { useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, usePreventRemove } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Clock,
  Flag,
  Grid2X2,
  X,
} from "lucide-react-native";
import { Answer, Item } from "../../data/quizPlan";
import { Bar, Button, IconButton, Label, Page, Tap, c } from "../ui";

type Screen = "question" | "navigator" | "review";
type Props = {
  questions: Item[];
  answers: (Answer | undefined)[];
  index: number;
  seconds?: number;
  open: (index: number) => void;
  record: (answer: Answer | undefined, now: number) => void;
};

function Countdown({ seconds }: { seconds?: number }) {
  if (seconds === undefined) return null;
  const low = seconds <= 60;
  const time =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  return (
    <View
      accessibilityLabel={
        low ? "Final minute, " + time + " remaining" : time + " remaining"
      }
      className={`flex-row gap-1 items-center rounded-full py-1.5 px-2 ${low ? "bg-yellow" : ""}`}
    >
      <Clock size={17} color={low ? c.amber : c.ink} />
      <Label bold size={14}>
        {time}
      </Label>
    </View>
  );
}

function ConfirmSheet({
  exit,
  seconds,
  missing,
  cancel,
  confirm,
}: {
  exit: boolean;
  seconds?: number;
  missing: number;
  cancel: () => void;
  confirm: () => void;
}) {
  const { height, width } = useWindowDimensions();
  return (
    <Modal transparent animationType="fade" onRequestClose={cancel}>
      <View className="flex-1 bg-black/40 justify-end items-center">
        <SafeAreaView
          edges={["bottom", "left", "right"]}
          className="bg-bg rounded-t-panel w-full max-w-[600px] max-h-[94%]"
        >
          <ScrollView
            accessibilityViewIsModal
            contentContainerClassName="gap-3 p-5 items-center"
          >
            {!exit && (
              <Image
                source={require("../../../assets/exam-hourglass.png")}
                accessible={false}
                resizeMode="contain"
                style={{
                  width: Math.min(235, width - 64),
                  height: Math.min(height * 0.18, 140),
                }}
              />
            )}
            <Label size={25} bold center>
              {exit ? "Leave exam?" : "Submit exam?"}
            </Label>
            <Label center tone="muted">
              {exit
                ? "Your answers and flags will be lost."
                : (missing
                    ? `You have ${missing} unanswered ${missing === 1 ? "question" : "questions"}. `
                    : "") + "You can’t change answers after submitting."}
            </Label>
            <Countdown seconds={seconds} />
            <View className="w-full gap-1">
              <Button
                title={exit ? "Keep taking exam" : "Confirm submission"}
                onPress={exit ? cancel : confirm}
              />
              <Tap onPress={exit ? confirm : cancel}>
                <Label center bold tone={exit ? "error" : "forest"}>
                  {exit ? "Leave exam" : "Keep reviewing"}
                </Label>
              </Tap>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function Exam({
  questions,
  answers,
  index,
  open,
  seconds,
  record,
}: Props) {
  const [screen, setScreen] = useState<Screen>("question");
  const [flags, setFlags] = useState<number[]>([]);
  const [submit, setSubmit] = useState(false);
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const { width, height } = useWindowDimensions();
  const total = questions.length;
  const missing = questions.flatMap((_, i) =>
    answers[i] === undefined ? [i] : [],
  );
  const flagged = flags.includes(index);
  const question = questions[index];
  const answer = answers[index];
  const typed =
    question.format === "Identification" ||
    question.format === "Fill in the blanks";
  function show(next: Screen) {
    Keyboard.dismiss();
    setScreen(next);
  }
  function jump(i: number) {
    open(i);
    setScreen("question");
  }
  function back() {
    if (submit) setSubmit(false);
    else if (leave) setLeave(null);
    else if (screen === "review") show("navigator");
    else show("question");
  }
  const disable = usePreventRemove(!leaving, ({ repeat }) => {
    if (screen !== "question" || leave) back();
    else {
      Keyboard.dismiss();
      setLeave(() => repeat);
    }
  });
  function requestExit() {
    Keyboard.dismiss();
    setLeave(() => () => {
      disable();
      if (router.canGoBack()) router.back();
      else router.replace("/home");
    });
  }
  const header = (
    <View className="flex-row items-center -mx-2">
      <View className="flex-1">
        {screen === "question" ? (
          <IconButton icon={X} label="Close exam" onPress={requestExit} />
        ) : (
          <IconButton icon={ArrowLeft} label="Back" onPress={back} />
        )}
      </View>
      {screen !== "review" && (
        <Label bold size={19}>
          {screen === "question" ? "Exam" : "Questions"}
        </Label>
      )}
      <View className="flex-1 items-end">
        <Countdown seconds={seconds} />
      </View>
    </View>
  );
  const stats = [
    [CircleCheck, "Answered", total - missing.length],
    [Circle, "Unanswered", missing.length],
    [Flag, "Flagged", flags.length],
  ] as const;
  const counts = (
    <View className="gap-3 rounded-panel p-4 bg-sage">
      {stats.map(([Icon, name, value]) => (
        <View key={name} className="flex-row items-center gap-2">
          <Icon size={20} color={c.forest} />
          <View className="flex-1">
            <Label>{name}</Label>
          </View>
          <Label bold>
            {name === "Answered" ? `${value} of ${total}` : value}
          </Label>
        </View>
      ))}
    </View>
  );

  if (screen === "navigator")
    return (
      <Page
        key="navigator"
        footer={<Button title="Review exam" onPress={() => show("review")} />}
      >
        {header}
        <Label tone="muted">Tap a number to review your answer.</Label>
        <View className="flex-row flex-wrap justify-start -mx-1">
          {questions.map((_, i) => {
            const marked = flags.includes(i);
            const done = answers[i] !== undefined;
            return (
              <View className="w-1/5 p-1" key={i}>
                <Tap
                  selected={index === i}
                  label={`Question ${i + 1}, ${done ? "answered" : "unanswered"}${marked ? ", flagged" : ""}`}
                  onPress={() => jump(i)}
                  className={`items-center justify-center min-h-14 rounded-xl border ${done ? "bg-mint" : "bg-white"} ${i === index ? "border-forest" : "border-border"}`}
                >
                  <Label bold>{i + 1}</Label>
                  {marked && (
                    <View className="absolute right-1 top-1">
                      <Flag size={13} color={c.amber} fill={c.amber} />
                    </View>
                  )}
                </Tap>
              </View>
            );
          })}
        </View>
        {counts}
        {flags.length > 0 && (
          <View className="gap-2">
            <Label size={19} bold>
              Flagged for review
            </Label>
            {flags.map((i) => (
              <Tap
                key={i}
                label={`Review flagged question ${i + 1}`}
                onPress={() => jump(i)}
                className="flex-row gap-3 p-3 items-center rounded-2xl border border-border bg-white"
              >
                <Flag size={18} fill={c.amber} color={c.amber} />
                <Label bold>{i + 1}</Label>
                <View className="flex-1">
                  <Label>{questions[i].topic}</Label>
                </View>
                <ChevronRight color={c.muted} size={19} />
              </Tap>
            ))}
          </View>
        )}
      </Page>
    );

  if (screen === "review")
    return (
      <Page
        key="review"
        footer={<Button title="Submit exam" onPress={() => setSubmit(true)} />}
      >
        {header}
        <Image
          className="self-center"
          accessible={false}
          resizeMode="contain"
          source={require("../../../assets/quiz-checklist.png")}
          style={{
            width: Math.min(width - 64, 280),
            height: Math.min(195, height * 0.23),
          }}
        />
        <Label bold size={26} center>
          Review your exam
        </Label>
        {counts}
        {missing.length > 0 && (
          <>
            <View className="bg-yellow rounded-2xl flex-row items-center gap-2 p-3">
              <CircleAlert size={20} color={c.amber} />
              <View className="flex-1">
                <Label size={14}>
                  Unanswered questions count as incorrect.
                </Label>
              </View>
            </View>
            <Tap
              onPress={() => jump(missing[0])}
              className="justify-center border border-forest rounded-button p-3"
            >
              <Label center bold tone="forest">
                Review unanswered
              </Label>
            </Tap>
          </>
        )}
        {submit && (
          <ConfirmSheet
            exit={false}
            seconds={seconds}
            missing={missing.length}
            cancel={() => setSubmit(false)}
            confirm={() => open(total)}
          />
        )}
      </Page>
    );

  const last = index === total - 1;
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Page
        key={index}
        footer={
          <View className="flex-row gap-3 items-stretch">
            {index > 0 && (
              <Tap
                className="flex-1 items-center justify-center rounded-button border border-forest px-2"
                onPress={() => jump(index - 1)}
              >
                <Label bold tone="forest">
                  Previous
                </Label>
              </Tap>
            )}
            <View className="flex-1">
              <Button
                title={last ? "Review exam" : "Next"}
                icon={last ? undefined : ArrowRight}
                onPress={() => (last ? show("review") : jump(index + 1))}
              />
            </View>
          </View>
        }
      >
        {header}
        <Bar fraction={(index + 1) / total} />
        <View className="flex-row items-center justify-between flex-wrap">
          <Label tone="muted" size={17}>
            Question {index + 1} of {total}
          </Label>
          <Tap
            label={flagged ? "Remove flag" : "Flag for review"}
            selected={flagged}
            onPress={() =>
              setFlags(
                flagged
                  ? flags.filter((i) => i !== index)
                  : [...flags, index].sort((a, b) => a - b),
              )
            }
          >
            <View
              className={`flex-row gap-1 items-center px-2 py-1 rounded-full ${flagged ? "bg-yellow" : ""}`}
            >
              <Flag
                size={18}
                color={c.amber}
                fill={flagged ? c.amber : "none"}
              />
              <Label size={14} bold>
                {flagged ? "Flagged" : "Flag"}
              </Label>
            </View>
          </Tap>
        </View>
        {typed && (
          <Label size={14} tone="forest">
            {question.format}
          </Label>
        )}
        <Label bold size={24}>
          {question.prompt}
        </Label>
        {typed ? (
          <TextInput
            accessibilityLabel="Your answer"
            autoCorrect={false}
            placeholder="Your answer"
            placeholderTextColor={c.muted}
            className="bg-white rounded-xl text-ink font-inter text-[16px] min-h-[52px] px-3 py-0 border border-border"
            value={typeof answer === "string" ? answer : ""}
            onChangeText={(value) => record(value, Date.now())}
          />
        ) : (
          <View className="gap-2.5">
            {question.options.map((option, i) => {
              const chosen = answer === i;
              const Icon = chosen ? CircleDot : Circle;
              return (
                <Tap
                  key={option}
                  selected={chosen}
                  onPress={() => record(i, Date.now())}
                  className={`flex-row gap-2 items-center p-3.5 rounded-xl border ${chosen ? "bg-sky border-blue" : "border-border"}`}
                >
                  <Icon color={chosen ? c.blue : c.muted} size={20} />
                  <Label bold>{String.fromCharCode(65 + i)}.</Label>
                  <View className="flex-1">
                    <Label size={17}>{option}</Label>
                  </View>
                </Tap>
              );
            })}
          </View>
        )}
        <Tap
          className="flex-row gap-2 items-center justify-center"
          onPress={() => show("navigator")}
        >
          <Grid2X2 size={18} color={c.forest} />
          <Label bold tone="forest">
            All questions
          </Label>
        </Tap>
        {leave && (
          <ConfirmSheet
            exit
            seconds={seconds}
            missing={missing.length}
            cancel={() => setLeave(null)}
            confirm={() => {
              setLeaving(true);
              setLeave(null);
              leave();
            }}
          />
        )}
      </Page>
    </KeyboardAvoidingView>
  );
}
