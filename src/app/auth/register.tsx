import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthPage, LinkButton } from "../../components/auth/layout";
import { Field } from "../../components/auth/Field";
import { registrationSchema } from "../../components/auth/validation";
import { Button, Label } from "../../components/ui";

export default function Register() {
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });
  return (
    <AuthPage title="Create account" art="register">
      <Label size={14} tone="muted">
        Use sample details only. No account will be created.
      </Label>
      <Field
        control={control}
        name="name"
        label="Full name"
        placeholder="Enter your full name"
      />
      <Field
        control={control}
        name="email"
        label="Email"
        placeholder="Enter your email"
      />
      <Field
        control={control}
        name="password"
        label="Password"
        placeholder="At least 8 characters"
      />
      <Field
        control={control}
        name="confirm"
        label="Confirm password"
        placeholder="Confirm your password"
      />
      <Button
        title="Create Account"
        onPress={handleSubmit(() => {
          reset();
          router.push({
            pathname: "/auth/verify",
            params: { flow: "register" },
          });
        })}
      />
      <LinkButton
        title="Already registered? Log in"
        onPress={() => router.replace("/auth/login")}
      />
    </AuthPage>
  );
}
