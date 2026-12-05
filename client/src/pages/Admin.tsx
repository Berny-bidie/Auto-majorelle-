import { useState, type FormEvent } from "react";
import { ExternalLink } from "lucide-react";
import { Link, useLocation } from "wouter";
import PageMeta from "@/components/site/PageMeta";
import { SOURCE_MEDIA } from "@shared/siteData";
import { SUPABASE_PROJECT_URL } from "@shared/supabaseProject";
import { useAuth } from "@/_core/hooks/useAuth";
import VehicleManager from "@/components/admin/VehicleManager";
import BlogManager from "@/components/admin/BlogManager";
import LeadInbox from "@/components/admin/LeadInbox";
import SiteSettingsManager from "@/components/admin/SiteSettingsManager";
import DashboardStats from "@/components/admin/DashboardStats";
import BrandManager from "@/components/admin/BrandManager";
import ServiceManager from "@/components/admin/ServiceManager";
import FinancingPartnerManager from "@/components/admin/FinancingPartnerManager";

const tabs = [["statistiques", "Vue d’ensemble"], ["vehicules", "Véhicules"], ["marques", "Marques"], ["services", "Services"], ["financement", "Financement"], ["articles", "Articles"], ["demandes", "Demandes"], ["parametres", "Coordonnées"]] as const;
const configuredSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || SUPABASE_PROJECT_URL;
const supabaseDashboardUrl = `https://supabase.com/dashboard/project/${new URL(configuredSupabaseUrl).hostname.split(".")[0]}`;

export default function AdminPage() {
  const auth = useAuth();
  const [location] = useLocation();
  const [email, setEmail] = useState("bidieberny1@gmail.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordUpdateError, setPasswordUpdateError] = useState("");
  const [passwordUpdatePending, setPasswordUpdatePending] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const section = location.split("/")[2] || "statistiques";

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    setResetMessage("");
    setLoginPending(true);
    try {
      await auth.login(email, password);
      setPassword("");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Connexion impossible.");
    } finally {
      setLoginPending(false);
    }
  };

  const requestPasswordReset = async () => {
    setLoginError("");
    setResetMessage("");
    setResetPending(true);
    try {
      await auth.resetPassword(email);
      setResetMessage("Si un compte existe pour cette adresse, l’e-mail de réinitialisation a été demandé. Consultez aussi les courriers indésirables.");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "La réinitialisation n’a pas pu être demandée.");
    } finally {
      setResetPending(false);
    }
  };

  const submitPasswordUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordUpdateError("");
    if (newPassword.length < 8) {
      setPasswordUpdateError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordUpdateError("Les mots de passe ne correspondent pas.");
      return;
    }
    setPasswordUpdatePending(true);
    try {
      await auth.updatePassword(newPassword);
      setPasswordUpdated(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordUpdateError(error instanceof Error ? error.message : "Le nouveau mot de passe n’a pas pu être enregistré.");
    } finally {
      setPasswordUpdatePending(false);
    }
  };

  return <div className="admin-shell">
    <PageMeta title="Administration — automajorelle" description="Espace privé de gestion automajorelle." noindex />
    <header className="admin-header"><Link href="/" aria-label="automajorelle"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /></Link><div className="admin-header-actions"><Link className="button button-outline-light button-small" href="/">Voir le site</Link>{auth.isAuthenticated && <button className="button button-outline-light button-small" onClick={() => void auth.logout()}>Se déconnecter</button>}</div></header>
    {auth.loading ? <main className="admin-main"><div className="skeleton" /></main> : passwordUpdated ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">ESPACE PRIVÉ</span><h1>Mot de passe mis à jour</h1><p>Votre session Supabase est active. Vous pouvez poursuivre vers la page d’administration demandée.</p><button className="button button-red" type="button" onClick={() => setPasswordUpdated(false)}>Continuer</button></div></main> : auth.isPasswordRecovery ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">RÉINITIALISATION SÉCURISÉE</span><h1>Définir un nouveau mot de passe</h1>{auth.isAuthenticated ? <><p>Choisissez un nouveau mot de passe pour le compte administrateur.</p>{passwordUpdateError && <div className="notice notice-error" role="alert">{passwordUpdateError}</div>}<form className="admin-login-form" onSubmit={submitPasswordUpdate}><label htmlFor="admin-new-password">Nouveau mot de passe</label><input id="admin-new-password" type="password" autoComplete="new-password" required minLength={8} value={newPassword} onChange={event => setNewPassword(event.target.value)} /><label htmlFor="admin-confirm-password">Confirmer le nouveau mot de passe</label><input id="admin-confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} /><button className="button button-red" type="submit" disabled={passwordUpdatePending}>{passwordUpdatePending ? "Enregistrement…" : "Enregistrer le nouveau mot de passe"}</button></form></> : <><p>Ce lien de récupération est invalide ou expiré. Retournez à la page d’administration et demandez un nouvel e-mail.</p><Link className="button button-dark" href="/admin">Retour à /admin</Link></>}</div></main> : !auth.isAuthenticated ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">ESPACE PRIVÉ</span><h1>Administration</h1><p>Connectez-vous avec le compte administrateur autorisé pour gérer le site automajorelle.</p><div className="admin-access-note"><span className="eyebrow">AUTHENTIFICATION SUPABASE</span><p>Adresse de connexion : bidieberny1@gmail.com. Supabase gère le mot de passe et la session.</p><p>Pour accéder au site, ce compte doit aussi être autorisé dans public.admin_users avec le rôle admin ou editor.</p><a href={`${supabaseDashboardUrl}/auth/users`} target="_blank" rel="noreferrer">Ouvrir les utilisateurs Supabase <ExternalLink size={13} /></a><p>Autorisez comme URL de redirection <code>{window.location.origin}/admin</code> et <code>{window.location.origin}/admin/vehicules</code> dans la configuration Auth de ce projet Supabase.</p><a href={`${supabaseDashboardUrl}/auth/url-configuration`} target="_blank" rel="noreferrer">Configurer les URL de redirection Supabase <ExternalLink size={13} /></a></div>{loginError && <div className="notice notice-error" role="alert">{loginError}</div>}{resetMessage && <div className="notice notice-success" role="status">{resetMessage}</div>}<form className="admin-login-form" onSubmit={submitLogin}><label htmlFor="admin-email">E-mail administrateur</label><input id="admin-email" type="email" autoComplete="username" required maxLength={320} value={email} onChange={event => setEmail(event.target.value)} /><label htmlFor="admin-password">Mot de passe</label><input id="admin-password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} /><button className="button button-red" type="submit" disabled={loginPending}>{loginPending ? "Connexion…" : "Se connecter"}</button></form><button type="button" className="text-link" onClick={() => void requestPasswordReset()} disabled={resetPending}>{resetPending ? "Demande en cours…" : "Réinitialiser le mot de passe"}</button><p className="admin-login-route-note">La même connexion sécurisée fonctionne sur /admin et /admin/vehicules; après connexion, vous restez sur le lien que vous avez ouvert.</p><p style={{ marginTop: 18 }}><Link className="link-arrow" href="/">Retour au site</Link></p></div></main> : !auth.isAdmin ? <main className="admin-main"><div className="admin-login-card"><h1>Accès non autorisé</h1>{!auth.diagnostic ? <p role="status">Le contrôle d’accès backend n’a pas répondu. La requête auth.me a échoué ou n’a pas encore abouti; actualisez la page dans quelques secondes.</p> : !auth.diagnostic.tokenPresent ? <p role="status">Le navigateur a une session, mais aucun jeton Bearer n’est arrivé à l’API. Le défaut se situe entre le client et le point d’entrée Preview.</p> : auth.diagnostic.identityVerified !== true ? <p role="status">L’API a reçu un jeton, mais le projet Supabase ne l’a pas validé. Code de diagnostic : {auth.diagnostic.errorCode ?? "non fourni"}.</p> : auth.diagnostic.membershipStatus === "error" ? <p role="status">L’identité est valide, mais la lecture de public.admin_users échoue. Code de diagnostic : {auth.diagnostic.errorCode ?? "non fourni"}.</p> : auth.diagnostic.membershipStatus === "missing" ? <p role="status">L’identité est valide, mais aucune ligne admin_users n’est visible pour ce compte dans le projet Preview. Vérifiez le compte et sa ligne admin.</p> : <p role="status">Le backend a trouvé une ligne d’administration, mais le rôle n’autorise pas cette page. Rôle lu : {auth.diagnostic.role ?? "non défini"}.</p>}{auth.user?.email && <p>Compte reconnu par l’API : {auth.user.email} · rôle : {auth.user.role}</p>}<button className="button button-dark" onClick={() => void auth.logout()}>Changer de compte</button></div></main> : <main className="admin-main">
      <div className="admin-title-row"><div><span className="eyebrow">automajorelle · ESPACE PRIVÉ</span><h1>Gestion du site</h1></div><div className="field-help">Connecté : {auth.user?.email || "administrateur"}</div></div>
      <nav className="admin-tabs" aria-label="Sections d’administration">{tabs.map(([slug, label]) => <Link key={slug} className={`admin-tab ${section === slug ? "admin-tab-active" : ""}`} href={`/admin/${slug}`}>{label}</Link>)}</nav>
      {section === "statistiques" && <DashboardStats />}{section === "vehicules" && <VehicleManager />}{section === "marques" && <BrandManager />}{section === "services" && <ServiceManager />}{section === "financement" && <FinancingPartnerManager />}{section === "articles" && <BlogManager />}{section === "demandes" && <LeadInbox />}{section === "parametres" && <SiteSettingsManager />}{!tabs.some(([slug]) => slug === section) && <div className="admin-card">Section inconnue. Choisissez un onglet.</div>}
    </main>}
  </div>;
}
