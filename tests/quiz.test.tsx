import { fireEvent, render, screen } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import Configure from "../src/app/configure";
import Quiz from "../src/app/quiz";
import Details from "../src/app/material";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));

const params = jest.mocked(useLocalSearchParams);
const press = (text: string) => fireEvent.press(screen.getByText(text));

beforeEach(() => {
  jest.clearAllMocks();
  params.mockReturnValue({ id: "0" });
});

test("requires a topic and starts an exam with only the selected topic", async () => {
  await render(<Configure />);
  await press("Exam");
  await press("Cell Structure");
  await press("Cell Functions");
  await press("Cell Division");
  expect(screen.queryByText(/^Start Exam/)).toBeNull();
  expect(screen.getByText("Select a topic to continue.")).toBeTruthy();
  await press("Cell Division");
  await press("Start Exam · 1 question");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/quiz",
    params: { id: 0, mode: "exam", topics: "1" },
  });
});

test("practice locks the answer, explains it and resets on retry", async () => {
  params.mockReturnValue({ topics: "1" });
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
  params.mockReturnValue({ topics: "0", mode: "exam" });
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
  await render(<Configure />);
  await press("Start Quiz · 1 question");
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/quiz",
    params: topicParams,
  });
});
