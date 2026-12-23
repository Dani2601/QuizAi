import { View } from "react-native";
import { router } from "expo-router";
import {
  FileText,
  ChevronRight,
  NotebookPen,
  ImageIcon,
} from "lucide-react-native";
import { materials } from "../data/materials";
import { c, Label, Tap } from "./ui";

export function MaterialIcon({
  type,
  large = false,
}: {
  type: string;
  large?: boolean;
}) {
  const pdf = type === "PDF Document";
  const Icon = pdf ? FileText : type === "Image" ? ImageIcon : NotebookPen;
  return (
    <View
      className={`items-center justify-center ${large ? "w-16 h-20 rounded-2xl" : "w-10 h-12 rounded-xl"} ${pdf ? "bg-coral" : "bg-yellow"}`}
    >
      <Icon size={large ? 30 : 21} color={pdf ? c.error : c.amber} />
      {pdf && (
        <Label tone="error" bold size={12}>
          PDF
        </Label>
      )}
    </View>
  );
}

export function Materials({
  search = "",
  choose = false,
}: {
  search?: string;
  choose?: boolean;
}) {
  const rows = materials
    .map((item, id) => ({ ...item, id }))
    .filter((item) =>
      item.title.toLowerCase().includes(search.trim().toLowerCase()),
    );
  return (
    <View className="gap-2">
      {rows.length === 0 && (
        <Label tone="muted">No materials match your search.</Label>
      )}
      {rows.map(({ id, title, type, questions }) => (
        <Tap
          key={id}
          className="rounded-2xl border border-border bg-bg px-3 py-2 flex-row items-center gap-3"
          onPress={() =>
            router.push({
              pathname: choose ? "/configure" : "/material",
              params: { id },
            })
          }
        >
          <MaterialIcon type={type} />
          <View className="flex-1">
            <Label bold>{title}</Label>
            <Label size={13} tone="muted">
              {type} · {questions.length} questions
            </Label>
          </View>
          <ChevronRight size={18} color={c.muted} />
        </Tap>
      ))}
    </View>
  );
}
