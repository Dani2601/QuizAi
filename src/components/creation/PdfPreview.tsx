import { useState } from "react";
import { Platform, View } from "react-native";
import { FileText } from "lucide-react-native";
import { shareAsync } from "expo-sharing";
import { Label, Tap, c } from "../ui";

export function PdfPreview({ uri }: { uri: string }) {
  const [failed, setFailed] = useState(false);
  if (Platform.OS === "web") {
    return (
      <View className="gap-1">
        <object
          type="application/pdf"
          data={uri + "#page=1&toolbar=0"}
          width="100%"
          height="230"
          aria-label="PDF preview"
        >
          <Label center>Open the PDF to view its pages.</Label>
        </object>
        <Tap onPress={() => window.open(uri, "_blank", "noopener,noreferrer")}>
          <Label center tone="forest" bold>
            Open PDF
          </Label>
        </Tap>
      </View>
    );
  }
  return (
    <View className="items-center rounded-2xl bg-white border border-border p-5 gap-2">
      <FileText size={54} color={c.error} />
      <Tap
        onPress={async () => {
          setFailed(false);
          try {
            await shareAsync(uri, {
              mimeType: "application/pdf",
              UTI: "com.adobe.pdf",
              dialogTitle: "Choose a PDF viewer",
            });
          } catch {
            setFailed(true);
          }
        }}
      >
        <Label center bold tone="forest">
          Open PDF with…
        </Label>
      </Tap>
      <Label center size={14} tone={failed ? "error" : "muted"}>
        {failed
          ? "Couldn’t open the file. Try replacing it."
          : "Choose a PDF viewer from your device’s share menu."}
      </Label>
    </View>
  );
}
