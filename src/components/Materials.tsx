import { View } from "react-native";
import { router } from "expo-router";
import { FileText, ChevronRight } from "lucide-react-native";
import { materials } from "../data/materials";
import { s, c, Label, Tap } from "./ui";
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
    <View style={{ gap: 12 }}>
      {rows.length === 0 && (
        <Label color={c.muted}>No materials match your search.</Label>
      )}
      {rows.map(({ id, title, questions }) => (
        <Tap
          key={id}
          style={[s.card, s.row]}
          onPress={() =>
            router.push({
              pathname: choose ? "/configure" : "/material",
              params: { id },
            })
          }
        >
          <FileText color={c.teal} size={20} />
          <View style={s.grow}>
            <Label bold>{title}</Label>
            <Label size={13} color={c.muted}>
              {questions.length} questions
            </Label>
          </View>
          <ChevronRight size={18} color={c.muted} />
        </Tap>
      ))}
    </View>
  );
}
