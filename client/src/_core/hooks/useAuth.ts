import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { trpc } from "@/lib/trpc";

export function useAuth() {
  const utils = trpc.useUtils();
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const meQuery = trpc.auth.me.useQuery(undefined, { enabled: Boolean(session), retry: false, refetchOnWindowFocus: true, staleTime: 0 });

  useEffect(() => {
    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const queryParams = new URLSearchParams(window.location.search);
    if (hashParams.get("type") === "recovery" || queryParams.get("type") === "recovery") {
      setIsPasswordRecovery(true);
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setSessionLoading(false);
    }).catch(() => { if (active) setSessionLoading(false); });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setSessionLoading(false);
      if (event === "PASSWORD_RECOVERY") setIsPasswordRecovery(true);
      if (event === "SIGNED_OUT") setIsPasswordRecovery(false);
      void utils.auth.me.invalidate();
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [utils.auth.me]);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) {
      if (error.message.toLowerCase().includes("invalid login credentials")) {
        throw new Error("Supabase refuse ces identifiants pour le projet automajorelle. Vérifiez l’adresse e-mail utilisée ou réinitialisez le mot de passe ci-dessous.");
      }
      throw new Error(`Connexion impossible : ${error.message}`);
    }
    await utils.auth.me.invalidate();
  }, [utils.auth.me]);

  const resetPassword = useCallback(async (email: string) => {
    const pathname = window.location.pathname;
    const redirectPath = pathname === "/admin" || pathname === "/admin/vehicules" ? pathname : "/admin";
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}${redirectPath}`,
    });
    if (error) {
      if (/for security purposes/i.test(error.message)) {
        const seconds = error.message.match(/(\d+)\s*seconds?/i)?.[1];
        if (seconds) throw new Error(`Limitation de sécurité : attendez encore ${seconds} s avant de demander un nouvel e-mail.`);
        throw new Error("Supabase impose un délai de sécurité entre les demandes de réinitialisation. Attendez avant de réessayer.");
      }
      throw new Error(`La réinitialisation n’a pas pu être envoyée : ${error.message}`);
    }
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(`Le nouveau mot de passe n’a pas pu être enregistré : ${error.message}`);
    setIsPasswordRecovery(false);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
    await utils.auth.me.invalidate();
  }, [utils.auth.me]);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error("La déconnexion n’a pas pu être finalisée.");
    setSession(null);
    setIsPasswordRecovery(false);
    utils.auth.me.setData(undefined, undefined);
    await utils.auth.me.invalidate();
  }, [utils.auth.me]);

  return useMemo(() => {
    const user = meQuery.data?.user ?? null;
    return {
      user,
      diagnostic: meQuery.data?.diagnostic ?? null,
      loading: sessionLoading || (Boolean(session) && meQuery.isLoading),
      error: meQuery.error ?? null,
      isAuthenticated: Boolean(session),
      isAdmin: user?.role === "admin" || user?.role === "editor",
      isPasswordRecovery,
      login,
      resetPassword,
      updatePassword,
      logout,
      refresh: () => meQuery.refetch(),
    };
  }, [session, sessionLoading, meQuery.data, meQuery.error, meQuery.isLoading, meQuery.refetch, isPasswordRecovery, login, logout, resetPassword, updatePassword]);
}
