import { useState } from "react";
import {
  View,
  Image,
  Keyboard,
  Modal,
  useWindowDimensions,
} from "react-native";
import { router, usePreventRemove } from "expo-router";
import { Bookmark, ChevronRight, X } from "lucide-react-native";
import { Button, IconButton, Label, Page, Tap, c } from "../ui";
import { Item } from "../../data/quizPlan";

export function PracticeHeader({
  saved,
  toggle,
  time,
}: {
  saved?: boolean;
  toggle?: () => void;
  time?: string;
}) {
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const disable = usePreventRemove(!leaving, ({ repeat }) => {
    Keyboard.dismiss();
    setLeave(() => repeat);
  });
  const cancel = () => setLeave(null);
  return (
    <>
      <View className="flex-row -mx-2 items-center">
        <IconButton
          label="Close quiz"
          icon={X}
          onPress={() => {
            Keyboard.dismiss();
            setLeave(() => () => {
              disable();
              if (router.canGoBack()) router.back();
              else router.replace("/home");
            });
          }}
        />
        <View className="flex-1">
          <Label center bold size={19}>
            Practice
          </Label>
          {time && (
            <Label center tone="forest" bold size={14}>
              {time}
            </Label>
          )}
        </View>
        {toggle ? (
          <Tap
            className="w-11 items-center justify-center"
            selected={saved}
            label={saved ? "Remove bookmark" : "Bookmark question"}
            onPress={toggle}
          >
            <Bookmark
              color={c.forest}
              fill={saved ? c.forest : "none"}
              size={24}
            />
          </Tap>
        ) : (
          <View className="w-11" />
        )}
      </View>
      {leave && (
        <Modal transparent animationType="fade" onRequestClose={cancel}>
          <View className="flex-1 items-center justify-center bg-black/40 px-5">
            <View
              accessibilityViewIsModal
              className="bg-bg w-full max-w-[400px] rounded-panel p-5 gap-3"
            >
              <Label bold size={22}>
                Leave practice?
              </Label>
              <Label tone="muted">
                Your answers will be lost. Saved bookmarks will stay in your
                library.
              </Label>
              <Button title="Keep practicing" onPress={cancel} />
              <Tap
                onPress={() => {
                  setLeaving(true);
                  cancel();
                  leave();
                }}
              >
                <Label center bold tone="error">
                  Leave practice
                </Label>
              </Tap>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

export function SkippedQuestions({
  questions,
  remaining,
  open,
  finish,
  time,
}: {
  questions: Item[];
  remaining: number[];
  open: (index: number) => void;
  finish: () => void;
  time?: string;
}) {
  const { width, height } = useWindowDimensions();
  return (
    <Page
      footer={
        <>
          <Button
            title="Review skipped questions"
            onPress={() => open(remaining[0])}
          />
          <Tap onPress={finish}>
            <Label center bold tone="forest">
              Finish practice
            </Label>
          </Tap>
        </>
      }
    >
      <PracticeHeader time={time} />
      <Image
        accessible={false}
        resizeMode="contain"
        source={require("../../../assets/skipped.png")}
        className="self-center"
        style={{
          width: Math.min(width - 56, 310),
          height: Math.max(80, Math.min(height - 550, 200)),
        }}
      />
      <View className="gap-1">
        <Label center bold size={26}>
          {remaining.length} {remaining.length === 1 ? "question" : "questions"}{" "}
          left
        </Label>
        <Label center tone="muted">
          Pick up where you left off.
        </Label>
      </View>
      <View className="gap-2">
        {remaining.map((i) => (
          <Tap
            key={i}
            label={`Review question ${i + 1} · ${questions[i].topic}`}
            onPress={() => open(i)}
            className="flex-row gap-3 items-center rounded-2xl bg-white border border-border p-3"
          >
            <View className="rounded-full w-10 h-10 bg-yellow justify-center">
              <Label bold center>
                {i + 1}
              </Label>
            </View>
            <View className="flex-1">
              <Label bold>{questions[i].topic}</Label>
              <Label size={14} tone="muted">
                Skipped
              </Label>
            </View>
            <ChevronRight size={20} color={c.muted} />
          </Tap>
        ))}
      </View>
      <Label center size={14} tone="muted">
        If you finish now, unanswered questions count as incorrect.
      </Label>
    </Page>
  );
}
