import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import PageMeta from "@/components/site/PageMeta";
import { SOURCE_MEDIA } from "@shared/siteData";
import { ADMIN_LOGIN_ID, isAdminLogin } from "@shared/adminLogin";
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
  const [username, setUsername] = useState(ADMIN_LOGIN_ID);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const section = location.split("/")[2] || "statistiques";

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    setLoginPending(true);
    try {
      if (!isAdminLogin(username) && !username.trim().includes("@")) {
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

  return <div className="admin-shell">
    <PageMeta title="Administration — automajorelle" description="Espace privé de gestion automajorelle." noindex />
    <header className="admin-header"><Link href="/" aria-label="automajorelle"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /></Link><div className="admin-header-actions"><Link className="button button-outline-light button-small" href="/">Voir le site</Link>{auth.isAuthenticated && <button className="button button-outline-light button-small" onClick={() => void auth.logout()}>Se déconnecter</button>}</div></header>
    {auth.loading ? <main className="admin-main"><div className="skeleton" /></main> : !auth.isAuthenticated ? <main className="admin-main"><div className="admin-login-card"><img src={SOURCE_MEDIA.logo} alt="automajorelle" /><span className="eyebrow">ESPACE PRIVÉ</span><h1>Administration</h1><p>Connectez-vous avec le compte administrateur autorisé pour gérer le site automajorelle.</p><div className="admin-access-note"><span className="eyebrow">ACCÈS ADMINISTRATEUR</span><p>Utilisez <strong>automajorelle</strong> ou l’adresse e-mail administrateur, avec le mot de passe correspondant.</p><p>La connexion vérifie le secret d’administration et le compte Supabase autorisé.</p></div>{loginError && <div className="notice notice-error" role="alert">{loginError}</div>}<form className="admin-login-form" onSubmit={submitLogin}><label htmlFor="admin-username">Identifiant administrateur</label><input id="admin-username" type="text" autoComplete="username" required minLength={1} maxLength={120} value={username} onChange={event => setUsername(event.target.value)} placeholder="automajorelle ou votre e-mail" /><label htmlFor="admin-password">Mot de passe</label><input id="admin-password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} /><button className="button button-red" type="submit" disabled={loginPending}>{loginPending ? "Connexion…" : "Se connecter"}</button></form><p className="admin-login-route-note">La même connexion sécurisée fonctionne sur /admin et /admin/vehicules; après connexion, vous restez sur le lien que vous avez ouvert.</p><p style={{ marginTop: 18 }}><Link className="link-arrow" href="/">Retour au site</Link></p></div></main> : <main className="admin-main">
      <div className="admin-title-row"><div><span className="eyebrow">automajorelle · ESPACE PRIVÉ</span><h1>Gestion du site</h1></div><div className="field-help">Connecté : administrateur</div></div>
      <nav className="admin-tabs" aria-label="Sections d’administration">{tabs.map(([slug, label]) => <Link key={slug} className={`admin-tab ${section === slug ? "admin-tab-active" : ""}`} href={`/admin/${slug}`}>{label}</Link>)}</nav>
      {section === "statistiques" && <DashboardStats />}{section === "vehicules" && <VehicleManager />}{section === "marques" && <BrandManager />}{section === "services" && <ServiceManager />}{section === "financement" && <FinancingPartnerManager />}{section === "articles" && <BlogManager />}{section === "demandes" && <LeadInbox />}{section === "parametres" && <SiteSettingsManager />}{!tabs.some(([slug]) => slug === section) && <div className="admin-card">Section inconnue. Choisissez un onglet.</div>}
    </main>}
  </div>;
}
