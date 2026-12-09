export const ADMIN_LOGIN_ID = "automajorelle";

export function isAdminLogin(login: string): boolean {
  return login.trim().toLocaleLowerCase("en-US") === ADMIN_LOGIN_ID;
}
