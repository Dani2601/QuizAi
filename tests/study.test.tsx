import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import Details from "../src/app/material";
import Summary from "../src/app/summary";
import Flashcards from "../src/app/flashcards";
import { materials, materialTopics } from "../src/data/materials";
import { deckFor, loadConfidence } from "../src/data/flashcards";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));

const params = jest.mocked(useLocalSearchParams);
const press = async (text: string) =>
  fireEvent.press(await screen.findByText(text));
const tap = async (label: string) =>
  fireEvent.press(await screen.findByLabelText(label));
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  params.mockReturnValue({ id: "0" });
});

test("both tools open the selected sample without sending material text", async () => {
  params.mockReturnValue({ id: "1" });
  await render(<Details />);
  await press("Summary");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/summary",
    params: { id: 1 },
  });
  await press("Flashcards");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/flashcards",
    params: { id: 1 },
  });
});

test("each material has summaries and a flashcard for every sample question", () => {
  for (const material of materials) {
    const topics = materialTopics(material);
    for (const topic of topics) expect(material.summaries[topic]).toBeTruthy();
    const deck = deckFor(material, topics, {}, "All cards");
    expect(deck).toHaveLength(material.questions.length);
    for (const i of deck) {
      const q = material.questions[i];
      expect(q.options[q.correct]).toBeTruthy();
      expect(q.explanation).toBeTruthy();
    }
  }
});

test("expand concepts and review a single topic or the whole material", async () => {
  params.mockReturnValue({ id: "1" });
  await render(<Summary />);
  expect(screen.queryByText("José Rizal")).toBeNull();
  await tap("Show concepts for Literature");
  expect(screen.getByText("José Rizal")).toBeTruthy();
  await tap("Hide concepts for Literature");
  expect(screen.queryByText("José Rizal")).toBeNull();
  await tap("Review Literature flashcards");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/flashcards",
    params: { id: 1, topics: "1" },
  });
  await press("Review flashcards");
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/flashcards",
    params: { id: 1 },
  });
});

test("deck selection prevents empty reviews and supports shuffle", async () => {
  await render(<Flashcards />);
  await press("Clear all");
  expect(screen.getByText("Choose at least one topic.")).toBeTruthy();
  await press("Cell Structure");
  await press("Needs review");
  expect(screen.queryByText(/^Start review/)).toBeNull();
  await press("New");
  await fireEvent(screen.getByLabelText("Shuffle"), "valueChange", true);
  await press("Start review (6)");
  expect(screen.getByText("Card 1 of 6")).toBeTruthy();
  await tap("End review");
  expect(screen.getByText("6 new · 0 need review")).toBeTruthy();
});

test("answers stay hidden until flipped, ratings persist by material and leave quiz history alone", async () => {
  params.mockReturnValue({ id: "0", topics: "0" });
  const first = await render(<Flashcards />);
  await press("Start review (6)");
  expect(screen.queryByText("Nucleus")).toBeNull();
  expect(screen.queryByText("Got it")).toBeNull();
  await tap("Flip to answer");
  expect(screen.getByText("Nucleus")).toBeTruthy();
  expect(screen.getByText(/^The nucleus holds/)).toBeTruthy();
  await tap("Flip to question");
  expect(screen.queryByText("Nucleus")).toBeNull();
  await press("Show answer");
  await press("Learning");
  await press("Show answer");
  await press("Got it");
  await first.unmount();
  expect(await loadConfidence(0)).toEqual({ 0: "Learning", 4: "Got it" });
  expect(await loadConfidence(1)).toEqual({});
  expect(await AsyncStorage.getItem("quizme.history.v1")).toBeNull();
  await render(<Flashcards />);
  await screen.findByText("Got it · 1 of 6");
  await press("New");
  expect(screen.getByText("Start review (4)")).toBeTruthy();
  await press("Needs review");
  await press("Start review (1)");
  expect(screen.getByText(materials[0].questions[0].prompt)).toBeTruthy();
});

test("review results support a focused second round and update previous ratings", async () => {
  params.mockReturnValue({ id: "0", topics: "0" });
  await render(<Flashcards />);
  await press("Start review (6)");
  for (const rating of [
    "Again",
    "Learning",
    "Got it",
    "Got it",
    "Got it",
    "Got it",
  ]) {
    await press("Show answer");
    await press(rating);
  }
  await press("Review again (2)");
  expect(screen.getByText("Card 1 of 2")).toBeTruthy();
  for (let i = 0; i < 2; i++) {
    await press("Show answer");
    await press("Got it");
  }
  await screen.findByText("Review complete!");
  expect(screen.queryByText(/^Review again/)).toBeNull();
  await press("Back to deck");
  expect(screen.getByText("Got it · 6 of 6")).toBeTruthy();
  await press("New");
  expect(screen.getByText(/reviewed every card/)).toBeTruthy();
});

test("read and write failures can be retried without skipping a card", async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockRejectedValueOnce(new Error("unavailable"));
  await render(<Flashcards />);
  await press("Retry loading");
  await press("Start review (20)");
  await press("Show answer");
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("full"));
  await press("Again");
  await screen.findByText(/Couldn’t save your rating/);
  expect(screen.getByText("Card 1 of 20")).toBeTruthy();
  await press("Again");
  await screen.findByText("Card 2 of 20");
  expect(await loadConfidence(0)).toEqual({ 0: "Again" });
});
