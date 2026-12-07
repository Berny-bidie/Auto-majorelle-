import { useCallback, useMemo } from "react";
import { trpc } from "@/lib/trpc";

export function useAuth() {
  const utils = trpc.useUtils();
  const meQuery = trpc.auth.me.useQuery(undefined, { retry: false, refetchOnWindowFocus: true, staleTime: 0 });

  const login = useCallback(async (username: string, password: string) => {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Identifiant ou mot de passe incorrect.");
    await utils.auth.me.invalidate();
  }, [utils.auth.me]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    utils.auth.me.setData(undefined, null);
    await utils.auth.me.invalidate();
  }, [utils.auth.me]);

  const updatePassword = useCallback(async (_password: string) => {
    throw new Error("Le mot de passe administrateur est configuré côté serveur.");
  }, []);

  return useMemo(() => {
    const user = meQuery.data ?? null;
    return {
      user,
      loading: meQuery.isLoading,
      error: meQuery.error ?? null,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin" || user?.role === "editor",
      isPasswordRecovery: false,
      login,
      resetPassword: async () => { throw new Error("La réinitialisation par e-mail n’est pas utilisée pour cet accès direct."); },
      updatePassword,
      logout,
      refresh: () => meQuery.refetch(),
    };
  }, [meQuery.data, meQuery.error, meQuery.isLoading, meQuery.refetch, login, logout, updatePassword]);
}
