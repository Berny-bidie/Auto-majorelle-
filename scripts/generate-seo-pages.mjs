import fs from "node:fs";
import path from "node:path";

const outputRoot = path.resolve("dist/public");
const templatePath = path.join(outputRoot, "index.html");
const template = fs.readFileSync(templatePath, "utf8");
const origin = "https://automajorelle.ma";

const routes = [
  {
    path: "/",
    title: "Automajorelle — Concession automobile à Marrakech",
    description: "Découvrez les véhicules d’occasion, la reprise et le financement automobile chez automajorelle, showroom à Sidi Ghanem, Marrakech.",
    heading: "Concession automobile à Marrakech",
    intro: "Automajorelle vous accompagne pour choisir un véhicule d’occasion, préparer une reprise ou étudier un financement à Marrakech.",
    links: [["Véhicules d’occasion", "/vehicules"], ["Nos services", "/services"], ["Contacter le showroom", "/contact"]],
  },
  {
    path: "/vehicules",
    title: "Véhicules d’occasion à Marrakech — automajorelle",
    description: "Parcourez les véhicules d’occasion disponibles chez automajorelle à Marrakech et contactez le showroom pour confirmer chaque annonce.",
    heading: "Véhicules d’occasion à Marrakech",
    intro: "Consultez les annonces publiées par automajorelle : marques, modèles, équipements, kilométrage et informations utiles avant votre visite.",
    links: [["Préparer une visite", "/contact"], ["Financement automobile", "/financement"], ["Reprise voiture", "/reprise"]],
  },
  {
    path: "/services",
    title: "Services automobiles à Marrakech — automajorelle",
    description: "Vente de véhicules, accompagnement, reprise et financement automobile : découvrez les services du showroom automajorelle à Marrakech.",
    heading: "Services automobiles à Marrakech",
    intro: "Automajorelle centralise les étapes utiles de votre projet automobile : recherche, visite, reprise et accompagnement au financement.",
    links: [["Voir les véhicules", "/vehicules"], ["Financement", "/financement"], ["Garanties", "/garanties"]],
  },
  {
    path: "/financement",
    title: "Financement automobile à Marrakech — automajorelle",
    description: "Préparez votre projet de financement automobile à Marrakech avec automajorelle et échangez avec l’équipe sur votre situation.",
    heading: "Financement automobile à Marrakech",
    intro: "Décrivez votre projet et votre budget à l’équipe automajorelle. Les conditions, taux et durées sont confirmés selon votre dossier et l’organisme concerné.",
    links: [["Demander un contact", "/contact"], ["Découvrir les véhicules", "/vehicules"], ["Reprise automobile", "/reprise"]],
  },
  {
    path: "/reprise",
    title: "Reprise voiture à Marrakech — automajorelle",
    description: "Demandez une étude de reprise de votre voiture à Marrakech avec automajorelle en transmettant les caractéristiques et les photos du véhicule.",
    heading: "Reprise voiture à Marrakech",
    intro: "Présentez votre véhicule à l’équipe automajorelle pour préparer une étude de reprise adaptée à son état, son année et son kilométrage.",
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
    title: "Conseils automobiles à Marrakech — Blog automajorelle",
    description: "Guides d’achat, conseils sur les voitures d’occasion, financement et reprise automobile à Marrakech sur le blog automajorelle.",
    heading: "Conseils automobiles à Marrakech",
    intro: "Retrouvez des guides pratiques pour acheter une voiture d’occasion, préparer une reprise et mieux comprendre votre projet automobile.",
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
