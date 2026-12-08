import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import PageMeta from "@/components/site/PageMeta";
import { SOURCE_MEDIA } from "@shared/siteData";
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

export default function AdminPage() {
  const auth = useAuth();
  const [location] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordUpdateError, setPasswordUpdateError] = useState("");
  const [passwordUpdatePending, setPasswordUpdatePending] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const section = location.split("/")[2] || "statistiques";

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    setLoginPending(true);
    try {
      if (username.trim().toLowerCase() !== "automajorelle") {
        throw new Error("Identifiant administrateur incorrect.");
      }
      await auth.login(username, password);
      setPassword("");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Connexion impossible.");
    } finally {
      setLoginPending(false);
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
    {auth.loading ? <main className="admin-main"><div className="skeleton" /></main> : passwordUpdated ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">ESPACE PRIVÉ</span><h1>Mot de passe serveur configuré</h1><p>La session directe du backend est active. Vous pouvez poursuivre vers la page d’administration demandée.</p><button className="button button-red" type="button" onClick={() => setPasswordUpdated(false)}>Continuer</button></div></main> : auth.isPasswordRecovery ? <main className="admin-main"><div className="admin-login-card"><h1>Réinitialisation indisponible</h1><p>Cette administration utilise uniquement la connexion directe du backend. Revenez à /admin pour vous connecter.</p><Link className="button button-dark" href="/admin">Retour à /admin</Link></div></main> : !auth.isAuthenticated ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">ESPACE PRIVÉ</span><h1>Administration</h1><p>Connectez-vous avec le compte administrateur autorisé pour gérer le site automajorelle.</p><div className="admin-access-note"><span className="eyebrow">ACCÈS ADMINISTRATEUR</span><p>Utilisez l’identifiant <strong>automajorelle</strong> et le mot de passe configuré côté serveur.</p><p>L’authentification directe est gérée par le backend avec une session sécurisée.</p></div>{loginError && <div className="notice notice-error" role="alert">{loginError}</div>}<form className="admin-login-form" onSubmit={submitLogin}><label htmlFor="admin-username">Identifiant administrateur</label><input id="admin-username" type="text" autoComplete="username" required minLength={1} maxLength={40} value={username} onChange={event => setUsername(event.target.value)} placeholder="automajorelle" /><label htmlFor="admin-password">Mot de passe</label><input id="admin-password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} /><button className="button button-red" type="submit" disabled={loginPending}>{loginPending ? "Connexion…" : "Se connecter"}</button></form><p className="admin-login-route-note">La même connexion sécurisée fonctionne sur /admin et /admin/vehicules; après connexion, vous restez sur le lien que vous avez ouvert.</p><p style={{ marginTop: 18 }}><Link className="link-arrow" href="/">Retour au site</Link></p></div></main> : <main className="admin-main">
      <div className="admin-title-row"><div><span className="eyebrow">automajorelle · ESPACE PRIVÉ</span><h1>Gestion du site</h1></div><div className="field-help">Connecté : administrateur</div></div>
      <nav className="admin-tabs" aria-label="Sections d’administration">{tabs.map(([slug, label]) => <Link key={slug} className={`admin-tab ${section === slug ? "admin-tab-active" : ""}`} href={`/admin/${slug}`}>{label}</Link>)}</nav>
      {section === "statistiques" && <DashboardStats />}{section === "vehicules" && <VehicleManager />}{section === "marques" && <BrandManager />}{section === "services" && <ServiceManager />}{section === "financement" && <FinancingPartnerManager />}{section === "articles" && <BlogManager />}{section === "demandes" && <LeadInbox />}{section === "parametres" && <SiteSettingsManager />}{!tabs.some(([slug]) => slug === section) && <div className="admin-card">Section inconnue. Choisissez un onglet.</div>}
    </main>}
  </div>;
}
