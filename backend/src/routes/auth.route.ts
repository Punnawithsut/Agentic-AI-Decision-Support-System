import { Elysia } from "elysia";
import { signInEmailSchema, signUpEmailSchema } from "../domain";
import { authService } from "../service-di";
import { sessionMiddleware } from "../middleware/auth.middleware";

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
        ({ body, request }) => authService.signInEmail(body, request.headers),
        {
            body: signInEmailSchema,
        })
    .use(sessionMiddleware)
    .post(
        "/sign-out",
        ({ request }) => authService.signOut({ headers: request.headers }),
    );
