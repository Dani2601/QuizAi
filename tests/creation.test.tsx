import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { router } from "expo-router";
import * as Documents from "expo-document-picker";
import * as Images from "expo-image-picker";
import * as Clipboard from "expo-clipboard";
import { SourceProvider, useSource } from "../src/components/creation/source";
import Create from "../src/app/(tabs)/create";
import Review from "../src/app/review";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), navigate: jest.fn() },
  useLocalSearchParams: () => ({}),
}));
jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));
jest.mock("expo-clipboard", () => ({ getStringAsync: jest.fn() }));
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn() }));

function Flow() {
  const { source } = useSource();
  return source ? <Review /> : <Create />;
}
const open = () =>
  render(
    <SourceProvider>
      <Flow />
    </SourceProvider>,
  );
const press = (text: string) => fireEvent.press(screen.getByText(text));
const fill = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

test("writing notes validates required fields and preserves edits when canceled", async () => {
  jest.useFakeTimers();
  await open();
  await press("Write notes");
  expect(router.push).toHaveBeenCalledWith("/review");
  await press("Prepare material");
  expect(screen.getByText("Enter a title.")).toBeTruthy();
  await fill("Title", "My lesson");
  expect(screen.getByText("Choose or enter a subject.")).toBeTruthy();
  await fill("Subject", "Science");
  await fill("Notes", "  ");
  expect(screen.getByText("Enter your notes.")).toBeTruthy();
  await fill("Notes", "Private notes");
  await press("Prepare material");
  await press("Cancel");
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  expect(screen.getByDisplayValue("Private notes")).toBeTruthy();
  await press("Prepare material");
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  expect(screen.getByText("Science — My lesson")).toBeTruthy();
  expect(screen.getByText(/Demo questions from/)).toBeTruthy();
  await press("Exam");
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/configure",
    params: { id: 0, mode: "exam" },
  });
});

test("paste reads the clipboard only on request", async () => {
  jest.mocked(Clipboard.getStringAsync).mockResolvedValueOnce("My notes");
  await open();
  expect(Clipboard.getStringAsync).not.toHaveBeenCalled();
  await press("Paste text");
  expect(await screen.findByDisplayValue("My notes")).toBeTruthy();
});

test("cancel and empty PDFs stay on Create, replacing a PDF keeps a custom title", async () => {
  const pdf = (name: string, size: number) => ({
    canceled: false as const,
    assets: [{ lastModified: 0, name, uri: "file:///" + name, size }],
  });
  jest
    .mocked(Documents.getDocumentAsync)
    .mockResolvedValueOnce({ canceled: true, assets: null })
    .mockResolvedValueOnce(pdf("Empty.pdf", 0))
    .mockResolvedValueOnce(pdf("Cells.pdf", 2048))
    .mockResolvedValueOnce(pdf("Notes.pdf", 1024));
  await open();
  await press("Upload PDF");
  expect(router.push).not.toHaveBeenCalled();
  await press("Upload PDF");
  expect(await screen.findByText("Choose a non-empty PDF file.")).toBeTruthy();
  await press("Upload PDF");
  expect(await screen.findByDisplayValue("Cells")).toBeTruthy();
  await fill("Title", "Custom");
  await press("Replace");
  expect(await screen.findByText("Notes.pdf")).toBeTruthy();
  expect(screen.getByDisplayValue("Custom")).toBeTruthy();
});

test("camera denial leaves the image picker available", async () => {
  jest.mocked(Images.requestCameraPermissionsAsync).mockResolvedValueOnce({
    granted: false,
  } as Images.CameraPermissionResponse);
  jest.mocked(Images.launchImageLibraryAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [{ uri: "file:///photo.jpg", width: 300, height: 300 }],
  });
  await open();
  await press("Scan notes");
  await waitFor(() =>
    expect(screen.getByText(/Allow camera access/)).toBeTruthy(),
  );
  expect(Images.launchCameraAsync).not.toHaveBeenCalled();
  await press("Upload image");
  expect(await screen.findByLabelText("Selected notes")).toBeTruthy();
});
