import { act, fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import Configure from "../src/app/configure";
import Quiz from "../src/app/quiz";
import Details from "../src/app/material";
import Library from "../src/app/(tabs)/library";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  useFocusEffect: (effect: () => void) =>
    require("react").useEffect(effect, [effect]),
  usePreventRemove: () => jest.fn(),
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: jest.fn(),
}));

afterEach(() => {
  jest.useRealTimers();
});
const finish = async () =>
  act(async () => {
    jest.advanceTimersByTime(5000);
  });
const params = jest.mocked(useLocalSearchParams);
const press = (text: string) => fireEvent.press(screen.getByText(text));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  params.mockReturnValue({ id: "0" });
});

test("requires a topic and starts an exam with only the selected topic", async () => {
  jest.useFakeTimers();
  await render(<Configure />);
  await press("Exam");
  await press("Cell Structure");
  await press("Cell Functions");
  await press("Cell Division");
  expect(screen.queryByText(/^Start Exam/)).toBeNull();
  expect(screen.getByText("Select a topic to continue.")).toBeTruthy();
  await press("Cell Division");
  await press("Continue");
  await press("Custom");
  await fireEvent.changeText(
    screen.getByLabelText("Custom question count"),
    "1",
  );
  await press("Generate exam");
  await finish();
  await press("Start exam");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: {
      id: 0,
      mode: "exam",
      topics: "1",
      plan: expect.stringMatching(/^\d+-0$/),
    },
  });
});

test("practice locks the answer, explains it and resets on retry", async () => {
  params.mockReturnValue({ topics: "1", plan: "1-0" });
  await render(<Quiz />);
  expect(screen.queryByText("View Results")).toBeNull();
  await press("Osmosis");
  await press("Mitosis");
  expect(screen.getByText("Not quite")).toBeTruthy();
  expect(screen.getByText(/^During mitosis/)).toBeTruthy();
  await press("Hide explanation");
  expect(screen.queryByText(/^During mitosis/)).toBeNull();
  await press("View explanation");
  await press("View Results");
  expect(screen.getByText("0%")).toBeTruthy();
  await press("Try Again");
  expect(screen.queryByText("Not quite")).toBeNull();
  expect(screen.queryByText("View Results")).toBeNull();
  await press("Mitosis");
  expect(screen.getByText("Correct!")).toBeTruthy();
});

test("exam hides feedback, accepts a revised answer and scores on submission", async () => {
  params.mockReturnValue({ topics: "0", mode: "exam", plan: "0-0,4-0" });
  await render(<Quiz />);
  await press("Ribosome");
  expect(screen.queryByText("Not quite")).toBeNull();
  await press("Nucleus");
  expect(screen.queryByText("Correct!")).toBeNull();
  expect(screen.queryByText("View explanation")).toBeNull();
  await press("Next Question");
  await press("Cytoplasm");
  expect(screen.queryByText("50%")).toBeNull();
  await press("Submit Exam");
  expect(screen.getByText("50%")).toBeTruthy();
  expect(screen.getByText("1 of 2 correct")).toBeTruthy();
  expect(screen.getByText("Your answer · Cytoplasm")).toBeTruthy();
});

test("a material topic opens practice setup with only that topic selected", async () => {
  const details = await render(<Details />);
  await press("Cell Division");
  const topicParams = { id: 0, mode: "practice", topics: "1" };
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/configure",
    params: topicParams,
  });
  await details.unmount();
  params.mockReturnValue({ ...topicParams, id: "0" });
  jest.useFakeTimers();
  await render(<Configure />);
  await press("Continue");
  await press("Generate quiz");
  await finish();
  await press("Start quiz");
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/quiz",
    params: { ...topicParams, plan: expect.any(String) },
  });
});

test("default mixed settings survive cancel, edit and regeneration", async () => {
  jest.useFakeTimers();
  await render(<Configure />);
  await press("Clear all");
  expect(screen.queryByText("Continue")).toBeNull();
  await press("Select all");
  await press("Continue");
  await press("10");
  await press("Multiple choice");
  expect(screen.getByText("Select a question type.")).toBeTruthy();
  await press("Identification");
  await fireEvent(screen.getByLabelText("Timer"), "valueChange", true);
  await fireEvent.changeText(screen.getByLabelText("Minutes"), "0");
  expect(screen.queryByText("Generate quiz")).toBeNull();
  await fireEvent.changeText(screen.getByLabelText("Minutes"), "2");
  await press("Generate quiz");
  await press("Cancel");
  await finish();
  expect(screen.getByDisplayValue("2")).toBeTruthy();
  await press("Generate quiz");
  await finish();
  expect(screen.getByText("3 easy · 5 medium · 2 hard")).toBeTruthy();
  await press("Edit settings");
  await press("Generate quiz");
  await finish();
  await press("Start quiz");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: expect.objectContaining({
      minutes: 2,
      plan: expect.stringContaining("-2"),
    }),
  });
});

test("typed answers are checked explicitly and reviewed with true or false", async () => {
  params.mockReturnValue({ plan: "0-2,1-1,2-3" });
  await render(<Quiz />);
  await fireEvent.changeText(
    screen.getByLabelText("Your answer"),
    "  nucleus ",
  );
  await press("Check answer");
  expect(screen.getByText("Correct!")).toBeTruthy();
  await press("Next Question");
  await press("False");
  await press("Next Question");
  expect(screen.getByText(/___/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Your answer"), "plant");
  await press("Check answer");
  await press("View Results");
  expect(screen.getByText("2 of 3 correct")).toBeTruthy();
  expect(screen.getByText("Your answer · plant")).toBeTruthy();
});

test("timer expiry scores the latest exam draft, leaves blanks unanswered and resets on retry", async () => {
  jest.useFakeTimers();
  params.mockReturnValue({ plan: "0-2,1-0", minutes: "1", mode: "exam" });
  await render(<Quiz />);
  await fireEvent.changeText(screen.getByLabelText("Your answer"), "nucleus");
  expect(screen.queryByText("Correct!")).toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(60000);
  });
  expect(screen.getByText("1 of 2 correct")).toBeTruthy();
  expect(screen.getByText("Your answer · Unanswered")).toBeTruthy();
  await press("Try Again");
  expect(screen.getByText("1:00")).toBeTruthy();
});

test("skipped drafts survive out-of-order review without losing later answers", async () => {
  params.mockReturnValue({ plan: "0-2,1-0,2-3" });
  await render(<Quiz />);
  await fireEvent.changeText(screen.getByLabelText("Your answer"), "Nucleus");
  await press("Skip for now");
  await press("Mitosis");
  await press("Next Question");
  await press("Skip for now");
  expect(screen.getByText("2 questions left")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(/Review question 3/));
  await fireEvent.changeText(
    screen.getByLabelText("Your answer"),
    "mitochondria",
  );
  await press("Check answer");
  await press("Review skipped questions");
  expect(screen.getByText("1 question left")).toBeTruthy();
  await press("Review skipped questions");
  expect(screen.getByDisplayValue("Nucleus")).toBeTruthy();
  await press("Check answer");
  await press("View Results");
  expect(screen.getByText("3 of 3 correct")).toBeTruthy();
  await press("Try Again");
  expect(screen.getByDisplayValue("")).toBeTruthy();
});

test("finish practice leaves skipped questions unanswered", async () => {
  params.mockReturnValue({ plan: "0-1" });
  await render(<Quiz />);
  await press("Skip for now");
  await press("Finish practice");
  expect(screen.getByText("Your answer · Unanswered")).toBeTruthy();
});

test("timer continues on the skipped list", async () => {
  jest.useFakeTimers();
  params.mockReturnValue({ plan: "0-1,1-0", minutes: "1" });
  await render(<Quiz />);
  await press("True");
  await press("Next Question");
  await press("Skip for now");
  expect(screen.getByText("1:00")).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(60000);
  });
  expect(screen.getByText("1 of 2 correct")).toBeTruthy();
});

test("closing practice requires confirmation and cancel keeps answers", async () => {
  params.mockReturnValue({ plan: "0-0,1-0" });
  await render(<Quiz />);
  await press("Nucleus");
  await fireEvent.press(screen.getByLabelText("Close quiz"));
  await press("Keep practicing");
  expect(screen.getByText("Correct!")).toBeTruthy();
  expect(router.back).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText("Close quiz"));
  await press("Leave practice");
  expect(router.back).toHaveBeenCalled();
});

test("bookmarks survive a reordered session and can be removed", async () => {
  params.mockReturnValue({ plan: "0-0,1-0" });
  const first = await render(<Quiz />);
  await fireEvent.press(screen.getByLabelText("Bookmark question"));
  expect(await screen.findByLabelText("Remove bookmark")).toBeTruthy();
  await first.unmount();
  params.mockReturnValue({ plan: "1-0,0-0" });
  await render(<Quiz />);
  await press("Skip for now");
  await fireEvent.press(await screen.findByLabelText("Remove bookmark"));
  expect(await screen.findByLabelText("Bookmark question")).toBeTruthy();
});

test("bookmark failures do not prevent answers", async () => {
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error("storage full"));
  params.mockReturnValue({ plan: "0-0" });
  await render(<Quiz />);
  await fireEvent.press(screen.getByLabelText("Bookmark question"));
  expect(await screen.findByText(/Couldn’t update bookmarks/)).toBeTruthy();
  await press("Nucleus");
  expect(screen.getByText("Correct!")).toBeTruthy();
});

test("exam has no practice-only controls", async () => {
  params.mockReturnValue({ plan: "0-0", mode: "exam" });
  await render(<Quiz />);
  expect(screen.queryByLabelText("Bookmark question")).toBeNull();
  expect(screen.queryByText("Skip for now")).toBeNull();
  await press("Ribosome");
  expect(screen.queryByText("Not quite")).toBeNull();
  expect(screen.queryByText(/^The nucleus holds/)).toBeNull();
});

test("library reopens the bookmarked format as a single practice question", async () => {
  params.mockReturnValue({ plan: "2-3" });
  const quiz = await render(<Quiz />);
  await fireEvent.press(await screen.findByLabelText("Bookmark question"));
  await screen.findByLabelText("Remove bookmark");
  await quiz.unmount();
  await render(<Library />);
  await screen.findByText("Bookmarked questions");
  await fireEvent.changeText(screen.getByLabelText("Search materials"), "ATP");
  await fireEvent.press(screen.getByText(/The organelle responsible/));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: "0", plan: "2-3", mode: "practice" },
  });
});
