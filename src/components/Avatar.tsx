import { Image, View } from "react-native";
import type { ProfileData } from "../data/profile";

const art = {
  Book: require("../../assets/onboarding/book.png"),
  Notes: require("../../assets/onboarding/notes.png"),
  Study: require("../../assets/onboarding/study.png"),
  Results: require("../../assets/onboarding/results.png"),
};
export function Avatar({
  name,
  small = false,
}: {
  name: ProfileData["avatar"];
  small?: boolean;
}) {
  const size = small ? 44 : 80;
  return (
    <View
      className={
        small
          ? "w-11 h-11 bg-mint rounded-full overflow-hidden"
          : "w-20 h-20 bg-bg rounded-full overflow-hidden"
      }
    >
      <Image
        accessible={false}
        style={{ width: size, height: size }}
        resizeMode="contain"
        source={art[name]}
      />
    </View>
  );
}
