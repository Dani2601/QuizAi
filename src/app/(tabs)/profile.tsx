import { router } from "expo-router";
import { View } from "react-native";
import { CircleUserRound } from "lucide-react-native";
import { Page, Label, c, Button } from "../../components/ui";
export default function Profile() {
  return (
    <Page tab>
      <Label size={26} bold>
        Profile
      </Label>
      <View className="rounded-panel items-center p-4 gap-4 bg-mint">
        <CircleUserRound color={c.forest} size={64} />
        <Label bold size={22}>
          Daniel
        </Label>
        <Label>Preview account</Label>
      </View>
      <Label tone="muted">
        Explore the app with sample materials. Quiz results are temporary and
        stay on this device.
      </Label>
      <Button title="Exit preview" onPress={() => router.dismissTo("/")} />
    </Page>
  );
}
