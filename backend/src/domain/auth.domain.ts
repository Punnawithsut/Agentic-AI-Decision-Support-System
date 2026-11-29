import { z } from "zod";

export const signUpEmailSchema = z.object({
    name: z.string().meta({ examples: ["Ada Lovelace"] }),
    email: z.string().email().meta({ examples: ["ada@example.com"] }),
    password: z.string().min(8).meta({ examples: ["use-a-strong-password"] }),
    image: z.string().meta({ examples: ["https://example.com/avatar.png"] }),
    callbackUrl: z.string().url().optional().meta({ examples: ["http://localhost:3000"] }),
}).meta({
    examples: [{
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "use-a-strong-password",
        image: "https://example.com/avatar.png",
        callbackUrl: "http://localhost:3000",
    }],
});

export const signInEmailSchema = z.object({
    email: z.string().email().meta({ examples: ["ada@example.com"] }),
    password: z.string().meta({ examples: ["use-a-strong-password"] }),
    rememberMe: z.boolean().meta({ examples: [true] }),
    callbackUrl: z.string().url().optional().meta({ examples: ["http://localhost:3000"] }),
}).meta({
    examples: [{
        email: "ada@example.com",
        password: "use-a-strong-password",
        rememberMe: true,
        callbackUrl: "http://localhost:3000",
    }],
});

export const signOutSchema = z.object({
    headers: z.instanceof(Headers),
});

export type SignUpEmailRequest = z.infer<typeof signUpEmailSchema>;
export type SignInEmailRequest = z.infer<typeof signInEmailSchema>;
export type SignOutRequest = z.infer<typeof signOutSchema>;