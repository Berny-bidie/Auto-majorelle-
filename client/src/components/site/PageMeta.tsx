import { useEffect } from "react";
import { translateText, useLanguage } from "@/lib/i18n";

type PageMetaProps = {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  keywords?: string[];
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
};

function setMeta(selector: string, attr: string, key: string, content: string) {
  let node = document.head.querySelector<HTMLMetaElement>(selector);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attr, key);
    document.head.appendChild(node);
  }
  node.content = content;
}

function setLink(selector: string, rel: string, href: string) {
  let node = document.head.querySelector<HTMLLinkElement>(selector);
  if (!node) {
    node = document.createElement("link");
    node.rel = rel;
    document.head.appendChild(node);
  }
  node.href = href;
}

function absoluteUrl(value: string | undefined, origin: string) {
  if (!value) return undefined;
  try { return new URL(value, origin).href; } catch { return value; }
}

function replaceStructuredData(data: Record<string, unknown> | Record<string, unknown>[] | undefined) {
  document.head.querySelectorAll('script[data-seo-schema="page"]').forEach(node => node.remove());
  if (!data) return;
  const node = document.createElement("script");
  node.type = "application/ld+json";
  node.dataset.seoSchema = "page";
  node.textContent = JSON.stringify(data);
  document.head.appendChild(node);
}

function PageMeta({ title, description, image, noindex = false, type = "website", keywords, structuredData }: PageMetaProps) {
  const { locale } = useLanguage();
  useEffect(() => {
    const localizedTitle = translateText(title, locale);
    const localizedDescription = translateText(description, locale);
    const canonicalOrigin = "https://automajorelle.ma";
    const canonicalUrl = `${canonicalOrigin}${window.location.pathname === "/" ? "/" : window.location.pathname}`;
    const imageUrl = absoluteUrl(image ?? "/assets/showroom/majorelle-auto-facade.jpg", canonicalOrigin);
    const defaultKeywords = ["voiture d’occasion au Maroc", "voiture occasion Maroc", "voiture occasion Marrakech", "concessionnaire automobile Maroc", "showroom automobile Marrakech", "reprise voiture Maroc", "financement voiture Maroc", "SUV occasion Maroc", "citadine occasion Maroc", "berline occasion Maroc", "voiture premium Maroc", "Auto Majorelle"];
    document.title = localizedTitle;
    setMeta('meta[name="description"]', "name", "description", localizedDescription);
    setMeta('meta[name="robots"]', "name", "robots", noindex ? "noindex,nofollow" : "index,follow");
    setMeta('meta[name="keywords"]', "name", "keywords", (keywords?.length ? keywords : defaultKeywords).join(", "));
    setMeta('meta[property="og:title"]', "property", "og:title", localizedTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", localizedDescription);
    setMeta('meta[property="og:type"]', "property", "og:type", type);
    setMeta('meta[property="og:site_name"]', "property", "og:site_name", "automajorelle");
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMeta('meta[property="og:locale"]', "property", "og:locale", locale === "ar" ? "ar_MA" : locale === "en" ? "en_US" : "fr_MA");
    if (imageUrl) {
      setMeta('meta[property="og:image"]', "property", "og:image", imageUrl);
      setMeta('meta[property="og:image:alt"]', "property", "og:image:alt", localizedTitle);
    }
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", localizedTitle);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", localizedDescription);
    if (imageUrl) {
      setMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
      setMeta('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", localizedTitle);
    }
    setLink('link[rel="canonical"]', "canonical", canonicalUrl);
    const pageSchema = structuredData ?? {
      "@context": "https://schema.org",
      "@type": type === "article" ? "Article" : "WebPage",
      name: localizedTitle,
      description: localizedDescription,
      url: canonicalUrl,
      ...(imageUrl ? { image: imageUrl } : {}),
      ...(type === "article" ? { author: { "@type": "Organization", name: "automajorelle" }, publisher: { "@type": "Organization", name: "automajorelle" } } : {}),
    };
    replaceStructuredData(pageSchema);
    return () => document.head.querySelectorAll('script[data-seo-schema="page"]').forEach(node => node.remove());
  }, [title, description, image, noindex, type, keywords, structuredData, locale]);
  return null;
}

export default PageMeta;
