import { AuthService } from "./services";
import { AuthRepository } from "./repo";

export const authRepository = new AuthRepository();

export const authService = new AuthService(authRepository);