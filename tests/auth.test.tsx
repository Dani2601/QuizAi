import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import Welcome from "../src/app/index";
import Profile from "../src/app/(tabs)/profile";
import Login from "../src/app/auth/login";
import Register from "../src/app/auth/register";
import Verify from "../src/app/auth/verify";
import Forgot from "../src/app/auth/forgot";
import Reset from "../src/app/auth/reset";
import Complete from "../src/app/auth/complete";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));

const fill = (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);
const press = (title: string) => fireEvent.press(screen.getByText(title));
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ flow: "recovery" });
});

test("Welcome offers login and registration without dashboard access", async () => {
  await render(<Welcome />);
  await press("Log In");
  expect(router.push).toHaveBeenCalledWith("/auth/login");
  await press("Create Account");
  expect(router.push).toHaveBeenCalledWith("/auth/register");
  expect(screen.queryByText("Preview dashboard")).toBeNull();
  expect(screen.queryByText("Explore with sample data.")).toBeNull();
});

test("login validates email and toggles masking without signing in", async () => {
  await render(<Login />);
  await fill("Email", "bad");
  await press("Log In");
  expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
  expect(screen.getByText("Enter your password.")).toBeTruthy();
  await fill("Email", "test@example.com");
  await fill("Password", "sample");
  await fireEvent.press(screen.getByLabelText("Show password"));
  expect(screen.getByLabelText("Password").props.secureTextEntry).toBe(false);
  expect(screen.getByLabelText("Email")).toHaveDisplayValue("test@example.com");
  expect(screen.getByLabelText("Password")).toHaveDisplayValue("sample");
  await press("Log In");
  expect(await screen.findByText(/doesn’t match the demo account/)).toBeTruthy();
  expect(screen.queryByText(/dashboard/i)).toBeNull();
  expect(router.replace).not.toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();
  expect(router.dismissTo).not.toHaveBeenCalled();
});

test.each([
  ["someone@example.com", "QuizMe123!"],
  ["demo@example.com", "quizme123!"],
])("rejects a partial demo match for %s", async (email, password) => {
  await render(<Login />);
  await fill("Email", email);
  await fill("Password", password);
  await press("Log In");
  expect(await screen.findByText(/doesn’t match the demo account/)).toBeTruthy();
  expect(router.replace).not.toHaveBeenCalled();
});

test("demo login opens Home and clears the form", async () => {
  await render(<Login />);
  await fill("Email", " Demo@example.com ");
  await fill("Password", "QuizMe123!");
  await press("Log In");
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/home"));
  expect(screen.getByLabelText("Password")).toHaveDisplayValue("");
});

test("exiting the demo from Profile returns to Welcome", async () => {
  await render(<Profile />);
  await press("Exit preview");
  expect(router.dismissTo).toHaveBeenCalledWith("/");
});

test("registration rejects mismatched passwords and only routes the flow name", async () => {
  await render(<Register />);
  await fill("Full name", "Example");
  await fill("Email", "test@example.com");
  await fill("Password", "testpass");
  await fill("Confirm password", "sample");
  await press("Create Account");
  expect(await screen.findByText("Passwords don’t match.")).toBeTruthy();
  expect(router.push).not.toHaveBeenCalled();
  await fill("Confirm password", "testpass");
  await press("Create Account");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/auth/verify",
    params: { flow: "register" },
  });
});

test("recovery validates the address before showing a sample code", async () => {
  await render(<Forgot />);
  await press("Preview Code");
  expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
  await fill("Email", "test@example.com");
  await press("Preview Code");
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/auth/verify",
    params: { flow: "recovery" },
  });
});

test("requesting a new sample code clears the old input and invalidates it", async () => {
  await render(<Verify />);
  await fill("Six-digit code", "123456");
  await press("New sample code");
  await press("Verify Code");
  expect(screen.getByText("Enter all six digits.")).toBeTruthy();
  await fill("Six-digit code", "123456");
  await press("Verify Code");
  expect(router.replace).not.toHaveBeenCalled();
  await fill("Six-digit code", "654321");
  await press("Verify Code");
  expect(router.replace).toHaveBeenCalledWith("/auth/reset");
});

test("registration verification ends at the preview instead of password reset", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ flow: "register" });
  await render(<Verify />);
  await fill("Six-digit code", "123456");
  await press("Verify Code");
  expect(router.replace).toHaveBeenCalledWith({
    pathname: "/auth/complete",
    params: { flow: "register" },
  });
});

test("reset rejects a short password and ends with an explicit preview notice", async () => {
  const form = await render(<Reset />);
  await fill("New password", "short");
  await press("Reset Password");
  expect(await screen.findByText("Use at least 8 characters.")).toBeTruthy();
  await fill("New password", "sample123");
  await fill("Confirm password", "sample123");
  await press("Reset Password");
  expect(router.replace).toHaveBeenCalledWith("/auth/complete");
  await form.unmount();
  await render(<Complete />);
  expect(screen.getByText(/No password was changed/)).toBeTruthy();
  await press("Back to Login");
  expect(router.dismissTo).toHaveBeenCalledWith("/auth/login");
});
