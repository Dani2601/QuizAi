import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthPage, LinkButton } from "../../components/auth/layout";
import { Field } from "../../components/auth/Field";
import { loginSchema } from "../../components/auth/validation";
import { Button, Label } from "../../components/ui";

export default function Login() {
  const { control, handleSubmit, reset, setError } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  return (
    <AuthPage title="Welcome back" art="login">
      <Label size={14} tone="muted">
        Use the demo account only. No live sign-in.
      </Label>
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
        placeholder="Enter your password"
      />
      <LinkButton
        title="Forgot password?"
        onPress={() => {
          reset();
          router.push("/auth/forgot");
        }}
      />
      <Button
        title="Log In"
        onPress={handleSubmit(({ email, password }) => {
          if (
            email.toLowerCase() !== "demo@example.com" ||
            password !== "QuizMe123!"
          ) {
            setError("password", {
              message: "Email or password doesn’t match the demo account.",
            });
            return;
          }
          reset();
          router.replace("/home");
        })}
      />
      <LinkButton
        title="New here? Create account"
        onPress={() => router.replace("/auth/register")}
      />
    </AuthPage>
  );
}
