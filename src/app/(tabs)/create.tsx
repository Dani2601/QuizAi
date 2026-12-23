import { Image, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import {
  FileText,
  ImageIcon,
  ScanLine,
  Pencil,
  ChevronRight,
} from "lucide-react-native";
import { Page, Label, Tap, c } from "../../components/ui";
import { AppHeader } from "../../components/AppHeader";
import { usePicker, Kind } from "../../components/creation/source";

const options = [
  ["paste", "Paste text", FileText, "bg-coral", c.error],
  ["image", "Upload image", ImageIcon, "bg-yellow", c.amber],
  ["camera", "Scan notes", ScanLine, "bg-lilac", c.violet],
  ["write", "Write notes", Pencil, "bg-sky", c.blue],
] as const;

export default function Create() {
  const size = Math.min(164, useWindowDimensions().width * 0.35);
  const { choose, error } = usePicker();
  const open = (kind: Kind) => choose(kind, () => router.push("/review"));
  return (
    <Page tab>
      <AppHeader />
      <View className="gap-1">
        <Label bold size={30}>
          Add material
        </Label>
        <Label size={17} tone="muted">
          How would you like to start?
        </Label>
      </View>
      <Tap
        label="Upload PDF"
        onPress={() => open("pdf")}
        className="rounded-panel p-4 bg-mint flex-row items-center gap-1"
      >
        <View className="flex-1 gap-2">
          <Label bold size={22}>
            Upload PDF
          </Label>
          <Label size={14}>Choose a document to preview on this device.</Label>
        </View>
        <Image
          accessible={false}
          resizeMode="contain"
          style={{ width: size, height: size }}
          source={require("../../../assets/material-folder.png")}
        />
      </Tap>
      <View className="gap-2">
        {options.map(([kind, label, Icon, bg, color]) => (
          <Tap
            key={kind}
            onPress={() => open(kind)}
            className="flex-row items-center gap-3 px-3 py-2 border border-border rounded-2xl"
          >
            <View className={`rounded-xl p-2 ${bg}`}>
              <Icon size={22} color={color} />
            </View>
            <View className="flex-1">
              <Label bold>{label}</Label>
            </View>
            <ChevronRight color={c.muted} size={20} />
          </Tap>
        ))}
      </View>
      {error && (
        <View accessibilityRole="alert">
          <Label tone="error">{error}</Label>
        </View>
      )}
      <Tap onPress={() => router.navigate("/library")}>
        <Label center bold tone="forest">
          Use a sample material
        </Label>
      </Tap>
    </Page>
  );
}
