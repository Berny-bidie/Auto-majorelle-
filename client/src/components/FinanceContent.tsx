import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Clock3, FileText, HelpCircle, Info, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import PageMeta from "@/components/site/PageMeta";
import { Notice, PageIntro, Reveal } from "@/components/site/Shared";
import { trpc } from "@/lib/trpc";

function formatDh(value: number) {
  return `${Math.round(value).toLocaleString("fr-MA")} DH`;
}

const referencePartners = ["Bank Al Yousr", "SOFAC", "Wafasalaf", "Salafin", "Maghrebail", "Vivalis Salaf"];

export default function FinancePage() {
  const settings = trpc.automajorel.site.settings.useQuery();
  const partners = trpc.automajorel.site.financingPartners.useQuery();
  const mutation = trpc.automajorel.leads.financing.useMutation();
  const [price, setPrice] = useState(250000);
  const [down, setDown] = useState(50000);
  const [months, setMonths] = useState(48);
  const [submissionId, setSubmissionId] = useState(() => crypto.randomUUID());
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const confirmedPartner = partners.data?.find((partner) =>
    partner.annualRate !== null &&
    partner.minTermMonths !== null &&
    partner.maxTermMonths !== null &&
    partner.minTermMonths <= partner.maxTermMonths,
  ) ?? null;
  const partnerCards = partners.data?.length
    ? partners.data.map((partner) => ({ ...partner, isReference: false }))
    : referencePartners.map((name, index) => ({
        id: `reference-${index}`,
        name,
        logoUrl: null,
        description: "Organisme financier référencé pour l’étude de votre projet.",
        termsSummary: null,
        annualRate: null,
        minTermMonths: null,
        maxTermMonths: null,
        isReference: true,
      }));

  // Les valeurs de la maquette sont utilisables pour essayer le calculateur,
  // mais ne sont jamais présentées comme une offre ou un barème Auto Majorelle.
  const demoRate = 7;
  const demoTerms = [12, 24, 36, 48, 60, 72];

  const terms = useMemo(() => {
    if (!confirmedPartner?.minTermMonths || !confirmedPartner.maxTermMonths) return [];
    const commonTerms = [12, 24, 36, 48, 60, 72, 84, 96, 108, 120];
    return [...new Set([
      confirmedPartner.minTermMonths,
      confirmedPartner.maxTermMonths,
      ...commonTerms.filter((value) => value >= confirmedPartner.minTermMonths! && value <= confirmedPartner.maxTermMonths!),
    ])].sort((a, b) => a - b);
  }, [confirmedPartner]);

  const simulationRate = confirmedPartner?.annualRate ?? demoRate;
  const simulationTerms = confirmedPartner ? terms : demoTerms;

  useEffect(() => {
    if (terms.length && !terms.includes(months)) setMonths(terms[0]!);
  }, [terms, months]);

  const priceIsValid = Number.isFinite(price) && price > 0;
  const downIsValid = Number.isFinite(down) && down >= 0 && down <= price;
  const configLoading = settings.isLoading || partners.isLoading;
  const configError = settings.error || partners.error;
  const calculatorReady = Boolean(simulationTerms.includes(months) && priceIsValid && downIsValid);
  const monthly = useMemo(() => {
    if (!calculatorReady) return null;
    const principal = price - down;
    const monthlyRate = simulationRate / 1200;
    if (principal <= 0) return 0;
    return monthlyRate === 0 ? principal / months : principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  }, [calculatorReady, down, months, price, simulationRate]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSent(false);
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("consent") !== "on") {
      setError("Veuillez accepter l’utilisation de vos coordonnées pour envoyer votre demande.");
      return;
    }
    if (!priceIsValid || !downIsValid) {
      setError("Vérifiez le prix du véhicule et le montant de l’apport avant d’envoyer votre demande.");
      return;
    }
    try {
      await mutation.mutateAsync({
        submissionId,
        name: String(data.get("name") || ""),
        phone: String(data.get("phone") || ""),
        email: String(data.get("email") || ""),
        message: String(data.get("message") || ""),
        consent: true,
        website: String(data.get("website") || ""),
        vehiclePrice: price,
        downPayment: down,
        termMonths: terms.includes(months) ? months : null,
        annualRate: confirmedPartner?.annualRate ?? null,
      });
      setSent(true);
      form.reset();
      setSubmissionId(crypto.randomUUID());
    } catch {
      setError("La demande n’a pas pu être enregistrée. Appelez-nous pour en parler.");
    }
  };

  return <>
    <PageMeta title="Financement automobile à Marrakech — Auto Majorelle" description="Préparez votre projet de financement automobile à Marrakech avec des informations distinctes entre simulation indicative, conditions confirmées et demande d’étude." />
    <PageIntro eyebrow="FINANCEMENT AUTO" title="Préparer votre projet, sans promesse floue." intro="Décrivez votre projet à l’équipe Auto Majorelle. Les taux, durées, frais et conditions d’acceptation ne sont affichés comme confirmés qu’après validation par l’organisme concerné." image="/assets/showroom/interior-porsche-macan.jpg" imagePosition="center 55%" />

    <section className="page-content finance-page"><div className="container">
      <div className="finance-intro-grid">
        <Reveal><div className="finance-lead-copy"><span className="eyebrow">UN CADRE CLAIR</span><h2>Une demande d’étude, pas une promesse de crédit.</h2><p>Le prix d’un véhicule ne suffit pas à déterminer une mensualité. Le résultat dépend du montant financé, de la durée, du taux, des frais éventuels, de l’assurance et de l’étude de votre dossier.</p><div className="finance-proof-row"><span><ShieldCheck size={17} /> Informations vérifiées</span><span><Clock3 size={17} /> Conditions à jour</span></div></div></Reveal>
        <Reveal delay={80}><div className="finance-status-card"><span className="eyebrow">ÉTAT DES CONDITIONS</span>{configLoading ? <><div className="finance-status-title"><span className="status-dot status-dot-loading" /> Vérification en cours</div><p>Les conditions publiées sont en cours de chargement.</p></> : configError ? <><div className="finance-status-title"><span className="status-dot status-dot-error" /> Conditions indisponibles</div><p>Les données de financement confirmées n’ont pas pu être chargées.</p><button className="button button-light" type="button" onClick={() => { void settings.refetch(); void partners.refetch(); }}><RefreshCw size={14} /> Réessayer</button></> : confirmedPartner ? <><div className="finance-status-title"><span className="status-dot status-dot-success" /> Conditions publiées</div><p>{confirmedPartner.name} · taux annuel {confirmedPartner.annualRate}% · durée de {confirmedPartner.minTermMonths} à {confirmedPartner.maxTermMonths} mois.</p></> : <><div className="finance-status-title"><span className="status-dot status-dot-muted" /> En attente de confirmation</div><p>Aucun barème complet — taux et durée — n’est actuellement publié. Le formulaire reste disponible pour demander une étude.</p></>}</div></Reveal>
      </div>

      <div className="finance-main-grid">
        <Reveal><div className="calculator calculator-improved">
          <div className="calculator-heading"><span className="eyebrow eyebrow-light">SIMULATION INDICATIVE</span><span className="calculator-pulse" aria-hidden="true" /></div>
          <h2>{confirmedPartner ? `Estimer avec ${confirmedPartner.name}` : "Simulateur de crédit"}</h2>
          <p>{confirmedPartner ? "Les paramètres ci-dessous viennent d’un partenaire confirmé et restent indicatifs. Ils ne remplacent pas une proposition écrite." : "La maquette fournit un scénario de calcul à 7 % sur 12 à 72 mois. Il permet de comprendre le mécanisme, mais le taux et les conditions doivent être confirmés avant toute décision."}</p>
          <div className="form-grid">
            <div className="field"><label htmlFor="calc-price">Prix du véhicule (DH)</label><input id="calc-price" type="number" min="1" step="1000" value={price} onChange={(event) => setPrice(Number(event.target.value))} /></div>
            <div className="field"><label htmlFor="calc-down">Apport envisagé (DH)</label><input id="calc-down" type="number" min="0" step="1000" value={down} onChange={(event) => setDown(Number(event.target.value))} /></div>
            <div className="field"><label htmlFor="calc-months">Durée du crédit (mois)</label><select id="calc-months" value={simulationTerms.includes(months) ? months : ""} onChange={(event) => setMonths(Number(event.target.value))}>{simulationTerms.map((value) => <option key={value} value={value}>{value} mois</option>)}</select></div>
            <div className="field"><label htmlFor="calc-rate">Taux annuel indicatif</label><input id="calc-rate" readOnly aria-readonly="true" value={`${simulationRate}%${confirmedPartner ? "" : " · démo"}`} /></div>
          </div>
          {!priceIsValid && <div className="notice notice-error">Saisissez un prix supérieur à 0 DH.</div>}
          {priceIsValid && !downIsValid && <div className="notice notice-error">L’apport doit être compris entre 0 et le prix du véhicule.</div>}
          <div className={`calculator-output ${monthly === null ? "calculator-output-muted" : "calculator-output-ready"}`}>
            <small>{monthly === null ? "RÉSULTAT" : "MENSUALITÉ INDICATIVE"}</small>
            <strong>{monthly === null ? "À confirmer" : `${monthly.toLocaleString("fr-MA", { maximumFractionDigits: 0 })} DH / mois`}</strong>
            <span>{monthly === null ? "Vérifiez le prix et l’apport pour obtenir une estimation." : `Montant financé : ${formatDh(price - down)} · total estimé : ${formatDh(monthly * months)} · hors frais et assurance.`}</span>
          </div>
          <div className="notice notice-info"><Info size={16} /><span>{confirmedPartner ? "Cette formule estime une mensualité constante. Elle reste indicative et ne remplace pas l’offre écrite de l’organisme." : "Simulation de démonstration basée sur 7 % et une durée choisie. Le taux, les frais, l’assurance, les arrondis contractuels et l’acceptation doivent être confirmés par l’organisme."}</span></div>
        </div></Reveal>

        <Reveal delay={100}><div className="form-card finance-request-card"><span className="eyebrow">PARLONS DE VOTRE PROJET</span><h2>Demander une étude</h2><p>Vous pouvez nous écrire même lorsqu’aucun partenaire n’est publié. L’équipe vous indiquera les informations et documents à fournir selon votre situation.</p>{sent && <Notice kind="success">Votre demande a été enregistrée. L’équipe pourra vous recontacter.</Notice>}{error && <Notice kind="error">{error}</Notice>}
          <form onSubmit={submit}><div className="form-grid"><div className="field"><label htmlFor="finance-name">Nom complet *</label><input id="finance-name" name="name" required minLength={2} maxLength={160} /></div><div className="field"><label htmlFor="finance-phone">Téléphone *</label><input id="finance-phone" name="phone" type="tel" required minLength={7} maxLength={50} /></div><div className="field field-full"><label htmlFor="finance-email">E-mail</label><input id="finance-email" name="email" type="email" maxLength={320} /></div><div className="field field-full"><label htmlFor="finance-message">Votre projet</label><textarea id="finance-message" name="message" maxLength={4000} placeholder="Véhicule recherché, budget, apport, durée souhaitée…" /></div><div className="hidden-field" aria-hidden="true"><label htmlFor="finance-website">Site web</label><input id="finance-website" name="website" tabIndex={-1} autoComplete="off" /></div></div><label className="check-row"><input type="checkbox" name="consent" required /><span>J’accepte l’utilisation de ces coordonnées pour répondre à ma demande.</span></label><button className="button button-red" type="submit" disabled={mutation.isPending || !priceIsValid || !downIsValid}>{mutation.isPending ? "Envoi…" : "Demander une étude"}<ArrowRight size={15} /></button></form>
        </div></Reveal>
      </div>

      <Reveal><div className="finance-confirmed-panel"><div><span className="eyebrow">PARTENAIRES FINANCIERS</span><h2>Des organismes pour étudier votre financement</h2><p className="partner-disclaimer">Les conditions et l’acceptation dépendent de chaque organisme et de votre dossier. L’équipe peut vous orienter vers la solution adaptée.</p></div>{configLoading ? <div className="finance-panel-state"><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line short" /></div> : configError ? <div className="finance-panel-state finance-panel-error"><p>Impossible de charger les partenaires financiers.</p><button className="button button-dark" type="button" onClick={() => { void partners.refetch(); void settings.refetch(); }}>Réessayer</button></div> : <div className="partner-detail-grid">{partnerCards.map((partner) => <article className="partner-detail-card" key={partner.id}>{partner.logoUrl ? <img src={partner.logoUrl} alt={partner.name} loading="lazy" /> : <div className="partner-mark"><ShieldCheck size={18} /></div>}<div><h3>{partner.name}</h3><span className="partner-state"><CheckCircle2 size={13} /> {partner.isReference ? "Organisme référencé" : "Confirmé et publié"}</span><p>{partner.description || partner.termsSummary || "Les conditions sont à consulter pour le dossier concerné."}</p>{partner.annualRate !== null && partner.minTermMonths !== null && partner.maxTermMonths !== null && <small>Taux publié : {partner.annualRate}% · durée : {partner.minTermMonths}–{partner.maxTermMonths} mois</small>}</div></article>)}</div>}</div></Reveal>
    </div></section>

    <section className="section section-surface"><div className="container"><Reveal><div className="section-heading"><span className="eyebrow">COMMENT ÇA MARCHE</span><h2>Les étapes d’une étude sérieuse.</h2><p>Préparez les informations utiles, puis laissez l’organisme concerné confirmer les conditions applicables à votre dossier.</p></div></Reveal><div className="finance-steps"><Reveal delay={40}><article><span>01</span><h3>Choisir un véhicule</h3><p>Partez d’un prix et d’une disponibilité publiés, à confirmer avec l’équipe avant votre visite.</p></article></Reveal><Reveal delay={100}><article><span>02</span><h3>Décrire votre projet</h3><p>Indiquez votre budget, votre apport envisagé et la durée que vous souhaitez étudier.</p></article></Reveal><Reveal delay={160}><article><span>03</span><h3>Vérifier l’offre</h3><p>Demandez le coût total, les frais, l’assurance, les documents et les critères d’acceptation par écrit.</p></article></Reveal></div><div className="two-col finance-bottom"><div className="prose"><h2>Avant d’envoyer vos documents</h2><p>Les justificatifs dépendent de l’organisme et de votre situation. N’envoyez des documents personnels qu’après avoir reçu les consignes du canal concerné et vérifié l’identité de votre interlocuteur.</p><ul className="check-list"><li><CheckCircle2 size={16} /> Prix, apport et montant réellement financé</li><li><CheckCircle2 size={16} /> Durée, nombre d’échéances et coût total</li><li><CheckCircle2 size={16} /> Frais, assurance et conditions de remboursement</li></ul></div><aside className="info-card info-card-accent"><HelpCircle size={20} /><h3>Une question avant de simuler ?</h3><p>Consultez les véhicules publiés ou échangez directement avec l’équipe à Marrakech.</p><div className="finance-cta-stack"><Link className="button button-dark" href="/vehicules">Voir les véhicules</Link><Link className="text-link" href="/contact">Nous contacter <ArrowRight size={14} /></Link></div></aside></div></div></section>
  </>;
}
