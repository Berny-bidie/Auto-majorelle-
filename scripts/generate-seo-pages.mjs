import fs from "node:fs";
import path from "node:path";

const outputRoot = path.resolve("dist/public");
const templatePath = path.join(outputRoot, "index.html");
const template = fs.readFileSync(templatePath, "utf8");
const origin = "https://automajorelle.ma";

const routes = [
  {
    path: "/",
    title: "Automajorelle — Voitures d’occasion au Maroc, showroom à Marrakech",
    description: "Découvrez les voitures d’occasion, la reprise et le financement automobile au Maroc chez automajorelle, concessionnaire installé à Sidi Ghanem, Marrakech.",
    heading: "Voitures d’occasion au Maroc, showroom à Marrakech",
    intro: "Automajorelle accompagne les automobilistes partout au Maroc depuis son showroom de Marrakech pour découvrir un véhicule d’occasion, préparer une reprise ou étudier un financement.",
    links: [["Véhicules d’occasion", "/vehicules"], ["Nos services", "/services"], ["Contacter le showroom", "/contact"]],
  },
  {
    path: "/vehicules",
    title: "Voitures d’occasion au Maroc — Stock automajorelle à Marrakech",
    description: "Parcourez les voitures d’occasion disponibles au Maroc chez automajorelle à Marrakech : modèles, équipements, kilométrage et informations de chaque annonce.",
    heading: "Voitures d’occasion au Maroc",
    intro: "Consultez le stock publié par automajorelle à Marrakech : marques, modèles, équipements et kilométrage. Contactez l’équipe pour confirmer la disponibilité avant votre déplacement.",
    links: [["Préparer une visite", "/contact"], ["Financement automobile", "/financement"], ["Reprise voiture", "/reprise"]],
  },
  {
    path: "/services",
    title: "Services automobiles au Maroc — automajorelle Marrakech",
    description: "Vente de voitures d’occasion, accompagnement, reprise et financement automobile au Maroc : découvrez les services d’automajorelle à Marrakech.",
    heading: "Services automobiles au Maroc depuis Marrakech",
    intro: "Automajorelle centralise les étapes utiles d’un projet automobile au Maroc : recherche d’un véhicule, visite à Marrakech, reprise et accompagnement au financement.",
    links: [["Voir les véhicules", "/vehicules"], ["Financement", "/financement"], ["Garanties", "/garanties"]],
  },
  {
    path: "/financement",
    title: "Financement voiture au Maroc — automajorelle Marrakech",
    description: "Préparez votre projet de financement voiture au Maroc avec automajorelle à Marrakech et échangez avec l’équipe sur votre budget et votre dossier.",
    heading: "Financement voiture au Maroc",
    intro: "Décrivez votre projet et votre budget à l’équipe automajorelle à Marrakech, où que vous soyez au Maroc. Les conditions, taux et durées sont confirmés selon votre dossier et l’organisme concerné.",
    links: [["Demander un contact", "/contact"], ["Découvrir les véhicules", "/vehicules"], ["Reprise automobile", "/reprise"]],
  },
  {
    path: "/reprise",
    title: "Reprise voiture au Maroc — automajorelle Marrakech",
    description: "Demandez une étude de reprise voiture au Maroc avec automajorelle à Marrakech en transmettant les caractéristiques et les photos du véhicule.",
    heading: "Reprise voiture au Maroc",
    intro: "Présentez votre véhicule à l’équipe automajorelle à Marrakech pour préparer une étude de reprise adaptée à son état, son année et son kilométrage.",
    links: [["Contacter automajorelle", "/contact"], ["Voir les services", "/services"], ["Voir le stock", "/vehicules"]],
  },
  {
    path: "/garanties",
    title: "Garanties automobiles à Marrakech — automajorelle",
    description: "Découvrez les points à vérifier sur la garantie, l’inspection et l’accompagnement de chaque véhicule proposé par automajorelle à Marrakech.",
    heading: "Garanties automobiles à Marrakech",
    intro: "Les conditions de garantie et d’accompagnement sont liées à chaque véhicule. Demandez les informations écrites correspondant à l’annonce consultée.",
    links: [["Consulter les véhicules", "/vehicules"], ["Poser une question", "/contact"], ["Nos services", "/services"]],
  },
  {
    path: "/blog",
    title: "Conseils voiture d’occasion au Maroc — Blog automajorelle",
    description: "Guides d’achat, conseils sur les voitures d’occasion, financement et reprise automobile au Maroc sur le blog automajorelle.",
    heading: "Conseils voiture d’occasion au Maroc",
    intro: "Retrouvez des guides pratiques pour acheter une voiture d’occasion au Maroc, préparer une reprise et mieux comprendre votre projet automobile à Marrakech.",
    links: [["Acheter une voiture d’occasion", "/blog/acheter-voiture-occasion-marrakech-securite"], ["Financement automobile", "/blog/financement-automobile-maroc-options-marrakech"], ["Contacter l’équipe", "/contact"]],
  },
  {
    path: "/a-propos",
    title: "À propos d’automajorelle — Showroom à Marrakech",
    description: "Découvrez automajorelle, showroom automobile à Sidi Ghanem, Marrakech, spécialisé dans les véhicules, la reprise et l’accompagnement.",
    heading: "Un showroom automobile à Marrakech",
    intro: "Automajorelle vous accueille à Sidi Ghanem pour examiner un véhicule, comparer les informations et préparer votre projet avec un interlocuteur direct.",
    links: [["Trouver le showroom", "/contact"], ["Voir les véhicules", "/vehicules"], ["Nos services", "/services"]],
  },
  {
    path: "/contact",
    title: "Contact automajorelle — Showroom automobile à Marrakech",
    description: "Contactez automajorelle par téléphone, WhatsApp ou e-mail et préparez votre visite au showroom de Sidi Ghanem, Marrakech.",
    heading: "Contacter automajorelle à Marrakech",
    intro: "Une question sur un véhicule, une reprise ou un financement ? Contactez l’équipe et confirmez les informations utiles avant votre déplacement.",
    links: [["Voir les véhicules", "/vehicules"], ["Demander une reprise", "/reprise"], ["Financement", "/financement"]],
  },
  {
    path: "/blog/acheter-voiture-occasion-marrakech-securite",
    title: "Acheter une voiture d’occasion à Marrakech en sécurité — automajorelle",
    description: "Les étapes essentielles pour acheter une voiture d’occasion à Marrakech : budget, inspection, kilométrage, documents et visite.",
    heading: "Acheter une voiture d’occasion à Marrakech en sécurité",
    intro: "Un guide pratique pour préparer votre recherche, vérifier les informations d’un véhicule et poser les bonnes questions avant l’achat.",
    links: [["Voir les véhicules", "/vehicules"], ["Tous les conseils auto", "/blog"], ["Contacter le showroom", "/contact"]],
  },
  {
    path: "/blog/financement-automobile-maroc-options-marrakech",
    title: "Financement automobile au Maroc et à Marrakech — automajorelle",
    description: "Comprendre les étapes d’un financement automobile au Maroc et préparer son dossier avec un showroom à Marrakech.",
    heading: "Financement automobile au Maroc : les étapes",
    intro: "Découvrez les informations à préparer avant de demander une étude et les éléments à confirmer avec l’organisme de financement.",
    links: [["Préparer un financement", "/financement"], ["Voir les véhicules", "/vehicules"], ["Contacter automajorelle", "/contact"]],
  },
];

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

const replaceOnce = (html, pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`SEO template pattern not found: ${pattern}`);
  return html.replace(pattern, replacement);
};

for (const route of routes) {
  const canonical = `${origin}${route.path === "/" ? "/" : route.path}`;
  const links = route.links.map(([label, href]) => `<a href="${href}">${escapeHtml(label)}</a>`).join(" · ");
  const body = `<main class="seo-fallback"><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.intro)}</p><nav aria-label="Liens utiles">${links}</nav></main>`;
  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(route.description)}" />`);
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(route.title)}" />`);
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(route.description)}" />`);
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`);
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`);
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`);
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`);
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
  const schema = { "@context": "https://schema.org", "@type": route.path.startsWith("/blog/") ? "Article" : "WebPage", name: route.title, description: route.description, url: canonical, isPartOf: { "@type": "WebSite", name: "automajorelle", url: `${origin}/` } };
  html = html.replace("</head>", `<script type="application/ld+json" data-seo-prerender="true">${JSON.stringify(schema)}</script></head>`);
  const destination = route.path === "/" ? outputRoot : path.join(outputRoot, route.path.slice(1));
  fs.mkdirSync(destination, { recursive: true });
  fs.writeFileSync(path.join(destination, "index.html"), html);
}

console.log(`Generated ${routes.length} SEO HTML pages in ${outputRoot}`);
