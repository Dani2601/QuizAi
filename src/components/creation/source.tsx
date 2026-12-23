import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Platform } from "react-native";
import * as Documents from "expo-document-picker";
import * as Images from "expo-image-picker";
import * as Clipboard from "expo-clipboard";

export type Kind = "pdf" | "image" | "camera" | "paste" | "write";
export type Source =
  | { kind: "write" | "paste"; text: string }
  | {
      kind: "pdf" | "image" | "camera";
      name: string;
      uri: string;
      size?: number;
    };

const SourceContext = createContext<{
  source: Source | null;
  select: (value: Source | null) => void;
} | null>(null);

export function SourceProvider({ children }: { children: ReactNode }) {
  const [source, select] = useState<Source | null>(null);
  useEffect(() => {
    if (source && "uri" in source && source.uri.startsWith("blob:")) {
      return () => URL.revokeObjectURL(source.uri);
    }
  }, [source]);
  return (
    <SourceContext.Provider value={{ source, select }}>
      {children}
    </SourceContext.Provider>
  );
}

export function useSource() {
  const context = useContext(SourceContext);
  if (!context) throw new Error("Missing SourceProvider");
  return context;
}

class PickerError extends Error {}

async function pick(kind: Kind): Promise<Source | null> {
  if (kind === "write") return { kind, text: "" };
  if (kind === "paste") {
    // A denied clipboard read still allows manual paste in the editor.
    const text = await Clipboard.getStringAsync().catch(() => "");
    return { kind, text };
  }
  if (kind === "pdf") {
    const result = await Documents.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
      base64: false,
    });
    if (result.canceled) return null;
    const { uri, name, size, mimeType } = result.assets[0];
    if (
      !/\.pdf$/i.test(name) ||
      size === 0 ||
      (mimeType &&
        !["application/pdf", "application/octet-stream"].includes(mimeType))
    ) {
      if (uri.startsWith("blob:")) URL.revokeObjectURL(uri);
      throw new PickerError("Choose a non-empty PDF file.");
    }
    return { kind, uri, name, size };
  }
  if (kind === "camera" && Platform.OS !== "web") {
    const permission = await Images.requestCameraPermissionsAsync();
    if (!permission.granted)
      throw new PickerError(
        "Allow camera access in Settings or choose Upload image.",
      );
  }
  const launch =
    kind === "camera"
      ? Images.launchCameraAsync
      : Images.launchImageLibraryAsync;
  const result = await launch({ mediaTypes: ["images"] });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.fileSize === 0 || !asset.uri)
    throw new PickerError("Choose a non-empty image.");
  return {
    kind,
    name: asset.fileName || "Photo of notes",
    uri: asset.uri,
    size: asset.fileSize,
  };
}

export function usePicker() {
  const { select } = useSource();
  const [error, setError] = useState("");
  async function choose(kind: Kind, done: (value: Source) => void) {
    setError("");
    try {
      const source = await pick(kind);
      if (source) {
        select(source);
        done(source);
      }
    } catch (e) {
      setError(
        e instanceof PickerError
          ? e.message
          : "Couldn’t open this source. Try again or choose another option.",
      );
    }
  }
  return { choose, error };
}
