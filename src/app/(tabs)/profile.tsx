import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import {
  ChevronRight,
  LogOut,
  Pencil,
  SlidersHorizontal,
  RotateCcw,
  Target,
  BookOpen,
} from "lucide-react-native";
import { Page, Label, c, Button, Tap } from "../../components/ui";
import { Avatar } from "../../components/Avatar";
import { initialProfile, useProfile } from "../../data/profile";

export default function Profile() {
  const { profile: p, failed, retry, save } = useProfile();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function reset() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      await save(initialProfile);
      setConfirm(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page tab>
      <Label size={26} bold>
        Profile
      </Label>
      {failed && (
        <View className="bg-sand rounded-card p-4 gap-2">
          <Label tone="error">
            Couldn’t load your profile. Using preview defaults.
          </Label>
          <Button title="Retry loading" onPress={retry} />
        </View>
      )}
      <View className="rounded-panel bg-mint p-4 gap-4">
        <View className="flex-row gap-3 items-center">
          <Avatar name={p.avatar} />
          <View className="flex-1 gap-1">
            <Label size={22} bold>
              {p.name}
            </Label>
            <Label tone="forest" size={14}>
              {p.level || "Preview learner"}
            </Label>
          </View>
        </View>
        <View className="rounded-card bg-white p-4 gap-3">
          {(
            [
              [BookOpen, "Preferred subjects", p.subjects],
              [Target, "Learning goal", p.goal],
            ] as const
          ).map(([Icon, title, value]) => (
            <View className="flex-row gap-3" key={title}>
              <Icon size={20} color={c.forest} />
              <View className="flex-1 gap-1">
                <Label size={14} bold>
                  {title}
                </Label>
                <Label tone="muted" size={14}>
                  {value || "Not set"}
                </Label>
              </View>
            </View>
          ))}
        </View>
        {!failed && (
          <Button
            title="Edit profile"
            icon={Pencil}
            onPress={() => router.push("/settings")}
          />
        )}
      </View>
      <Label size={20} bold>
        Settings
      </Label>
      <View className="bg-white rounded-card px-4">
        {!failed && (
          <Tap
            className="flex-row items-center gap-3 py-4 border-b border-border"
            onPress={() =>
              router.push({
                pathname: "/settings",
                params: { section: "study" },
              })
            }
          >
            <SlidersHorizontal color={c.forest} size={21} />
            <View className="flex-1 gap-1">
              <Label bold>Study preferences</Label>
              <Label size={14} tone="muted">
                {p.count} questions · {p.difficulty} · Timer{" "}
                {p.timed ? "on" : "off"}
              </Label>
            </View>
            <ChevronRight size={20} color={c.muted} />
          </Tap>
        )}
        {confirm ? (
          <View className="gap-2 py-3">
            <Label bold>Reset profile and preferences?</Label>
            <Label tone="muted" size={14}>
              This restores Daniel and the original settings. History, saved
              questions and flashcard ratings stay on this device.
            </Label>
            {error && (
              <Label tone="error">
                Couldn’t reset your profile. Try again.
              </Label>
            )}
            <Button
              title={busy ? "Resetting…" : "Confirm reset"}
              onPress={reset}
            />
            {!busy && (
              <Tap
                onPress={() => {
                  setConfirm(false);
                  setError(false);
                }}
              >
                <Label center bold>
                  Cancel
                </Label>
              </Tap>
            )}
          </View>
        ) : (
          <Tap
            className="flex-row items-center gap-3 py-4"
            onPress={() => setConfirm(true)}
          >
            <RotateCcw color={c.muted} size={21} />
            <Label>Reset profile</Label>
          </Tap>
        )}
      </View>
      <Label size={14} tone="muted">
        Demo account · Your profile and study activity stay on this device
        across preview sessions.
      </Label>
      <Tap
        className="flex-row justify-center items-center gap-2"
        onPress={() => router.dismissTo("/")}
      >
        <LogOut color={c.forest} size={20} />
        <Label bold tone="forest">
          Exit preview
        </Label>
      </Tap>
    </Page>
  );
}
