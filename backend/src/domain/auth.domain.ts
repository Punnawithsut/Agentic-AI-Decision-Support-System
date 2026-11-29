import { email, z } from "zod";

export const signUpEmailSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string().min(8),
    image: z.string(),
    callbackUrl: z.string().url().optional(),
});

export const signInEmailSchema = z.object({
    email: z.string().email(),
    password: z.string(),
    rememberMe: z.boolean(),
    callbackUrl: z.string().url().optional(),
});

export const signOutSchema = z.object({
    headers: z.instanceof(Headers),
});

export type SignUpEmailRequest = z.infer<typeof signUpEmailSchema>;
export type SignInEmailRequest = z.infer<typeof signInEmailSchema>;
export type SignOutRequest = z.infer<typeof signOutSchema>;