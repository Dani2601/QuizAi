import { View } from "react-native";
import { CircleUserRound } from "lucide-react-native";
import { Page, Label, c, s } from "../../components/ui";
export default function Profile() {
  return (
    <Page tab>
      <Label size={26} bold>
        Profile
      </Label>
      <View
        style={[s.block, { alignItems: "center", backgroundColor: c.mint }]}
      >
        <CircleUserRound color={c.teal} size={64} />
        <Label bold size={22}>
          Student
        </Label>
        <Label>Preview account</Label>
      </View>
      <Label color={c.muted}>
        Explore the app with sample materials. Quiz results are temporary and
        stay on this device.
      </Label>
    </Page>
  );
}
