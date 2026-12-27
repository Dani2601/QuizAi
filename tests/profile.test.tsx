import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import Profile from "../src/app/(tabs)/profile";
import Home from "../src/app/(tabs)/home";
import Settings from "../src/app/settings";
import Configure from "../src/app/configure";
import Flashcards from "../src/app/flashcards";
import { ProfileProvider, initialProfile } from "../src/data/profile";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: jest.fn(),
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
}));
const params = jest.mocked(useLocalSearchParams);
const press = async (text: string) =>
  fireEvent.press(await screen.findByText(text));
const fill = async (label: string, text: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), text);
const key = "quizme.profile.v1";
const show = (child: React.ReactNode) =>
  render(<ProfileProvider>{child}</ProfileProvider>);
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  params.mockReturnValue({});
});

test("profile links to both editors and personalizes Home after reload", async () => {
  const editor = await show(<Settings />);
  await fill("Full name", "   ");
  await press("Save changes");
  expect(await screen.findByText("Enter a name.")).toBeTruthy();
  expect(await AsyncStorage.getItem(key)).toBeNull();
  await fill("Full name", "  Mia Cruz ");
  await fill("Preferred subjects", "Biology, history");
  await fill("Learning goal", "Pass finals");
  await press("College");
  await fireEvent.press(screen.getByLabelText("Notes avatar"));
  await press("Save changes");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  await editor.unmount();
  const profile = await show(<Profile />);
  for (const text of ["Mia Cruz", "College", "Biology, history", "Pass finals"])
    expect(await screen.findByText(text)).toBeTruthy();
  expect(JSON.parse((await AsyncStorage.getItem(key))!).avatar).toBe("Notes");
  await press("Edit profile");
  expect(router.push).toHaveBeenCalledWith("/settings");
  await press("Study preferences");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/settings",
    params: { section: "study" },
  });
  await profile.unmount();
  await show(<Home />);
  expect(await screen.findByText("Hi, Mia!")).toBeTruthy();
});

test("saved preferences seed new exams and flashcards without changing saved values for shorter topics", async () => {
  params.mockReturnValue({ section: "study" });
  const editor = await show(<Settings />);
  await press("20");
  await press("Easy");
  for (const label of ["Timer · 10 minutes", "Shuffle flashcards"])
    await fireEvent(screen.getByLabelText(label), "valueChange", true);
  await fireEvent(
    screen.getByLabelText("Shuffle questions"),
    "valueChange",
    false,
  );
  await press("Save changes");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  await editor.unmount();
  params.mockReturnValue({ mode: "exam", id: "0", topics: "0" });
  const exam = await show(<Configure />);
  await press("Continue");
  expect(await screen.findByText("Exam settings")).toBeTruthy();
  expect(screen.getByLabelText("Minutes").props.value).toBe("10");
  expect(screen.getByLabelText("Shuffle questions").props.value).toBe(false);
  expect(
    Number(screen.getByLabelText("Custom question count").props.value),
  ).toBeLessThan(6);
  expect(JSON.parse((await AsyncStorage.getItem(key))!).count).toBe("20");
  await exam.unmount();
  await show(<Flashcards />);
  expect((await screen.findByLabelText("Shuffle")).props.value).toBe(true);
});

test("restoring study defaults only takes effect on save and preserves the profile", async () => {
  await AsyncStorage.setItem(
    key,
    JSON.stringify({ ...initialProfile, name: "Mia", count: "15" }),
  );
  params.mockReturnValue({ section: "study" });
  await show(<Settings />);
  await press("Restore study defaults");
  expect(JSON.parse((await AsyncStorage.getItem(key))!).count).toBe("15");
  await press("Save changes");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual({
    ...initialProfile,
    name: "Mia",
  });
});

test("profile reset requires confirmation and leaves unrelated data alone", async () => {
  await AsyncStorage.setItem(
    key,
    JSON.stringify({ ...initialProfile, name: "Mia", timed: true }),
  );
  const keys = [
    "quizme.history.v1",
    "quizme.flashcards.v1.0",
    "quizme.practice.bookmarks.v1",
  ];
  for (const k of keys) await AsyncStorage.setItem(k, "unchanged");
  await show(<Profile />);
  await press("Reset profile");
  await press("Cancel");
  expect(screen.getByText("Mia")).toBeTruthy();
  await press("Reset profile");
  await press("Confirm reset");
  expect(await screen.findByText("Daniel")).toBeTruthy();
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual(
    initialProfile,
  );
  for (const k of keys) expect(await AsyncStorage.getItem(k)).toBe("unchanged");
});

test("failed load and save can be retried without losing stored details", async () => {
  await AsyncStorage.setItem(
    key,
    JSON.stringify({ ...initialProfile, name: "Mia" }),
  );
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(Error("read"));
  await show(<Settings />);
  await press("Retry loading");
  expect((await screen.findByLabelText("Full name")).props.value).toBe("Mia");
  await fill("Full name", "Kai");
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(Error("write"));
  await press("Save changes");
  expect(
    await screen.findByText("Couldn’t save on this device. Try again."),
  ).toBeTruthy();
  expect(router.back).not.toHaveBeenCalled();
  expect(JSON.parse((await AsyncStorage.getItem(key))!).name).toBe("Mia");
  await press("Save changes");
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(JSON.parse((await AsyncStorage.getItem(key))!).name).toBe("Kai");
});
