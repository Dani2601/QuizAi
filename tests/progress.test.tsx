import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Progress from "../src/app/(tabs)/progress";
import { Attempt, saveAttempt } from "../src/data/history";
import { accuracy, progressStats } from "../src/data/progress";
import { homeStats } from "../src/data/analytics";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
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
  expect(
    stats.topics.map(([name, counts]) => [name, accuracy(counts)]),
  ).toEqual([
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
  expect(
    stats.topics.map(([name, counts]) => [name, accuracy(counts)]),
  ).toEqual([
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
