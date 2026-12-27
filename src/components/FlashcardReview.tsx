import { useRef, useState } from "react";
import { View } from "react-native";
import { CircleCheck, RotateCcw, X } from "lucide-react-native";
import { Bar, Button, IconButton, Label, Page, Tap, c } from "./ui";
import type { Material } from "../data/materials";
import { ratings, type Rating } from "../data/flashcards";

const colors = ["bg-coral", "bg-yellow", "bg-mint"] as const;

export function FlashcardReview({
  material,
  deck,
  rate,
  repeat,
  finish,
}: {
  material: Material;
  deck: number[];
  rate: (index: number, rating: Rating) => Promise<void>;
  repeat: (deck: number[]) => void;
  finish: () => void;
}) {
  const [responses, setResponses] = useState<Rating[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);
  const position = responses.length;
  const index = deck[position];
  const card = material.questions[index];

  async function answer(value: Rating) {
    if (!revealed || saving.current) return;
    saving.current = true;
    try {
      await rate(index, value);
      setRevealed(false);
      setFailed(false);
      setResponses([...responses, value]);
    } catch {
      setFailed(true);
    } finally {
      saving.current = false;
    }
  }
  if (!card) {
    const review = deck.filter((_, i) => responses[i] !== "Got it");
    return (
      <Page
        key="done"
        footer={<Button title="Back to deck" onPress={finish} />}
      >
        <View className="rounded-panel bg-mint items-center p-6 gap-3">
          <CircleCheck size={44} color={c.forest} />
          <Label size={26} center bold>
            Review complete!
          </Label>
          <Label center>
            {position} {position === 1 ? "card" : "cards"} reviewed ·{" "}
            {material.title}
          </Label>
        </View>
        <Label bold size={20}>
          Your confidence
        </Label>
        {ratings.map((value, i) => (
          <View
            key={value}
            className={`rounded-card p-4 flex-row justify-between items-center ${colors[i]}`}
          >
            <Label bold>{value}</Label>
            <Label size={20} bold>
              {responses.filter((r) => r === value).length}
            </Label>
          </View>
        ))}
        {review.length > 0 && (
          <Button
            title={`Review again (${review.length})`}
            icon={RotateCcw}
            onPress={() => repeat(review)}
          />
        )}
        <Tap onPress={() => repeat(deck)}>
          <Label center bold tone="forest">
            Repeat all cards
          </Label>
        </Tap>
      </Page>
    );
  }
  return (
    <Page
      key={position}
      footer={
        revealed ? (
          <>
            {failed && (
              <Label center tone="error" size={14}>
                Couldn’t save your rating. Tap a rating to retry.
              </Label>
            )}
            <Label center bold>
              How well did you know it?
            </Label>
            <View className="flex-row gap-2">
              {ratings.map((value, i) => (
                <Tap
                  key={value}
                  className={`flex-1 rounded-2xl justify-center py-4 px-1 ${colors[i]}`}
                  onPress={() => answer(value)}
                >
                  <Label bold center size={14}>
                    {value}
                  </Label>
                </Tap>
              ))}
            </View>
          </>
        ) : (
          <Button title="Show answer" onPress={() => setRevealed(true)} />
        )
      }
    >
      <View className="flex-row items-center justify-between">
        <Label bold size={19}>
          Card {position + 1} of {deck.length}
        </Label>
        <IconButton label="End review" icon={X} onPress={finish} />
      </View>
      <Bar fraction={(position + 1) / deck.length} />
      <Label center tone="muted" size={14}>
        {material.title}
      </Label>
      <Tap
        label={revealed ? "Flip to question" : "Flip to answer"}
        onPress={() => setRevealed(!revealed)}
        className={`rounded-panel border border-border p-6 min-h-[310px] gap-5 justify-between ${revealed ? "bg-sage" : "bg-white"}`}
      >
        <View className="self-center bg-yellow rounded-full px-3 py-1">
          <Label center bold size={14}>
            {card.topic}
          </Label>
        </View>
        <View className="gap-3">
          <Label bold center size={24}>
            {revealed ? card.options[card.correct] : card.prompt}
          </Label>
          {revealed && (
            <Label center tone="muted">
              {card.explanation}
            </Label>
          )}
        </View>
        <View className="flex-row justify-center items-center gap-2">
          <RotateCcw size={16} color={c.forest} />
          <Label center size={14} tone="forest">
            {revealed ? "Tap to see question" : "Tap to flip"}
          </Label>
        </View>
      </Tap>
      {!revealed && (
        <Label center tone="muted" size={14}>
          Try to recall the answer before flipping.
        </Label>
      )}
    </Page>
  );
}
