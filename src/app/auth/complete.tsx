import { router, useLocalSearchParams } from "expo-router";
import { AuthPage } from "../../components/auth/layout";
import { Label, Button } from "../../components/ui";

export default function Complete() {
  const { flow } = useLocalSearchParams<{ flow?: string }>();
  return (
    <AuthPage title="Preview complete" art="complete">
      <Label center tone="muted">
        {flow === "register"
          ? "You’ve explored registration. No account was created."
          : "You’ve explored password recovery. No password was changed."}
      </Label>
      <Button
        title="Back to Login"
        onPress={() => router.dismissTo("/auth/login")}
      />
    </AuthPage>
  );
}
