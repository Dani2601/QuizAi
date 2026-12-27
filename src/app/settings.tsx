import { router, useLocalSearchParams } from "expo-router";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Switch,
  TextInput,
  View,
} from "react-native";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Back, Button, Label, Page, Tap, c } from "../components/ui";
import { Avatar } from "../components/Avatar";
import {
  avatars,
  counts,
  difficulties,
  education,
  profileSchema,
  studyDefaults,
  useProfile,
} from "../data/profile";

export default function Settings() {
  const { failed, retry } = useProfile();
  if (failed)
    return (
      <Page>
        <Back />
        <Label tone="error">Couldn’t load your profile.</Label>
        <Button title="Retry loading" onPress={retry} />
      </Page>
    );
  return <Editor />;
}

function Editor() {
  const study =
    useLocalSearchParams<{ section?: string }>().section === "study";
  const { profile, save } = useProfile();
  const {
    control,
    setValue,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: profile, resolver: zodResolver(profileSchema) });
  const draft = useWatch({ control });
  const title = study ? "Study preferences" : "Edit profile";
  const submit = handleSubmit(async (data) => {
    Keyboard.dismiss();
    try {
      await save(data);
    } catch {
      setError("root", { message: "Couldn’t save on this device. Try again." });
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace("/profile");
  });
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Page
        footer={
          <>
            {errors.root && (
              <Label tone="error" center>
                {errors.root.message}
              </Label>
            )}
            {isSubmitting ? (
              <Label center>Saving…</Label>
            ) : (
              <Button title="Save changes" onPress={submit} />
            )}
          </>
        }
      >
        <Back />
        <Label bold size={26}>
          {title}
        </Label>
        {study ? (
          <>
            <Label tone="muted">
              Choose how new quizzes and exams start. You can change these
              settings for each session.
            </Label>
            {(["count", "difficulty"] as const).map((key) => (
              <View key={key} className="gap-2">
                <Label bold size={19}>
                  {key === "count" ? "Questions" : "Difficulty"}
                </Label>
                <View className="flex-row flex-wrap gap-2">
                  {(key === "count" ? counts : difficulties).map((item) => (
                    <Tap
                      key={item}
                      selected={draft[key] === item}
                      className={`grow rounded-xl justify-center border px-3 ${draft[key] === item ? "bg-forest border-forest" : "bg-white border-border"}`}
                      onPress={() => setValue(key, item)}
                    >
                      <Label
                        bold
                        center
                        size={14}
                        tone={draft[key] === item ? "white" : "ink"}
                      >
                        {item}
                      </Label>
                    </Tap>
                  ))}
                </View>
              </View>
            ))}
            <Label size={14} tone="muted">
              Shorter topics use the available number of questions.
            </Label>
            <View className="rounded-card bg-white px-4">
              {(
                [
                  ["shuffle", "Shuffle questions"],
                  ["timed", "Timer · 10 minutes"],
                  ["shuffleCards", "Shuffle flashcards"],
                ] as const
              ).map(([key, label], i) => (
                <View
                  key={key}
                  className={`flex-row items-center gap-2 min-h-14 ${i ? "border-t border-border" : ""}`}
                >
                  <View className="flex-1">
                    <Label>{label}</Label>
                  </View>
                  <Switch
                    accessibilityLabel={label}
                    value={draft[key]}
                    onValueChange={(value) => setValue(key, value)}
                    trackColor={{ true: c.forest }}
                  />
                </View>
              ))}
            </View>
            <Tap onPress={() => reset({ ...profile, ...studyDefaults })}>
              <Label bold center tone="forest">
                Restore study defaults
              </Label>
            </Tap>
          </>
        ) : (
          <>
            <Label tone="muted" size={14}>
              Use sample details. This preview is shared on this device.
            </Label>
            <View className="gap-2">
              <Label bold>Avatar</Label>
              <View className="flex-row gap-2">
                {avatars.map((item) => (
                  <Tap
                    key={item}
                    label={item + " avatar"}
                    selected={draft.avatar === item}
                    onPress={() => setValue("avatar", item)}
                    className={`flex-1 items-center py-2 border-2 rounded-2xl ${draft.avatar === item ? "bg-mint border-forest" : "bg-white border-white"}`}
                  >
                    <Avatar small name={item} />
                  </Tap>
                ))}
              </View>
            </View>
            {(
              [
                ["name", "Full name", "Your name", 50],
                ["subjects", "Preferred subjects", "Biology, history", 100],
                ["goal", "Learning goal", "Prepare for my final exams", 140],
              ] as const
            ).map(([key, label, placeholder, max]) => (
              <View key={key} className="gap-2">
                <Label bold>{label}</Label>
                <TextInput
                  accessibilityLabel={label}
                  value={draft[key]}
                  maxLength={max}
                  multiline={key !== "name"}
                  placeholder={placeholder}
                  placeholderTextColor={c.muted}
                  className="min-h-12 rounded-2xl bg-white border border-border px-3 py-3 text-[16px] text-ink font-inter"
                  onChangeText={(text) =>
                    setValue(key, text, { shouldValidate: !!errors[key] })
                  }
                />
                {errors[key] && (
                  <Label tone="error">{errors[key].message}</Label>
                )}
              </View>
            ))}
            <View className="gap-2">
              <Label bold>Education level</Label>
              <View className="flex-row flex-wrap gap-2">
                {education.map((level) => {
                  const active = level === draft.level;
                  return (
                    <Tap
                      key={level}
                      selected={active}
                      onPress={() => setValue("level", active ? "" : level)}
                      className={`justify-center rounded-full px-3 border ${active ? "bg-forest border-forest" : "bg-white border-border"}`}
                    >
                      <Label size={14} tone={active ? "white" : "ink"}>
                        {level}
                      </Label>
                    </Tap>
                  );
                })}
              </View>
            </View>
          </>
        )}
      </Page>
    </KeyboardAvoidingView>
  );
}
