import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import Home from "../src/app/(tabs)/index";

jest.mock("expo-router", () => ({
  router: { navigate: jest.fn(), push: jest.fn() },
}));

test("Home opens quiz creation, the library and a recent lesson", async () => {
  await render(<Home />);
  await fireEvent.press(screen.getByText("Create Quiz"));
  expect(router.navigate).toHaveBeenCalledWith("/create");
  await fireEvent.press(screen.getByText("See all"));
  expect(router.navigate).toHaveBeenCalledWith("/library");
  await fireEvent.press(screen.getByText("Biology — Cell Structure"));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/material",
    params: { id: 0 },
  });
});
