import { ReactNode } from "react";
import { Switch, TextInput, View } from "react-native";
import {
  Check,
  List,
  Pencil,
  Minus,
  Shuffle,
  Timer,
  Square,
  SquareCheck,
} from "lucide-react-native";
import { Label, Tap, c } from "../ui";
import { Difficulty, Format, formats, levels } from "../../data/quizPlan";

export type Settings = {
  count: string;
  custom: boolean;
  difficulty: Difficulty;
  types: Format[];
  shuffle: boolean;
  timed: boolean;
  minutes: string;
};
export const defaults: Settings = {
  count: "5",
  custom: false,
  difficulty: "Mixed",
  types: [formats[0]],
  shuffle: true,
  timed: false,
  minutes: "10",
};
const icons = [
  [List, "bg-mint", c.forest],
  [Check, "bg-lilac", c.violet],
  [Pencil, "bg-yellow", c.amber],
  [Minus, "bg-sky", c.blue],
] as const;
function Chip({
  label,
  active,
  press,
}: {
  label: string;
  active: boolean;
  press: () => void;
}) {
  return (
    <Tap
      selected={active}
      onPress={press}
      className={`grow justify-center rounded-xl border px-2 py-2 ${active ? "border-forest bg-forest" : "border-border"}`}
    >
      <Label center bold size={14} tone={active ? "white" : "ink"}>
        {label}
      </Label>
    </Tap>
  );
}
function NumberField({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (s: string) => void;
}) {
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={change}
      keyboardType="number-pad"
      placeholder={label}
      placeholderTextColor={c.muted}
      className="bg-white font-inter text-[16px] text-ink border border-border rounded-xl px-3 py-0 min-h-12"
    />
  );
}
function Row({ children }: { children: ReactNode }) {
  return (
    <View className="rounded-2xl border border-border overflow-hidden">
      {children}
    </View>
  );
}

export function QuizSettings({
  settings: s,
  update,
  available,
}: {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  available: number;
}) {
  return (
    <>
      <View className="gap-2">
        <View className="flex-row justify-between items-center flex-wrap">
          <Label bold size={19}>
            Questions
          </Label>
          <Label tone="muted" size={14}>
            {available} available
          </Label>
        </View>
        <View className="flex-row flex-wrap gap-1.5">
          {["5", "10", "15", "20", "Custom"].map((n) => (
            <Chip
              key={n}
              label={n}
              active={s.custom ? n === "Custom" : n === s.count}
              press={() =>
                update({
                  custom: n === "Custom",
                  count: n === "Custom" ? "" : n,
                })
              }
            />
          ))}
        </View>
        {s.custom && (
          <NumberField
            label="Custom question count"
            value={s.count}
            change={(count) => update({ count })}
          />
        )}
      </View>
      <View className="gap-2">
        <Label bold size={19}>
          Difficulty
        </Label>
        <View className="flex-row flex-wrap gap-1.5">
          {([...levels, "Mixed"] as const).map((d) => (
            <Chip
              key={d}
              label={d}
              active={s.difficulty === d}
              press={() => update({ difficulty: d })}
            />
          ))}
        </View>
        {s.difficulty === "Mixed" && (
          <Label size={13} tone="muted">
            Target: 30% easy · 50% medium · 20% hard
          </Label>
        )}
      </View>
      <View className="gap-2">
        <Label bold size={19}>
          Question types
        </Label>
        <Row>
          {formats.map((type, i) => {
            const [Icon, bg, color] = icons[i];
            const selected = s.types.includes(type);
            const Box = selected ? SquareCheck : Square;
            return (
              <Tap
                key={type}
                selected={selected}
                className={`flex-row gap-3 items-center px-3 py-2 ${i ? "border-t border-border" : ""}`}
                onPress={() =>
                  update({
                    types: selected
                      ? s.types.filter((t) => t !== type)
                      : [...s.types, type],
                  })
                }
              >
                <View className={`p-1.5 rounded-lg ${bg}`}>
                  <Icon color={color} size={19} />
                </View>
                <View className="flex-1">
                  <Label>{type}</Label>
                </View>
                <Box color={selected ? c.forest : c.muted} size={21} />
              </Tap>
            );
          })}
        </Row>
      </View>
      <Row>
        {(
          [
            ["Shuffle questions", Shuffle, "shuffle"],
            ["Timer", Timer, "timed"],
          ] as const
        ).map(([title, Icon, key], i) => (
          <View
            key={key}
            className={`flex-row min-h-12 gap-3 items-center px-3 ${i ? "border-t border-border" : ""}`}
          >
            <Icon size={20} color={c.muted} />
            <View className="flex-1">
              <Label>{title}</Label>
            </View>
            <Switch
              accessibilityLabel={title}
              value={s[key]}
              trackColor={{ true: c.forest }}
              onValueChange={(value) => update({ [key]: value })}
            />
          </View>
        ))}
      </Row>
      {s.timed && (
        <View className="gap-1">
          <Label bold size={14}>
            Minutes for the whole session (1–180)
          </Label>
          <NumberField
            label="Minutes"
            value={s.minutes}
            change={(minutes) => update({ minutes })}
          />
        </View>
      )}
    </>
  );
}
