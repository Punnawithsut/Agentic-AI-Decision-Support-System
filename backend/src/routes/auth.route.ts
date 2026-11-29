import { Elysia } from "elysia";
import { signInEmailSchema, signUpEmailSchema } from "../domain";
import { authService } from "../service-di";

export const app = new Elysia({
    prefix: "/auth",
    tags: ["Auth",]
})
    .post("/sign-up",
        ({ body }) => authService.signUpEmail(body),
        {
            body: signUpEmailSchema,
        })
    .post("/sign-in",
        ({ body }) => authService.signInEmail(body),
        {
            body: signInEmailSchema,
        })
    .post("/sign-out", ({ request }) => authService.signOut({ headers: request.headers }));
