import { useProfile } from "../data/profile";
import { useEffect, useState } from "react";
import { Switch, View } from "react-native";
import { Circle, CircleCheck, Layers, Shuffle } from "lucide-react-native";
import { Back, Bar, Button, Label, Page, Tap, c } from "../components/ui";
import { FlashcardReview } from "../components/FlashcardReview";
import { useMaterial } from "../data/useMaterial";
import { shuffle } from "../data/quizPlan";
import {
  type Confidence,
  type DeckFilter,
  deckFor,
  filters,
  loadConfidence,
  saveConfidence,
} from "../data/flashcards";

export default function Flashcards() {
  const { id, material, topics, selected } = useMaterial();
  const [selection, setSelection] = useState(selected);
  const [filter, setFilter] = useState<DeckFilter>("All cards");
  const { profile } = useProfile();
  const [random, setRandom] = useState(profile.shuffleCards);
  const [confidence, setConfidence] = useState<Confidence>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [session, setSession] = useState<{ deck: number[]; round: number }>();
  useEffect(() => {
    let active = true;
    loadConfidence(id)
      .then((data) => {
        if (active) setConfidence(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  if (!confidence)
    return (
      <Page>
        <Back />
        {error ? (
          <>
            <Label tone="error">
              Couldn’t load flashcard ratings on this device.
            </Label>
            <Button
              title="Retry loading"
              onPress={() => {
                setError(false);
                setRetry(retry + 1);
              }}
            />
          </>
        ) : (
          <Label>Loading flashcards…</Label>
        )}
      </Page>
    );

  if (session)
    return (
      <FlashcardReview
        key={session.round}
        deck={session.deck}
        material={material}
        repeat={(deck) => setSession({ deck, round: session.round + 1 })}
        finish={() => setSession(undefined)}
        rate={async (index, value) => {
          const next = { ...confidence, [index]: value };
          await saveConfidence(id, next);
          setConfidence(next);
        }}
      />
    );

  const all = deckFor(material, selection, confidence, "All cards");
  const ready = deckFor(material, selection, confidence, filter);
  const known = all.filter((index) => confidence[index] === "Got it").length;
  const fresh = all.filter((index) => !confidence[index]).length;
  const full = selection.length === topics.length;
  function start() {
    if (random) shuffle(ready);
    setSession({ deck: ready, round: 0 });
  }
  return (
    <Page
      footer={
        ready.length ? (
          <Button
            icon={Layers}
            title={`Start review (${ready.length})`}
            onPress={start}
          />
        ) : (
          <Label center tone="muted">
            {!selection.length
              ? "Choose at least one topic."
              : filter === "New"
                ? "You’ve reviewed every card in this selection."
                : "No cards marked Again or Learning. Try All cards."}
          </Label>
        )
      }
    >
      <Back
        action={
          <Label bold tone="forest" size={14}>
            Sample deck
          </Label>
        }
      />
      <View className="gap-1">
        <Label bold size={26}>
          Flashcards
        </Label>
        <Label tone="muted">{material.title}</Label>
      </View>
      <View className="rounded-panel p-4 gap-3 bg-mint">
        <Label bold size={19}>
          Got it · {known} of {all.length}
        </Label>
        <Bar fraction={all.length ? known / all.length : 0} />
        <Label size={14}>
          {fresh} new · {all.length - known - fresh} need review
        </Label>
      </View>
      <View className="gap-2">
        <View className="flex-row justify-between items-center">
          <Label size={19} bold>
            Topics
          </Label>
          <Tap onPress={() => setSelection(full ? [] : topics)}>
            <Label tone="forest" bold>
              {full ? "Clear all" : "Select all"}
            </Label>
          </Tap>
        </View>
        {topics.map((topic) => {
          const included = selection.includes(topic);
          const Icon = included ? CircleCheck : Circle;
          return (
            <Tap
              key={topic}
              selected={included}
              className={`flex-row rounded-2xl items-center p-3 gap-3 border ${included ? "bg-sage border-forest" : "bg-white border-border"}`}
              onPress={() =>
                setSelection(
                  included
                    ? selection.filter((t) => t !== topic)
                    : [...selection, topic],
                )
              }
            >
              <Icon color={included ? c.forest : c.muted} size={21} />
              <View className="flex-1">
                <Label bold>{topic}</Label>
              </View>
              <Label tone="muted" size={14}>
                {material.questions.filter((q) => q.topic === topic).length}
              </Label>
            </Tap>
          );
        })}
      </View>
      <Label bold size={19}>
        Review
      </Label>
      <View className="flex-row rounded-2xl p-1 bg-sand">
        {filters.map((option) => (
          <Tap
            key={option}
            selected={filter === option}
            onPress={() => setFilter(option)}
            className={`grow justify-center px-1 rounded-xl ${filter === option ? "bg-forest" : ""}`}
          >
            <Label
              center
              bold
              size={14}
              tone={filter === option ? "white" : "ink"}
            >
              {option}
            </Label>
          </Tap>
        ))}
      </View>
      <View className="flex-row items-center gap-2">
        <Shuffle color={c.forest} size={19} />
        <View className="flex-1">
          <Label bold>Shuffle</Label>
        </View>
        <Switch
          accessibilityLabel="Shuffle"
          value={random}
          onValueChange={setRandom}
          trackColor={{ true: c.forest }}
        />
      </View>
      <Label tone="muted" size={14}>
        Your latest rating for each card is saved on this device. Again and
        Learning cards appear in Needs review.
      </Label>
    </Page>
  );
}
