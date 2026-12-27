import { useProfile } from "../data/profile";
import { useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  View,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Circle,
  CircleCheck,
  GraduationCap,
  Play,
  Sparkles,
  Layers,
  ListChecks,
  ChartColumn,
  CircleHelp,
  Timer,
  Shuffle,
} from "lucide-react-native";
import {
  Page,
  Label,
  c,
  Back,
  Button,
  Tap,
  IconButton,
} from "../components/ui";
import { useMaterial } from "../data/useMaterial";
import { eligible, makePlan, readPlan, levels } from "../data/quizPlan";
import { QuizSettings, defaults, Settings } from "../components/quiz/Settings";
import { Preparing } from "../components/creation/Preparing";

const book = require("../../assets/onboarding/book.png");
export default function Configure() {
  const { material, id, topics, selected, exam } = useMaterial();
  const [isExam, setExam] = useState(exam);
  const [selection, setSelection] = useState(selected);
  const [step, setStep] = useState<
    "topics" | "settings" | "generating" | "ready"
  >("topics");
  const { profile } = useProfile();
  const [settings, setSettings] = useState<Settings>(() => ({
    ...defaults,
    count: profile.count,
    difficulty: profile.difficulty,
    shuffle: profile.shuffle,
    timed: profile.timed,
  }));
  const [plan, setPlan] = useState("");
  const { width, height } = useWindowDimensions();
  const size = Math.min(130, width * 0.3);
  const bank = material.questions;
  const pool = eligible(bank, selection, settings.difficulty);
  const count = Number(settings.count);
  const minutes = Number(settings.minutes);
  const problem =
    !/^\d+$/.test(settings.count) || count < 1 || count > pool.length
      ? `Choose between 1 and ${pool.length} questions.`
      : !settings.types.length
        ? "Select a question type."
        : settings.types.length > count
          ? "Choose at least one question per type."
          : settings.timed &&
              (!/^\d+$/.test(settings.minutes) || minutes < 1 || minutes > 180)
            ? "Enter 1 to 180 whole minutes."
            : "";
  const kind = isExam ? "exam" : "quiz";
  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    const limit = eligible(bank, selection, next.difficulty).length;
    if (patch.difficulty && Number(next.count) > limit) {
      next.count = String(limit);
      next.custom = ![5, 10, 15, 20].includes(limit);
    }
    setSettings(next);
  }
  if (step === "ready") {
    const questions = readPlan(bank, plan);
    const breakdown = levels.map(
      (level) => questions.filter((q) => q.level === level).length,
    );
    const rows = [
      [GraduationCap, "Mode", isExam ? "Exam" : "Practice"],
      [Layers, "Topics", selection.length + " selected"],
      [ListChecks, "Questions", String(count)],
      [ChartColumn, "Difficulty", settings.difficulty],
      [CircleHelp, "Type", settings.types.join(", ")],
      [Shuffle, "Shuffle", settings.shuffle ? "On" : "Off"],
      [Timer, "Timer", settings.timed ? minutes + " min" : "Off"],
    ] as const;
    return (
      <Page
        footer={
          <>
            <Tap onPress={() => setStep("settings")}>
              <Label bold center tone="forest">
                Edit settings
              </Label>
            </Tap>
            <Button
              icon={Play}
              title={"Start " + kind}
              onPress={() =>
                router.push({
                  pathname: "/quiz",
                  params: {
                    id,
                    mode: isExam ? "exam" : "practice",
                    topics: topics
                      .map((t, i) => (selection.includes(t) ? i : null))
                      .filter((i) => i !== null)
                      .join(","),
                    plan,
                    ...(settings.timed ? { minutes } : {}),
                  },
                })
              }
            />
          </>
        }
      >
        <Image
          accessible={false}
          resizeMode="contain"
          className="self-center"
          source={book}
          style={{
            width: Math.min(width - 32, 320),
            height: Math.min(220, height * 0.25),
          }}
        />
        <View className="gap-1">
          <Label center bold size={26}>
            Your {kind} is ready!
          </Label>
          <Label center tone="muted">
            {material.title}
          </Label>
        </View>
        <View className="bg-sage rounded-panel p-4 gap-3">
          {rows.map(([Icon, title, value]) => (
            <View key={title} className="flex-row items-center gap-2">
              <Icon color={c.forest} size={20} />
              <View className="flex-1">
                <Label>{title}</Label>
              </View>
              <View className="flex-1">
                <Label bold size={14}>
                  {value}
                </Label>
              </View>
            </View>
          ))}
        </View>
        {settings.difficulty === "Mixed" && (
          <Label center tone="forest" bold size={14}>
            {breakdown[0]} easy · {breakdown[1]} medium · {breakdown[2]} hard
          </Label>
        )}
        <Label center size={14} tone="muted">
          Sample questions
        </Label>
      </Page>
    );
  }
  if (step !== "topics")
    return (
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Page
          footer={
            problem ? (
              <Label center tone="error">
                {problem}
              </Label>
            ) : (
              <Button
                title={"Generate " + kind}
                icon={Sparkles}
                onPress={() => {
                  Keyboard.dismiss();
                  setPlan(
                    makePlan(
                      bank,
                      pool,
                      count,
                      settings.types,
                      settings.shuffle,
                    ),
                  );
                  setStep("generating");
                }}
              />
            )
          }
        >
          <View className="flex-row items-center justify-between -ml-2.5">
            <IconButton
              icon={ArrowLeft}
              label="Back"
              onPress={() => setStep("topics")}
            />
            <Label tone="muted">Step 2 of 2</Label>
          </View>
          <Label bold size={26}>
            {isExam ? "Exam settings" : "Quiz settings"}
          </Label>
          <QuizSettings
            settings={settings}
            update={update}
            available={pool.length}
          />
        </Page>
        {step === "generating" && (
          <Preparing
            name={material.title}
            quiz={{ exam: isExam, shuffle: settings.shuffle }}
            cancel={() => setStep("settings")}
            finish={() => setStep("ready")}
          />
        )}
      </KeyboardAvoidingView>
    );
  return (
    <Page
      footer={
        selection.length ? (
          <Button
            title="Continue"
            icon={ArrowRight}
            onPress={() => {
              update({ difficulty: settings.difficulty });
              setStep("settings");
            }}
          />
        ) : (
          <Label center>Select a topic to continue.</Label>
        )
      }
    >
      <Back
        action={
          <View className="mr-3">
            <Label tone="muted">Step 1 of 2</Label>
          </View>
        }
      />
      <Label bold size={30}>
        Create a quiz
      </Label>
      <View className="bg-mint rounded-panel flex-row items-center px-4 py-1">
        <View className="flex-1">
          <Label bold size={20}>
            {material.title}
          </Label>
        </View>
        <Image
          accessible={false}
          source={book}
          resizeMode="contain"
          style={{ width: size, height: size * 0.85 }}
        />
      </View>
      <View className="gap-2">
        <Label bold size={19}>
          Study mode
        </Label>
        <View className="flex-row gap-3">
          {(["Practice", "Exam"] as const).map((mode, i) => {
            const active = isExam === !!i;
            const Icon = i ? GraduationCap : BookOpen;
            const Mark = active ? CircleCheck : Circle;
            return (
              <Tap
                key={mode}
                selected={active}
                onPress={() => setExam(!!i)}
                className={`flex-1 rounded-card border p-3 gap-2 ${active ? "bg-sage border-forest" : "bg-white border-border"}`}
              >
                <View className="flex-row justify-between">
                  <Icon size={27} color={i ? c.violet : c.forest} />
                  <Mark size={19} color={active ? c.forest : c.muted} />
                </View>
                <Label bold size={19}>
                  {mode}
                </Label>
              </Tap>
            );
          })}
        </View>
        <Label tone="muted" size={14}>
          {isExam
            ? "Review your answers after you submit."
            : "Get feedback after each answer."}
        </Label>
      </View>
      <View className="gap-2">
        <View className="flex-row justify-between items-center">
          <Label bold size={19}>
            Topics
          </Label>
          <Tap
            onPress={() =>
              setSelection(selection.length === topics.length ? [] : topics)
            }
          >
            <Label bold tone="forest">
              {selection.length === topics.length ? "Clear all" : "Select all"}
            </Label>
          </Tap>
        </View>
        {topics.map((topic) => {
          const active = selection.includes(topic);
          const Icon = active ? CircleCheck : Circle;
          return (
            <Tap
              key={topic}
              selected={active}
              onPress={() =>
                setSelection(
                  active
                    ? selection.filter((t) => t !== topic)
                    : [...selection, topic],
                )
              }
              className="rounded-2xl border border-border p-3 flex-row items-center gap-3"
            >
              <Icon size={21} color={active ? c.forest : c.muted} />
              <View className="flex-1">
                <Label>{topic}</Label>
              </View>
            </Tap>
          );
        })}
      </View>
    </Page>
  );
}
