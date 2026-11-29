import { Elysia } from "elysia";
import { Error } from "../domain";
import { auth } from "../lib/auth";

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

async function getSession(headers: Headers): Promise<AuthSession> {
    const session = await auth.api.getSession({ headers });

    if (!session) {
        throw new Error.Unauthorized("Authentication required");
    }

    return session;
}

export const useSessionMiddleware = new Elysia({ name: "useSessionMiddleware" })
    .derive(async ({ request }) => ({
        session: await getSession(request.headers),
    }));

export const useAdminSessionMiddleware = new Elysia({ name: "useAdminSessionMiddleware" })
    .derive(async ({ request }) => {
        const session = await getSession(request.headers);

        if (session.user.role !== "admin") {
            throw new Error.Forbidden("Admin access required");
        }

        return { session };
    });
