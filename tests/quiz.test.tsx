import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import Configure from "../src/app/configure";
import Quiz from "../src/app/quiz";
import Details from "../src/app/material";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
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

beforeEach(() => {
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
  await press("View explanation");
  expect(screen.getByText(/^During mitosis/)).toBeTruthy();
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
