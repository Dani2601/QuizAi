import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Attempt, saveAttempt } from "../src/data/history";
import { homeStats } from "../src/data/analytics";
import Home from "../src/app/(tabs)/home";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
  router: { navigate: jest.fn(), push: jest.fn() },
}));

test("Home opens quiz creation, the library and a recent lesson", async () => {
  await render(<Home />);
  await fireEvent.press(screen.getByText("Create Quiz"));
  expect(router.navigate).toHaveBeenCalledWith("/create");
  await fireEvent.press(screen.getByText("See all"));
  expect(router.navigate).toHaveBeenCalledWith("/library");
  await fireEvent.press(screen.getByText("Biology — Cell Structure"));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/material",
    params: { id: 0 },
  });
});

beforeEach(async () => {
  await AsyncStorage.clear();
});
afterEach(() => {
  jest.useRealTimers();
});

function attempt(completed: Date, outcomes: Attempt["outcomes"]): Attempt {
  return {
    id: completed.toISOString(),
    completed: completed.getTime(),
    material: 0,
    plan: outcomes.map((_, i) => i + "-0").join(","),
    exam: false,
    minutes: 0,
    elapsed: 10,
    expired: false,
    outcomes,
  };
}

test("Home shows zero attempts and no accuracy before the first answer", async () => {
  await render(<Home />);
  await screen.findByText("—");
  expect(screen.getAllByText("0")).toHaveLength(2);
  expect(screen.getByText(/Finish a quiz/)).toBeTruthy();
});

test("Home combines practice and exam responses and counts a study day once", async () => {
  const today = new Date();
  today.setHours(10);
  await saveAttempt(attempt(today, ["Correct"]));
  today.setHours(15);
  await saveAttempt({
    ...attempt(today, ["Incorrect", "Unanswered", "Correct"]),
    exam: true,
  });
  await render(<Home />);
  await screen.findByText("67%");
  expect(screen.getByText("2")).toBeTruthy();
  expect(screen.getByText("1")).toBeTruthy();
  expect(screen.queryByText(/Finish a quiz/)).toBeNull();
});

test("blank attempts count without affecting accuracy or starting a streak", () => {
  const now = new Date();
  const blank = attempt(now, ["Unanswered"]);
  expect(homeStats([blank], now)).toEqual({
    attempts: 1,
    accuracy: null,
    streak: 0,
  });
  expect(homeStats([attempt(now, ["Incorrect"])], now)).toEqual({
    attempts: 1,
    accuracy: 0,
    streak: 1,
  });
});

test("streak follows consecutive local dates across year boundaries and stops at a gap", () => {
  const now = new Date(2027, 0, 1, 0, 1);
  const days = [
    new Date(2026, 11, 28),
    now,
    new Date(2026, 11, 31, 23, 59),
    new Date(2026, 11, 30),
  ];
  const history = days.map((day) => attempt(day, ["Correct"]));
  expect(homeStats(history, now).streak).toBe(3);
  expect(homeStats(history, new Date(2027, 0, 2)).streak).toBe(3);
  expect(homeStats(history, new Date(2027, 0, 3)).streak).toBe(0);
});

test("Home expires an inactive streak at local midnight while open", async () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2027, 0, 2, 23, 59, 59));
  await saveAttempt(attempt(new Date(2027, 0, 1), ["Correct"]));
  await render(<Home />);
  await screen.findByText("100%");
  expect(screen.getAllByText("1")).toHaveLength(2);
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText("0")).toBeTruthy();
});

test("a read failure offers a retry instead of reporting zero attempts", async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockRejectedValueOnce(new Error("unavailable"));
  await render(<Home />);
  await screen.findByText("Retry loading stats");
  expect(screen.queryByText("0")).toBeNull();
  await fireEvent.press(screen.getByText("Retry loading stats"));
  await screen.findByText("Attempts");
});
