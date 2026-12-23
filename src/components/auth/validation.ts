import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address.");
const password = z.string().min(8, "Use at least 8 characters.");
const credentials = z.object({
  password,
  confirm: z.string().min(1, "Confirm your password."),
});
const match = (values: z.infer<typeof credentials>) =>
  values.password === values.confirm;
const mismatch = { path: ["confirm"], message: "Passwords don’t match." };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});
export const registrationSchema = credentials
  .extend({ name: z.string().trim().min(1, "Enter your full name."), email })
  .refine(match, mismatch);
export const recoverySchema = z.object({ email });
export const resetSchema = credentials.refine(match, mismatch);
