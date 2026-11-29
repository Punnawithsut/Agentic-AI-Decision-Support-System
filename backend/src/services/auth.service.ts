import {
    Error,
    type SignUpEmailRequest,
    type SignInEmailRequest,
    type SignOutRequest,
} from "../domain";
import { auth } from "../lib/auth";
import { AuthRepository } from "../repo";

export class AuthService {
    constructor(private readonly authRepository: AuthRepository) {}

    async signUpEmail(data: SignUpEmailRequest, headers: Headers) {
        const existingUser = await this.authRepository.findByEmail(data.email);

        if (existingUser) {
            throw new Error.Conflict("Email already registered");
        }

        return await auth.api.signUpEmail({
            body: {
                name: data.name,
                email: data.email,
                password: data.password,
            },
            headers,
            asResponse: true,
        });
    }

    async signInEmail(data: SignInEmailRequest, headers: Headers) {
        return await auth.api.signInEmail({
            body: {
                email: data.email,
                password: data.password,
                rememberMe: data.rememberMe,
            },
            headers,
            asResponse: true,
        });
    }

    async signOut(data: SignOutRequest) {
        return await auth.api.signOut({
            headers: data.headers,
            asResponse: true,
        });
    }
}