import { AuthRepository, OrganizationRepository } from "./repo";
import { AuthService, OrganizationService } from "./services";

export const authRepository = new AuthRepository();
export const organizationRepository = new OrganizationRepository();

export const authService = new AuthService(authRepository);
export const organizationService = new OrganizationService(
  organizationRepository,
);