import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthPage, LinkButton } from "../../components/auth/layout";
import { Field } from "../../components/auth/Field";
import { recoverySchema } from "../../components/auth/validation";
import { Button, Label } from "../../components/ui";

export default function Forgot() {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(recoverySchema),
    defaultValues: { email: "" },
  });
  return (
    <AuthPage title="Forgot password?" art="forgot">
      <Label tone="muted">
        Enter a sample email to preview password recovery. No email will be
        sent.
      </Label>
      <Field
        control={control}
        name="email"
        label="Email"
        placeholder="Enter your email"
      />
      <Button
        title="Preview Code"
        onPress={handleSubmit(() =>
          router.push({
            pathname: "/auth/verify",
            params: { flow: "recovery" },
          }),
        )}
      />
      <LinkButton
        title="Back to login"
        onPress={() => router.dismissTo("/auth/login")}
      />
    </AuthPage>
  );
}
