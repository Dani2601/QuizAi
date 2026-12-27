import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { needsReview, recommend } from "../src/data/recommendations";
import Progress from "../src/app/(tabs)/progress";
import { Attempt, saveAttempt } from "../src/data/history";
import { accuracy, progressStats } from "../src/data/progress";
import { homeStats } from "../src/data/analytics";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
}));

const now = new Date(2027, 0, 2, 12);
function attempt(
  ago: number,
  outcomes: Attempt["outcomes"],
  hour = 0,
): Attempt {
  const completed = new Date(2027, 0, 2 - ago, hour, 0).getTime();
  return {
    id: String(completed),
    completed,
    material: 0,
    plan: outcomes.map((_, i) => i + "-0").join(","),
    outcomes,
    minutes: 0,
    elapsed: 30,
    exam: false,
    expired: false,
  };
}

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  jest.useFakeTimers();
  jest.setSystemTime(now);
});
afterEach(() => {
  jest.useRealTimers();
});

test("weekly stats pool answered questions and compare the previous seven local dates", () => {
  const stats = progressStats(
    [
      attempt(0, ["Incorrect", "Correct", "Unanswered"]),
      attempt(6, ["Correct"]),
      attempt(6, ["Correct"], 23),
      attempt(7, ["Incorrect"]),
      attempt(13, ["Correct"]),
      attempt(14, ["Correct"]),
    ],
    "7 days",
    now,
  );
  expect(stats.total).toEqual({
    attempts: 3,
    elapsed: 90,
    correct: 3,
    answered: 4,
    blanks: 1,
  });
  expect(stats.activeDays).toBe(2);
  expect(stats.change).toBe(25);
  expect(stats.buckets.map((b) => b.attempts)).toEqual([2, 0, 0, 0, 0, 0, 1]);
  expect(stats.topics.map((topic) => [topic.name, accuracy(topic)])).toEqual([
    ["Cell Structure", 67],
    ["Cell Division", 100],
    ["Cell Functions", null],
  ]);
});

test("30 days groups six five-day intervals and excludes older attempts", () => {
  const attempts = [0, 4, 5, 29, 30].map((day) => attempt(day, ["Incorrect"]));
  const stats = progressStats(attempts, "30 days", now);
  expect(stats.buckets.map((b) => b.attempts)).toEqual([1, 0, 0, 0, 1, 2]);
  expect(stats.change).toBe(0);
  expect(accuracy(stats.buckets[0])).toBe(0);
  expect(accuracy(stats.buckets[1])).toBeNull();
});

test("all time includes older history and maps shuffled question formats to their topics", () => {
  const items = [
    attempt(0, ["Correct"]),
    { ...attempt(400, ["Correct", "Incorrect"]), plan: "2-3,0-1", exam: true },
  ];
  const stats = progressStats(items, "All time", now);
  expect(stats.total.attempts).toBe(2);
  expect(stats.change).toBeNull();
  expect(accuracy(stats.total)).toBe(homeStats(items, now).accuracy);
  expect(stats.topics.map((topic) => [topic.name, accuracy(topic)])).toEqual([
    ["Cell Structure", 50],
    ["Cell Functions", 100],
  ]);
  expect(stats.buckets.reduce((count, b) => count + b.attempts, 0)).toBe(2);
});

test("a blank timeout counts toward attempts and time but not active days or accuracy", () => {
  const stats = progressStats(
    [
      { ...attempt(0, ["Unanswered"]), expired: true },
      attempt(7, ["Incorrect"]),
    ],
    "7 days",
    now,
  );
  expect(stats.total.attempts).toBe(1);
  expect(stats.activeDays).toBe(0);
  expect(stats.change).toBeNull();
  expect(accuracy(stats.total)).toBeNull();
});

test("switching ranges and activity metrics keeps full history accessible", async () => {
  await saveAttempt(attempt(9, ["Correct"]));
  await saveAttempt(attempt(50, ["Incorrect"]));
  await render(<Progress />);
  await screen.findByText("No attempts in the last 7 days");
  expect(screen.getByText("Saved on this device · 2 attempts")).toBeTruthy();
  await fireEvent.press(screen.getByText("30 days"));
  expect(screen.getByText("1 correct · 0 incorrect · 0 blank")).toBeTruthy();
  await fireEvent.press(screen.getByText("Accuracy"));
  expect(
    screen.getByText("A dash means no questions were answered."),
  ).toBeTruthy();
  await fireEvent.press(screen.getByText("All time"));
  expect(screen.getByText("1 correct · 1 incorrect · 0 blank")).toBeTruthy();
  await fireEvent.press(screen.getByText("Clear history"));
  await fireEvent.press(screen.getByText("Delete all attempts"));
  await screen.findByText("No attempts yet");
  expect(screen.queryByText("Study activity")).toBeNull();
});

const topic = {
  name: "Cell Structure",
  material: 0,
  correct: 0,
  answered: 0,
  blanks: 0,
};

test("review requires three answers and excludes blanks and exactly 70 percent", () => {
  expect(needsReview({ ...topic, answered: 2, blanks: 8 })).toBe(false);
  expect(needsReview({ ...topic, answered: 3, correct: 2 })).toBe(true);
  expect(needsReview({ ...topic, answered: 10, correct: 7 })).toBe(false);
  expect(recommend([])).toBeNull();
});

test("lowest eligible accuracy wins, then the larger sample, without changing topic order", () => {
  const smaller = { ...topic, answered: 3, correct: 1 };
  const larger = { ...topic, name: "Cell Functions", answered: 6, correct: 2 };
  const recent = { ...topic, name: "Cell Division", answered: 1 };
  const list = [recent, smaller, larger];
  expect(recommend(list)?.topic).toBe(larger);
  expect(list[0]).toBe(recent);
  expect(
    recommend([...list, { ...topic, answered: 4, correct: 1 }])?.topic.correct,
  ).toBe(1);
  expect(
    recommend([...list, { ...topic, answered: 4, correct: 1 }])?.topic.answered,
  ).toBe(4);
});

test("short histories and blank attempts suggest practice without labeling a weakness", () => {
  expect(recommend([{ ...topic, blanks: 2 }])?.reason).toContain(
    "2 questions blank",
  );
  expect(recommend([{ ...topic, answered: 1 }])?.mode).toBe("practice");
  expect(recommend([{ ...topic, answered: 2, correct: 2 }])?.mode).toBe(
    "practice",
  );
  expect(
    recommend([{ ...topic, answered: 3, correct: 3, blanks: 1 }])?.mode,
  ).toBe("practice");
});

test("the selected range changes the recommendation and opens the matching material and topic", async () => {
  await saveAttempt({
    ...attempt(10, ["Incorrect", "Incorrect", "Incorrect"]),
    material: 1,
    plan: "1-1,4-2,5-0",
  });
  await saveAttempt({
    ...attempt(1, ["Correct", "Correct", "Correct"]),
    plan: "0-0,1-1,2-2",
  });
  await render(<Progress />);
  await screen.findByText("Keep practicing");
  expect(screen.queryByText("Review Literature")).toBeNull();
  await fireEvent.press(screen.getByText("30 days"));
  expect(screen.getByText("Focus your practice")).toBeTruthy();
  await fireEvent.press(screen.getByText("Practice this topic"));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/configure",
    params: { id: 1, mode: "practice", topics: "1" },
  });
  await fireEvent.press(screen.getByText("Review Literature"));
  expect(router.push).toHaveBeenCalledTimes(2);
  await fireEvent.press(screen.getByText("Clear history"));
  await fireEvent.press(screen.getByText("Delete all attempts"));
  await screen.findByText("No attempts yet");
  expect(screen.queryByText("Practice this topic")).toBeNull();
});

test("a perfect topic with enough evidence offers exam setup without recording a new attempt", async () => {
  for (let day = 0; day < 3; day++)
    await saveAttempt({ ...attempt(day, ["Correct"]), plan: "2-3" });
  await render(<Progress />);
  await fireEvent.press(await screen.findByText("Set up exam"));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/configure",
    params: { id: 0, mode: "exam", topics: "2" },
  });
  expect(screen.getByText("Saved on this device · 3 attempts")).toBeTruthy();
});
