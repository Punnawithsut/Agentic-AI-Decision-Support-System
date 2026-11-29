import { Elysia } from "elysia";
import { API_PREFIX } from "../config/api";
import { signInEmailSchema, signUpEmailSchema } from "../domain";
import { authService } from "../service-di";

export const app = new Elysia({
    prefix: `${API_PREFIX}/auth`,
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
    .post("/sign-out", ({ request }) =>
        authService.signOut({ headers: request.headers }),
    );
