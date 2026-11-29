import {
    Error,
    type SignUpEmailRequest,
    type SignInEmailRequest,
    type SignOutRequest,
    signUpEmailSchema,
    signInEmailSchema,
    signOutSchema,
} from "../domain";
import { auth } from "../lib/auth";

export class AuthService {
    async signUpEmail(data: SignUpEmailRequest) {
        const parsed = signUpEmailSchema.safeParse(data);
        if (!parsed.success) {
            throw new Error.BadRequest(parsed.error.message);
        }

        return await auth.api.signUpEmail({
            body: {
                name: parsed.data.name,
                email: parsed.data.email,
                password: parsed.data.password,
            }
        });
    }

    async signInEmail(data: SignInEmailRequest) {
        const parsed = signInEmailSchema.safeParse(data);
        if (!parsed.success) {
            throw new Error.BadRequest(parsed.error.message);
        }

        return await auth.api.signInEmail({
            body: {
                email: parsed.data.email,
                password: parsed.data.password,
                rememberMe: parsed.data.rememberMe,
            }
        });
    }

    async signOut(data: SignOutRequest) {
        const parsed = signOutSchema.safeParse(data);
        if (!parsed.success) {
            throw new Error.BadRequest(parsed.error.message);
        }

        return await auth.api.signOut({
            headers: parsed.data.headers,
        });
    }
}