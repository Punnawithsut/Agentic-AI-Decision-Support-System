import {
    Error,
    type SignUpEmailRequest,
    type SignInEmailRequest,
    type SignOutRequest,
} from "../domain";
import { auth } from "../lib/auth";

export class AuthService {
    async signUpEmail(data: SignUpEmailRequest) {
        return await auth.api.signUpEmail({
            body: {
                name: data.name,
                email: data.email,
                password: data.password,
            }
        });
    }

    async signInEmail(data: SignInEmailRequest) {
        return await auth.api.signInEmail({
            body: {
                email: data.email,
                password: data.password,
                rememberMe: data.rememberMe,
            }
        });
    }

    async signOut(data: SignOutRequest) {
        return await auth.api.signOut({
            headers: data.headers,
        });
    }
}