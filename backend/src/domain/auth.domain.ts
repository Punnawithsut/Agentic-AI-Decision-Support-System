import { t, type Static } from "elysia";

export const signUpEmailSchema = t.Object({
    name: t.String(),
    email: t.String({ format: "email" }),
    password: t.String({ minLength: 8 }),
    image: t.Optional(t.String({ format: "uri" })),
    callbackUrl: t.Optional(t.String({ format: "uri" })),
});

export const signInEmailSchema = t.Object({
    email: t.String({ format: "email" }),
    password: t.String(),
    rememberMe: t.Boolean(),
    callbackUrl: t.Optional(t.String({ format: "uri" })),
});

export type SignUpEmailRequest = Static<typeof signUpEmailSchema>;
export type SignInEmailRequest = Static<typeof signInEmailSchema>;
export type SignOutRequest = { headers: Headers };