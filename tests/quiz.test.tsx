import { act, fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import Configure from "../src/app/configure";
import AttemptReview from "../src/app/attempt";
import Progress from "../src/app/(tabs)/progress";
import { progressStats } from "../src/data/progress";
import { loadHistory, saveAttempt } from "../src/data/history";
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
  router: {
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  },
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
  await press("Next");
  await press("Cytoplasm");
  expect(screen.queryByText("50%")).toBeNull();
  await press("Review exam");
  await press("Submit exam");
  await press("Confirm submission");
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
  await press("Saved Questions");
  await fireEvent.changeText(
    await screen.findByLabelText("Search saved questions"),
    "ATP",
  );
  await fireEvent.press(screen.getByText(/The organelle responsible/));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: "0", plan: "2-3", mode: "practice" },
  });
});

const tapLabel = (label: string) =>
  fireEvent.press(screen.getByLabelText(label));
const typeAnswer = (value: string) =>
  fireEvent.changeText(screen.getByLabelText("Your answer"), value);

test("exam keeps later answers when revising an earlier response in all four formats", async () => {
  params.mockReturnValue({ plan: "0-0,1-1,2-2,3-3", mode: "exam" });
  await render(<Quiz />);
  await press("Ribosome");
  await press("Next");
  await press("False");
  await press("Next");
  await typeAnswer("Mitochondrion");
  await press("Next");
  await typeAnswer("Ribosomes");
  await press("Previous");
  expect(screen.getByDisplayValue("Mitochondrion")).toBeTruthy();
  await typeAnswer("   ");
  await press("All questions");
  await tapLabel("Question 1, answered");
  await press("Nucleus");
  await press("All questions");
  expect(screen.getByLabelText("Question 3, unanswered")).toBeTruthy();
  await press("Review exam");
  expect(screen.getByText("3 of 4")).toBeTruthy();
  await press("Review unanswered");
  expect(screen.getByText("Question 3 of 4")).toBeTruthy();
  await typeAnswer("mitochondria");
  await press("Next");
  expect(screen.getByDisplayValue("Ribosomes")).toBeTruthy();
  await press("Review exam");
  await press("Submit exam");
  expect(screen.queryByText("Answer review")).toBeNull();
  await press("Keep reviewing");
  expect(screen.queryByText("Confirm submission")).toBeNull();
  await press("Submit exam");
  await press("Confirm submission");
  expect(screen.getByText("4 of 4 correct")).toBeTruthy();
});

test("flags are independent of answers and are reset on retry", async () => {
  params.mockReturnValue({ mode: "exam", plan: "0-0,1-0,2-0" });
  await render(<Quiz />);
  await tapLabel("Flag for review");
  await press("Next");
  await press("Mitosis");
  await tapLabel("Flag for review");
  await press("All questions");
  expect(screen.getByLabelText("Question 1, unanswered, flagged")).toBeTruthy();
  expect(screen.getByLabelText("Question 2, answered, flagged")).toBeTruthy();
  await tapLabel("Review flagged question 1");
  await tapLabel("Remove flag");
  await press("All questions");
  expect(screen.queryByLabelText("Review flagged question 1")).toBeNull();
  await tapLabel("Question 3, unanswered");
  await press("Review exam");
  await press("Submit exam");
  expect(screen.getByText(/You have 2 unanswered/)).toBeTruthy();
  await press("Confirm submission");
  expect(screen.getByText("1 of 3 correct")).toBeTruthy();
  expect(screen.getAllByText("Your answer · Unanswered")).toHaveLength(2);
  await press("Try Again");
  await press("All questions");
  expect(screen.queryByText("Flagged for review")).toBeNull();
  expect(screen.getByText("0 of 3")).toBeTruthy();
});

test("leaving an exam requires confirmation and cancel preserves the draft", async () => {
  params.mockReturnValue({ mode: "exam", plan: "0-2" });
  await render(<Quiz />);
  await typeAnswer("nucleus");
  await tapLabel("Close exam");
  await press("Keep taking exam");
  expect(screen.getByDisplayValue("nucleus")).toBeTruthy();
  expect(router.back).not.toHaveBeenCalled();
  await tapLabel("Close exam");
  await press("Leave exam");
  expect(router.back).toHaveBeenCalledTimes(1);
});

test.each(["navigator", "review", "submission", "exit"])(
  "exam times out on %s and shows feedback only after expiry",
  async (stage) => {
    jest.useFakeTimers();
    params.mockReturnValue({ mode: "exam", minutes: "2", plan: "0-0,1-0" });
    await render(<Quiz />);
    await press("Nucleus");
    expect(screen.queryByLabelText(/Final minute/)).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(61000);
    });
    expect(screen.getByLabelText(/Final minute/)).toBeTruthy();
    if (stage === "exit") await tapLabel("Close exam");
    else {
      await press("All questions");
      if (stage !== "navigator") await press("Review exam");
      if (stage === "submission") await press("Submit exam");
    }
    expect(screen.queryByText("Answer review")).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(59000);
    });
    expect(screen.getByText(/submitted automatically/)).toBeTruthy();
    expect(screen.getByText("1 of 2 correct")).toBeTruthy();
    expect(screen.queryByText("Confirm submission")).toBeNull();
    expect(screen.queryByText("Leave exam")).toBeNull();
  },
);

test("results distinguish accuracy from score and filter by original position", async () => {
  params.mockReturnValue({ mode: "exam", plan: "0-0,1-2,2-0" });
  await render(<Quiz />);
  await press("Nucleus");
  await press("Next");
  await fireEvent.changeText(screen.getByLabelText("Your answer"), "plant");
  await press("Next");
  await press("Review exam");
  await press("Submit exam");
  await press("Confirm submission");
  expect(screen.getByText("33%")).toBeTruthy();
  expect(screen.getByText("Accuracy · 50%")).toBeTruthy();
  expect(
    screen.getByText("Review Cell Division next. You got 0 of 1 right."),
  ).toBeTruthy();
  await press("Incorrect (1)");
  expect(screen.getByText("Your answer · plant")).toBeTruthy();
  expect(screen.getByText(/^During mitosis/)).toBeTruthy();
  expect(screen.queryByText("Correct · Nucleus")).toBeNull();
  await tapLabel("Bookmark question 2");
  await screen.findByLabelText("Remove bookmark for question 2");
  expect(AsyncStorage.setItem).toHaveBeenCalledWith(
    "quizme.practice.bookmarks.v1",
    '["0:1-2"]',
  );
  await press("Unanswered (1)");
  expect(screen.getByText("Your answer · Unanswered")).toBeTruthy();
  expect(screen.queryByText("Your answer · plant")).toBeNull();
  await press("Correct (1)");
  expect(screen.getByText("Correct · Nucleus")).toBeTruthy();
  await press("All (3)");
  await press("Retry incorrect (1)");
  expect(screen.getByText("Question 1 of 1")).toBeTruthy();
  expect(screen.getByLabelText("Your answer").props.value).toBe("");
  await fireEvent.changeText(screen.getByLabelText("Your answer"), "mitosis");
  await press("Review exam");
  await press("Submit exam");
  await press("Confirm submission");
  expect(screen.getByText("1 of 1 correct")).toBeTruthy();
  await screen.findByLabelText("Remove bookmark for question 1");
  await press("Try Again");
  expect(screen.getByText("Question 1 of 3")).toBeTruthy();
});

test("elapsed time freezes on completion and resets for practice retries", async () => {
  jest.useFakeTimers();
  params.mockReturnValue({ plan: "1-0" });
  await render(<Quiz />);
  await finish();
  await press("Osmosis");
  await press("View Results");
  await finish();
  await press("Correct (0)");
  expect(screen.getByText("No correct answers.")).toBeTruthy();
  expect(screen.getByText("Time · 0:05")).toBeTruthy();
  await press("Retry incorrect (1)");
  await press("Mitosis");
  await press("View Results");
  expect(screen.getByText("Time · 0:00")).toBeTruthy();
  expect(screen.queryByText(/Retry incorrect/)).toBeNull();
  expect(screen.getByText(/Perfect score/)).toBeTruthy();
});

test("timeout caps elapsed time and leaves accuracy undefined for an empty attempt", async () => {
  jest.useFakeTimers();
  params.mockReturnValue({ minutes: "1", mode: "exam", plan: "1-0" });
  await render(<Quiz />);
  await act(async () => {
    jest.advanceTimersByTime(65000);
  });
  expect(screen.getByText("Time · 1:00")).toBeTruthy();
  expect(screen.getByText("Accuracy · —")).toBeTruthy();
  expect(screen.getByText("Unanswered (1)")).toBeTruthy();
  expect(screen.queryByText(/Retry incorrect/)).toBeNull();
});

test("history reopens a completed exam without saving raw responses or duplicating the attempt", async () => {
  params.mockReturnValue({ plan: "0-0,1-2,2-0", mode: "exam", minutes: "5" });
  const quiz = await render(<Quiz />);
  await press("Nucleus");
  await press("Next");
  await fireEvent.changeText(
    screen.getByLabelText("Your answer"),
    "private response",
  );
  await press("Next");
  await press("Review exam");
  expect(await loadHistory()).toEqual([]);
  await press("Submit exam");
  await press("Confirm submission");
  await quiz.unmount();
  const [attempt] = await loadHistory();
  expect(attempt.outcomes).toEqual(["Correct", "Incorrect", "Unanswered"]);
  expect(JSON.stringify(attempt)).not.toContain("private response");
  expect(attempt).not.toHaveProperty("answers");
  const progress = await render(<Progress />);
  await fireEvent.press(await screen.findByText("1 of 3 correct"));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/attempt",
    params: { attemptId: attempt.id },
  });
  await progress.unmount();
  params.mockReturnValue({ attemptId: attempt.id });
  await render(<AttemptReview />);
  await screen.findByText("33%");
  expect(screen.getByText("Accuracy · 50%")).toBeTruthy();
  await press("Incorrect (1)");
  expect(screen.getByText(/^During mitosis/)).toBeTruthy();
  expect(screen.queryByText(/Your answer ·/)).toBeNull();
  await press("Retry incorrect (1)");
  expect(router.replace).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: 0, plan: "1-2", mode: "exam", minutes: 5 },
  });
  expect(await loadHistory()).toEqual([attempt]);
});

test("completed retries are newest first and clearing history preserves bookmarks", async () => {
  params.mockReturnValue({ plan: "1-0" });
  const quiz = await render(<Quiz />);
  await tapLabel("Bookmark question");
  await screen.findByLabelText("Remove bookmark");
  await press("Osmosis");
  await press("View Results");
  await press("Try Again");
  await press("Mitosis");
  await press("View Results");
  await quiz.unmount();
  expect((await loadHistory()).map((a) => a.outcomes)).toEqual([
    ["Correct"],
    ["Incorrect"],
  ]);
  await render(<Progress />);
  await fireEvent.press(await screen.findByText("Clear history"));
  await press("Cancel");
  expect(await loadHistory()).toHaveLength(2);
  await press("Clear history");
  await press("Delete all attempts");
  await screen.findByText("No attempts yet");
  expect(await loadHistory()).toEqual([]);
  expect(await AsyncStorage.getItem("quizme.practice.bookmarks.v1")).toBe(
    '["0:1-0"]',
  );
});

test("abandoning practice does not save an attempt", async () => {
  params.mockReturnValue({ plan: "0-0,1-0" });
  const quiz = await render(<Quiz />);
  await press("Nucleus");
  await quiz.unmount();
  expect(await loadHistory()).toEqual([]);
});

test("an expired exam saves once even when the same write is repeated", async () => {
  jest.useFakeTimers();
  params.mockReturnValue({ plan: "1-0", mode: "exam", minutes: "1" });
  await render(<Quiz />);
  await act(async () => {
    jest.advanceTimersByTime(61000);
  });
  const [attempt] = await loadHistory();
  expect(attempt).toMatchObject({
    expired: true,
    elapsed: 60,
    outcomes: ["Unanswered"],
  });
  await saveAttempt(attempt);
  expect(await loadHistory()).toHaveLength(1);
});

test("a failed write leaves results visible and can be retried", async () => {
  params.mockReturnValue({ plan: "1-0" });
  await render(<Quiz />);
  await press("Mitosis");
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("full"));
  await press("View Results");
  await screen.findByText("Retry saving");
  expect(screen.getByText("1 of 1 correct")).toBeTruthy();
  await press("Retry saving");
  expect(await loadHistory()).toHaveLength(1);
});

test("malformed history can be cleared and missing attempts have a return action", async () => {
  await AsyncStorage.setItem("quizme.history.v1", "invalid");
  const progress = await render(<Progress />);
  await screen.findByText("Reload history");
  await press("Clear history");
  await press("Delete all attempts");
  await screen.findByText("No attempts yet");
  await progress.unmount();
  params.mockReturnValue({ attemptId: "missing" });
  await render(<AttemptReview />);
  await screen.findByText("This attempt is unavailable.");
  expect(screen.getByText("Back to Progress")).toBeTruthy();
});

test("mixed saved practice keeps material IDs across unbookmarking, scoring, retry and history", async () => {
  const key = "quizme.practice.bookmarks.v1";
  const plan = "0:2-3,1:1-0";
  await AsyncStorage.setItem(key, JSON.stringify(plan.split(",")));
  params.mockReturnValue({ id: "saved", mode: "practice", plan });
  const quiz = await render(<Quiz />);
  await fireEvent.changeText(
    screen.getByLabelText("Your answer"),
    "mitochondria",
  );
  await press("Check answer");
  await press("Next Question");
  await tapLabel("Remove bookmark");
  expect(await AsyncStorage.getItem(key)).toBe('["0:2-3"]');
  await press("Andrés Bonifacio");
  await press("View Results");
  expect(screen.getByText("1 of 2 correct")).toBeTruthy();
  const history = await loadHistory();
  expect(history).toHaveLength(1);
  expect(history[0]).toMatchObject({
    material: "saved",
    plan,
    outcomes: ["Correct", "Incorrect"],
  });
  expect(progressStats(history, "All time", new Date()).topics).toMatchObject([
    { name: "Cell Functions", material: 0, correct: 1 },
    { name: "Literature", material: 1, correct: 0 },
  ]);
  await press("Retry incorrect (1)");
  expect(screen.getByText("Who wrote Noli Me Tangere?")).toBeTruthy();
  await press("José Rizal");
  await press("View Results");
  await press("Try Again");
  expect(screen.getByText("Question 1 of 2")).toBeTruthy();
  await quiz.unmount();
  const retries = await loadHistory();
  expect(retries[0].plan).toBe("1:1-0");
  params.mockReturnValue({ attemptId: history[0].id });
  await render(<AttemptReview />);
  await screen.findByText("1 of 2 correct");
  await tapLabel("Bookmark question 2");
  expect(await AsyncStorage.getItem(key)).toBe('["1:1-0","0:2-3"]');
  await press("Retry incorrect (1)");
  expect(router.replace).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: "saved", mode: "practice", minutes: 0, plan: "1:1-0" },
  });
});
