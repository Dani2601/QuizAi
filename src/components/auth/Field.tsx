import { useState } from "react";
import { TextInput, View } from "react-native";
import {
  Control,
  FieldValues,
  FieldPath,
  useController,
} from "react-hook-form";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react-native";
import { Label, IconButton, c } from "../ui";

type FieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder: string;
};

export function Field<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
}: FieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState: { error },
  } = useController({ control, name });
  const [visible, show] = useState(false);
  const [focused, focus] = useState(false);
  const password = name === "password" || name === "confirm";
  const Icon = password ? LockKeyhole : name === "email" ? Mail : UserRound;
  return (
    <View className="gap-1">
      <Label bold size={14}>
        {label}
      </Label>
      <View
        className={`flex-row items-center gap-2 pl-3 pr-1 rounded-2xl bg-white border ${error ? "border-error" : focused ? "border-forest" : "border-border"}`}
      >
        <Icon size={20} color={c.muted} />
        <TextInput
          accessibilityLabel={label}
          ref={ref}
          value={value}
          onChangeText={onChange}
          onFocus={() => focus(true)}
          onBlur={() => {
            focus(false);
            onBlur();
          }}
          autoCapitalize={name === "name" ? "words" : "none"}
          keyboardType={name === "email" ? "email-address" : "default"}
          autoComplete="off"
          autoCorrect={false}
          secureTextEntry={password && !visible}
          placeholder={placeholder}
          placeholderTextColor={c.muted}
          className="min-h-[50px] min-w-0 flex-1 py-0 text-[16px] text-ink font-inter"
        />
        {password && (
          <IconButton
            label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            icon={visible ? EyeOff : Eye}
            onPress={() => show(!visible)}
          />
        )}
      </View>
      {error && (
        <View accessibilityRole="alert">
          <Label size={13} tone="error">
            {error.message}
          </Label>
        </View>
      )}
    </View>
  );
}
