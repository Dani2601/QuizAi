import { renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import { useMaterial } from "../src/data/useMaterial";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));

test("selects unique topics in material order and ignores unknown indices", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ topics: "2,0,2,99" });
  const { result } = await renderHook(useMaterial);
  expect(result.current.selected).toEqual(["Cell Structure", "Cell Functions"]);
});

test("falls back to all topics in practice mode for an invalid selection", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "1", topics: "99" });
  const { result } = await renderHook(useMaterial);
  expect(result.current.material.title).toBe("Philippine History");
  expect(result.current.selected).toEqual(["Independence", "Literature"]);
  expect(result.current.exam).toBe(false);
});
