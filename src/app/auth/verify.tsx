import { useState } from "react";
import { TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AuthPage, LinkButton, Notice } from "../../components/auth/layout";
import { Button, Label } from "../../components/ui";

const sampleCodes = ["123456", "654321"];

export default function Verify() {
  const { flow } = useLocalSearchParams<{ flow?: string }>();
  const register = flow === "register";
  const [sample, setSample] = useState(0);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [focused, focus] = useState(false);
  function verify() {
    if (code.length !== 6) return setError("Enter all six digits.");
    if (code !== sampleCodes[sample])
      return setError("Use the sample code shown above.");
    if (register)
      router.replace({
        pathname: "/auth/complete",
        params: { flow: "register" },
      });
    else router.replace("/auth/reset");
  }
  return (
    <AuthPage title="Verify your email" art="verify">
      <Notice>
        Enter the sample code {sampleCodes[sample]}. No email was sent.
      </Notice>
      <View className="gap-2">
        <View className="flex-row gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <View
              key={i}
              accessible={false}
              className={`flex-1 h-14 justify-center rounded-xl border bg-white ${error ? "border-error" : focused && i === Math.min(code.length, 5) ? "border-forest" : "border-border"}`}
            >
              <Label size={22} bold center>
                {code[i]}
              </Label>
            </View>
          ))}
          <TextInput
            accessibilityLabel="Six-digit code"
            keyboardType="number-pad"
            autoComplete="off"
            caretHidden
            onFocus={() => focus(true)}
            onBlur={() => focus(false)}
            onSubmitEditing={verify}
            value={code}
            onChangeText={(text) => {
              setCode(text.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            className="absolute inset-0 h-full w-full text-transparent"
          />
        </View>
        {error && (
          <View accessibilityRole="alert">
            <Label tone="error" size={14}>
              {error}
            </Label>
          </View>
        )}
      </View>
      <Button title="Verify Code" onPress={verify} />
      <LinkButton
        title="New sample code"
        onPress={() => {
          setCode("");
          setError("");
          setSample(1 - sample);
        }}
      />
      <LinkButton
        title="Change email"
        onPress={() =>
          router.dismissTo(register ? "/auth/register" : "/auth/forgot")
        }
      />
    </AuthPage>
  );
}
