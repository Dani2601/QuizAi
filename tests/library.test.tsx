import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import SavedPractice from "../src/app/saved-practice";
import { practicePlan } from "../src/data/savedQuestions";
import { readSession } from "../src/data/sessionPlan";
import Library from "../src/app/(tabs)/library";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
}));

const key = "quizme.practice.bookmarks.v1";
const press = (text: string) => fireEvent.press(screen.getByText(text));
const tap = (label: string | RegExp) =>
  fireEvent.press(screen.getByLabelText(label));
async function openSaved(entries: string[]) {
  await AsyncStorage.setItem(key, JSON.stringify(entries));
  await render(<Library />);
  await press("Saved Questions");
}
beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

test("empty bookmarks explain where to save and leave material search intact", async () => {
  await render(<Library />);
  await fireEvent.changeText(
    screen.getByLabelText("Search materials"),
    "history",
  );
  await press("Saved Questions");
  await screen.findByText("No saved questions yet");
  await press("Materials");
  expect(screen.getByText("Philippine History")).toBeTruthy();
  expect(screen.queryByText("Biology — Cell Structure")).toBeNull();
});

test("a saved search matches prompt, topic or material and combines with filters", async () => {
  await openSaved(["1:1-0", "0:1-2", "0:2-3", "0:0-0"]);
  const input = await screen.findByLabelText("Search saved questions");
  for (const query of ["ATP", " cell functions ", "BIOLOGY"]) {
    await fireEvent.changeText(input, query);
    expect(screen.getByText(/The organelle responsible/)).toBeTruthy();
  }
  await tap("Clear search");
  await press("Filters");
  await tap("Filter by Biology — Cell Structure");
  await tap("Filter by Medium");
  await tap("Filter by Identification");
  await press("Done");
  expect(screen.getByText("1 of 4 saved questions")).toBeTruthy();
  await fireEvent.press(screen.getByText(/Which process separates/));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: "0", plan: "1-2", mode: "practice" },
  });
  await fireEvent.changeText(input, "ATP");
  expect(screen.getByText("No saved questions match.")).toBeTruthy();
  await press("Clear search and filters");
  expect(screen.getByText("4 saved questions")).toBeTruthy();
});

test("sort uses stored order without changing it and ignores invalid or duplicate entries", async () => {
  const entries = [
    "1:1-0",
    "0:2-3",
    "1:1-0",
    "bad",
    "0:99-0",
    "99:0-0",
    "0:0-0:extra",
  ];
  await openSaved(entries);
  await screen.findByText("2 saved questions");
  const first = () =>
    screen.getAllByLabelText(/^Remove bookmark/)[0].props.accessibilityLabel;
  expect(first()).toMatch(/Noli Me Tangere/);
  await press("Newest first");
  expect(first()).toMatch(/organelle/);
  await press("Oldest first");
  expect(first()).toMatch(/Noli Me Tangere/);
  expect(await AsyncStorage.getItem(key)).toBe(JSON.stringify(entries));
});

test("cancel and confirm removal affect only the selected format and persist on reopening", async () => {
  await openSaved(["0:0-0", "0:0-2"]);
  await screen.findByText("2 saved questions");
  await tap(/Remove bookmark.*Multiple choice/);
  await press("Cancel");
  expect(await AsyncStorage.getItem(key)).toBe('["0:0-0","0:0-2"]');
  await tap(/Remove bookmark.*Multiple choice/);
  await press("Remove");
  await screen.findByText("1 saved question");
  expect(router.push).not.toHaveBeenCalled();
  await press("Materials");
  await press("Saved Questions");
  await screen.findByText("1 saved question");
  expect(screen.getByText(/Cell Structure · Identification/)).toBeTruthy();
  await tap(/Remove bookmark.*Identification/);
  await press("Remove");
  await screen.findByText("No saved questions yet");
  expect(await AsyncStorage.getItem(key)).toBe("[]");
});

test("failed reads can be retried and failed removals keep the saved card", async () => {
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error("offline"));
  await openSaved(["1:0-0"]);
  await fireEvent.press(await screen.findByText("Retry loading bookmarks"));
  await screen.findByText("1 saved question");
  await tap(/Remove bookmark/);
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("full"));
  await press("Remove");
  await screen.findByText(/Couldn’t update bookmarks/);
  expect(await AsyncStorage.getItem(key)).toBe('["1:0-0"]');
  await press("Remove");
  await screen.findByText("No saved questions yet");
});

test("practice setup receives matching bookmarks in display order", async () => {
  await openSaved(["0:1-0", "1:0-0", "0:2-3"]);
  await fireEvent.changeText(
    await screen.findByLabelText("Search saved questions"),
    "biology",
  );
  await press("Newest first");
  await press("Practice matching questions");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/saved-practice",
    params: { entries: "0:2-3,0:1-0" },
  });
});

test("setup defaults to all, allows individual selection and rejects invalid counts", async () => {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ entries: "0:1-0,1:1-2,0:2-3" });
  await render(<SavedPractice />);
  expect(screen.getByText("Start practice (3)")).toBeTruthy();
  await press("Clear all");
  expect(screen.queryByText(/^Start practice/)).toBeNull();
  await press("Select all");
  await tap(/Which process separates/);
  expect(screen.getByText("Start practice (2)")).toBeTruthy();
  const field = screen.getByLabelText("Question count");
  for (const value of ["0", "3", "1.5", ""]) {
    await fireEvent.changeText(field, value);
    expect(screen.queryByText(/^Start practice/)).toBeNull();
  }
  await fireEvent.changeText(field, "1");
  await press("Start practice (1)");
  expect(router.replace).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: "saved", mode: "practice", plan: "1:1-2" },
  });
});

test("shuffle samples without replacement and preserves original order for retries", () => {
  const entries = ["0:1-0", "1:1-2", "0:1-3"];
  const random = jest.spyOn(Math, "random").mockReturnValue(0);
  try {
    expect(practicePlan(entries, 2, true)).toBe("1:1-2,0:1-3");
    expect(practicePlan(entries, 3, false)).toBe("0:1-0,1:1-2,0:1-3");
  } finally {
    random.mockRestore();
  }
});

test("mixed plans allow different saved formats but reject duplicates and unknown sources", () => {
  expect(readSession("saved", "0:1-0,0:1-3").map((q) => q.format)).toEqual([
    "Multiple choice",
    "Fill in the blanks",
  ]);
  for (const plan of ["0:1-0,0:1-0", "0:1-0,99:0-0", "0:1-4", ""]) {
    expect(readSession("saved", plan)).toEqual([]);
  }
});
