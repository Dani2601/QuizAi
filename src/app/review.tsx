import { useEffect, useState } from "react";
import {
  Image,
  useWindowDimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  View,
} from "react-native";
import { ChevronDown } from "lucide-react-native";
import { Back, Button, Label, Page, Tap, c } from "../components/ui";
import { Source, useSource, usePicker } from "../components/creation/source";
import { PdfPreview } from "../components/creation/PdfPreview";
import { Preparing } from "../components/creation/Preparing";
import { MaterialIcon } from "../components/Materials";
import { MaterialDetails } from "../components/MaterialDetails";

const subjects = ["Biology", "History", "Mathematics", "Other"];
function initialTitle(source: Source) {
  return "name" in source ? source.name.replace(/\.[^.]+$/, "") : "";
}

export default function Review() {
  const { source, select } = useSource();
  useEffect(() => () => select(null), [select]);
  if (!source)
    return (
      <Page>
        <Back />
        <Label>Choose a source from Create to review your material.</Label>
      </Page>
    );
  return <Editor source={source} />;
}

function Editor({ source }: { source: Source }) {
  const { width, height } = useWindowDimensions();
  const { choose, error } = usePicker();
  const [title, setTitle] = useState(initialTitle(source));
  const [subject, setSubject] = useState("");
  const [expanded, expand] = useState(false);
  const [text, setText] = useState("text" in source ? source.text : "");
  const [failed, fail] = useState(false);
  const [checked, check] = useState(false);
  const [stage, setStage] = useState<"review" | "preparing" | "ready">(
    "review",
  );
  const type =
    source.kind === "pdf"
      ? "PDF Document"
      : "uri" in source
        ? "Image"
        : "Study notes";
  const validation = !title.trim()
    ? "Enter a title."
    : !subject.trim()
      ? "Choose or enter a subject."
      : "text" in source && !text.trim()
        ? "Enter your notes."
        : failed
          ? "Replace the unreadable image."
          : "";
  if (stage === "ready")
    return (
      <MaterialDetails
        draft={{ title: title.trim(), subject: subject.trim(), type }}
      />
    );
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Page
        footer={
          <>
            {checked && validation && (
              <View accessibilityRole="alert">
                <Label tone="error">{validation}</Label>
              </View>
            )}
            <Button
              title="Prepare material"
              onPress={() => {
                Keyboard.dismiss();
                check(true);
                if (!validation) setStage("preparing");
              }}
            />
          </>
        }
      >
        <Back />
        <Label bold size={26}>
          Review material
        </Label>
        {"uri" in source && (
          <View className="gap-3 flex-row items-center rounded-2xl border border-border p-3">
            <MaterialIcon type={type} />
            <View className="flex-1">
              <Label bold>{source.name}</Label>
              <Label tone="muted" size={13}>
                {type}
                {source.size
                  ? " · " +
                    (source.size >= 1048576
                      ? (source.size / 1048576).toFixed(1) + " MB"
                      : Math.ceil(source.size / 1024) + " KB")
                  : ""}
              </Label>
            </View>
            <Tap
              onPress={() =>
                choose(source.kind, (next) => {
                  if (title === initialTitle(source))
                    setTitle(initialTitle(next));
                  fail(false);
                })
              }
            >
              <Label bold tone="forest" size={14}>
                Replace
              </Label>
            </Tap>
          </View>
        )}
        {error && <Label tone="error">{error}</Label>}
        <View className="gap-1">
          <Label bold>Title</Label>
          <TextInput
            accessibilityLabel="Title"
            value={title}
            onChangeText={setTitle}
            placeholder="Material title"
            placeholderTextColor={c.muted}
            className="bg-white rounded-xl border border-border min-h-12 px-3 py-0 text-[16px] font-inter text-ink"
          />
        </View>
        <View className="gap-1">
          <Label bold>Subject</Label>
          <View className="flex-row items-center rounded-xl border border-border bg-white pl-3">
            <TextInput
              accessibilityLabel="Subject"
              value={subject}
              onChangeText={setSubject}
              placeholder="Choose or type a subject"
              placeholderTextColor={c.muted}
              className="flex-1 min-w-0 min-h-12 py-0 text-[16px] font-inter text-ink"
            />
            <Tap
              label="Choose subject"
              onPress={() => {
                Keyboard.dismiss();
                expand(!expanded);
              }}
              className="items-center justify-center w-11"
            >
              <ChevronDown color={c.ink} />
            </Tap>
          </View>
          {expanded && (
            <View className="rounded-xl border border-border bg-white px-3">
              {subjects.map((s) => (
                <Tap
                  key={s}
                  onPress={() => {
                    setSubject(s);
                    expand(false);
                  }}
                >
                  <Label>{s}</Label>
                </Tap>
              ))}
            </View>
          )}
        </View>
        {"uri" in source ? (
          <View className="gap-2">
            <Label bold size={19}>
              {source.kind === "pdf" ? "Page preview" : "Image preview"}
            </Label>
            {source.kind === "pdf" ? (
              <PdfPreview uri={source.uri} />
            ) : failed ? (
              <Label tone="error">
                Couldn’t display this image. Choose Replace to try another.
              </Label>
            ) : (
              <Image
                accessibilityLabel="Selected notes"
                source={{ uri: source.uri }}
                resizeMode="contain"
                className="self-center rounded-xl bg-white"
                style={{
                  width: Math.min(600, width) - 32,
                  height: Math.min(256, height * 0.32),
                }}
                onError={() => fail(true)}
              />
            )}
          </View>
        ) : (
          <View className="gap-2">
            <Label bold size={19}>
              Notes
            </Label>
            <TextInput
              accessibilityLabel="Notes"
              multiline
              textAlignVertical="top"
              value={text}
              onChangeText={setText}
              placeholder={
                source.kind === "paste"
                  ? "Paste your notes here"
                  : "Write your notes here"
              }
              placeholderTextColor={c.muted}
              className="rounded-xl bg-white border border-border font-inter text-[16px] text-ink p-3 h-56"
            />
          </View>
        )}
        <Label size={13} tone="muted">
          Local preview only. You’ll see sample questions without uploading your
          material.
        </Label>
      </Page>
      {stage === "preparing" && (
        <Preparing
          name={"name" in source ? source.name : title.trim()}
          cancel={() => setStage("review")}
          finish={() => setStage("ready")}
        />
      )}
    </KeyboardAvoidingView>
  );
}
