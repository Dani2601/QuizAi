import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import Collections from "../src/app/collections";
import Library from "../src/app/(tabs)/library";
import { loadBookmarks } from "../src/data/bookmarkStore";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
}));

const key = "quizme.practice.bookmarks.v1";
const press = async (text: string) =>
  fireEvent.press(await screen.findByText(text));
const tap = async (label: string | RegExp) =>
  fireEvent.press(await screen.findByLabelText(label));
const name = (text: string) =>
  fireEvent.changeText(screen.getByLabelText("Collection name"), text);
async function create(title: string, ...entries: RegExp[]) {
  await press("New collection");
  await name(title);
  for (const entry of entries) await tap(entry);
  await press("Create collection");
  await screen.findByText(title.trim());
}
beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await AsyncStorage.setItem(key, JSON.stringify(["1:1-0", "0:2-3", "1:1-2"]));
});

test("empty and duplicate names are rejected, and empty collections can be renamed", async () => {
  await AsyncStorage.clear();
  await render(<Collections />);
  await press("New collection");
  await name("   ");
  await press("Create collection");
  expect(screen.getByText("Enter a collection name.")).toBeTruthy();
  await name("  Finals  ");
  await press("Create collection");
  await screen.findByText("Finals");
  expect(screen.queryByText("Practice collection")).toBeNull();
  await press("New collection");
  await name(" finals ");
  await press("Create collection");
  expect(
    screen.getByText("A collection with this name already exists."),
  ).toBeTruthy();
  await press("Cancel");
  await tap("Edit Finals");
  await name("Midterms");
  await press("Save changes");
  await screen.findByText("Midterms");
  expect((await loadBookmarks()).collections).toMatchObject([
    { name: "Midterms", entries: [] },
  ]);
});

test("collections retain their own saved formats and practice order after reopening", async () => {
  const screenOne = await render(<Collections />);
  await create("Finals", /organelle/, /Noli.*Multiple choice/);
  await create("History", /Noli.*Multiple choice/, /Noli.*Identification/);
  await screenOne.unmount();
  await render(<Collections />);
  await tap("Practice Finals");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/saved-practice",
    params: { entries: "1:1-0,0:2-3" },
  });
  await tap("Edit Finals");
  await tap(/Noli.*Multiple choice/);
  await press("Save changes");
  await screen.findByText("1 question");
  expect(
    (await loadBookmarks()).collections.map((group) => group.entries),
  ).toEqual([["1:1-0", "1:1-2"], ["0:2-3"]]);
});

test("deleting a collection requires confirmation and leaves bookmarks and history alone", async () => {
  await AsyncStorage.setItem("quizme.history.v1", "[]");
  await render(<Collections />);
  await create("Review", /organelle/);
  await tap("Delete Review");
  await press("Cancel");
  expect((await loadBookmarks()).collections).toHaveLength(1);
  await tap("Delete Review");
  await press("Delete collection");
  await screen.findByText("No collections yet");
  expect(await loadBookmarks()).toEqual({
    saved: ["1:1-0", "0:2-3", "1:1-2"],
    collections: [],
  });
  expect(await AsyncStorage.getItem("quizme.history.v1")).toBe("[]");
});

test("removing a bookmark clears its memberships without touching other formats", async () => {
  const page = await render(<Collections />);
  await create("Finals", /Noli.*Multiple choice/);
  await create("History", /Noli.*Multiple choice/, /Noli.*Identification/);
  await page.unmount();
  await render(<Library />);
  await press("Saved Questions");
  await press("Collections (2)");
  expect(router.push).toHaveBeenCalledWith("/collections");
  await tap(/Remove bookmark.*Noli.*Multiple choice/);
  await press("Remove");
  await screen.findByText("2 saved questions");
  expect(
    (await loadBookmarks()).collections.map((group) => group.entries),
  ).toEqual([["1:1-2"], []]);
});

test("a failed save keeps the draft and legacy bookmarks for retry", async () => {
  await render(<Collections />);
  await press("New collection");
  await name("Test");
  await tap(/organelle/);
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("full"));
  await press("Create collection");
  await screen.findByText(/Couldn’t update collections/);
  expect((await loadBookmarks()).collections).toHaveLength(0);
  await press("Create collection");
  await screen.findByText("Test");
  expect((await loadBookmarks()).collections[0].entries).toEqual(["0:2-3"]);
});
