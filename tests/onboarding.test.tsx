import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Text } from "react-native";
import { Launch } from "../src/components/onboarding/Launch";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const open = () =>
  render(
    <Launch>
      <Text>Welcome</Text>
    </Launch>,
  );
const press = async (label: string) =>
  fireEvent.press(await screen.findByText(label));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

test("new learners see all three pages before entering Welcome", async () => {
  const launch = await open();
  expect(await screen.findByText("Turn notes into knowledge")).toBeTruthy();
  expect(screen.queryByText("Welcome")).toBeNull();
  await press("Next");
  expect(screen.getByText("Study smarter")).toBeTruthy();
  await press("Next");
  expect(screen.getByText("Track your improvement")).toBeTruthy();
  expect(screen.queryByText("Skip")).toBeNull();
  await press("Get Started");
  expect(await screen.findByText("Welcome")).toBeTruthy();
  await launch.unmount();
  await open();
  expect(await screen.findByText("Welcome")).toBeTruthy();
});

test("skipping the tour persists across launches", async () => {
  const launch = await open();
  await press("Skip");
  expect(await screen.findByText("Welcome")).toBeTruthy();
  await launch.unmount();
  await open();
  expect(await screen.findByText("Welcome")).toBeTruthy();
  expect(screen.queryByText("Next")).toBeNull();
});

test("unavailable local storage never blocks Welcome", async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockRejectedValueOnce(new Error("read failed"));
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error("write failed"));
  const warning = jest.spyOn(console, "warn").mockImplementation(() => {});
  await open();
  await press("Skip");
  expect(await screen.findByText("Welcome")).toBeTruthy();
  expect(warning).toHaveBeenCalledWith(
    expect.stringContaining("Could not save onboarding"),
  );
});
