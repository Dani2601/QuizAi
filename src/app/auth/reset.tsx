import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthPage } from "../../components/auth/layout";
import { Field } from "../../components/auth/Field";
import { resetSchema } from "../../components/auth/validation";
import { Button, Label } from "../../components/ui";

export default function Reset() {
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirm: "" },
  });
  return (
    <AuthPage title="Reset password" art="reset">
      <Label tone="muted">Try a sample password. Nothing will be saved.</Label>
      <Field
        control={control}
        name="password"
        label="New password"
        placeholder="At least 8 characters"
      />
      <Field
        control={control}
        name="confirm"
        label="Confirm password"
        placeholder="Confirm your password"
      />
      <Button
        title="Reset Password"
        onPress={handleSubmit(() => {
          reset();
          router.replace("/auth/complete");
        })}
      />
    </AuthPage>
  );
}
