import { Elysia } from "elysia";
import { signInEmailSchema, signUpEmailSchema } from "../domain";
import { authService } from "../service-di";

export const app = new Elysia({
    prefix: "/auth",
})
    .post("/signUp", 
        ({ body }) => authService.signUpEmail(body), 
        {
            body: signUpEmailSchema,
        })
    .post("/signIn", 
        ({ body }) => authService.signInEmail(body),
        {
            body: signInEmailSchema,
        })
    .post("/signOut", ({ request }) =>
        authService.signOut({ headers: request.headers }),
    );
