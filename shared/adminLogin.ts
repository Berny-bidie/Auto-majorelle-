export const ADMIN_LOGIN_ID = "automajorelle";
export const ADMIN_AUTH_EMAIL = "bidieberny1@gmail.com";

export function resolveAdminLogin(login: string): string {
  if (login.trim().toLocaleLowerCase("en-US") !== ADMIN_LOGIN_ID) {
    throw new Error("Identifiant ou mot de passe incorrect.");
  }
  return ADMIN_AUTH_EMAIL;
}
