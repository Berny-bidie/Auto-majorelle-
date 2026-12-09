import { useEffect, useMemo, useState } from "react";
import { Bot, X } from "lucide-react";
import { AIChatBox, type Message } from "@/components/AIChatBox";
import { useLanguage } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";

type Locale = "fr" | "en" | "ar";
type Knowledge = {
  vehicles: Array<{ brand: string; model: string; year: number; priceDh: number; mileageKm: number; fuel: string; transmission: string; slug: string; availability: string }>;
  settings: Record<string, string>;
  partners: Array<{ name: string; description: string; termsSummary: string }>;
};

const copy = {
  fr: { title: "Assistant Auto Majorelle", subtitle: "Une réponse claire, basée sur les informations du site", open: "Ouvrir l’assistant automobile", close: "Fermer l’assistant", empty: "Posez votre question ou choisissez un sujet", placeholder: "Écrivez votre question…", prompts: ["Quels véhicules sont disponibles ?", "Comment fonctionne le financement ?", "Comment faire reprendre ma voiture ?"] },
  en: { title: "Auto Majorelle assistant", subtitle: "Clear guidance based on the information on this website", open: "Open the car assistant", close: "Close the assistant", empty: "Ask your question or choose a topic", placeholder: "Type your question…", prompts: ["Which vehicles are available?", "How does financing work?", "How can I trade in my car?"] },
  ar: { title: "مساعد Auto Majorelle", subtitle: "إجابة واضحة مبنية على معلومات الموقع", open: "افتح مساعد السيارات", close: "أغلق المساعد", empty: "اكتب سؤالك أو اختر موضوعًا", placeholder: "اكتب سؤالك…", prompts: ["ما السيارات المتاحة؟", "كيف يعمل التمويل؟", "كيف أستبدل سيارتي؟"] },
} as const;

function formatDh(value: number) { return new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(value); }
function responseTo(message: string, locale: Locale, knowledge: Knowledge) {
  const query = message.toLocaleLowerCase();
  const has = (...terms: string[]) => terms.some(term => query.includes(term));
  const whatsapp = `https://wa.me/${knowledge.settings.whatsapp || "212678880268"}`;
  const phone = knowledge.settings.phone || "+212 678 880 268";
  const address = knowledge.settings.address || "Angle Av. Allal El Fassi & Av. Yaakoub El Mansour, Marrakech";
  const available = knowledge.vehicles.filter(vehicle => vehicle.availability === "available");
  const vehicleLines = available.slice(0, 6).map(vehicle => `- **${vehicle.brand} ${vehicle.model}** (${vehicle.year}) · ${formatDh(vehicle.priceDh)} DH · ${vehicle.mileageKm.toLocaleString("fr-FR")} km · [voir l’annonce](/vehicules/${vehicle.slug})`).join("\n");

  if (has("voiture", "véhicule", "vehicule", "stock", "disponible", "car", "vehicle", "inventory", "السيارات", "سيارة", "متاح")) {
    if (!available.length) return locale === "fr" ? "Le stock publié est momentanément vide. Appelez l’équipe au **" + phone + "** ou [écrivez sur WhatsApp]('" + whatsapp + "') pour connaître les arrivages." : `Please contact the showroom at ${phone} to check the latest arrivals.`;
    if (locale === "en") return `Here are the vehicles currently published as available:\n\n${vehicleLines}\n\nAvailability can change; [contact the showroom](/contact) to confirm a specific vehicle.`;
    if (locale === "ar") return `هذه السيارات منشورة حاليًا على أنها متاحة:\n\n${vehicleLines}\n\nقد يتغير التوفر؛ تواصل مع الفريق لتأكيد السيارة.`;
    return `Voici les véhicules actuellement publiés comme disponibles :\n\n${vehicleLines}\n\nLe stock évolue rapidement ; [contactez le showroom](/contact) pour confirmer un modèle précis.`;
  }
  if (has("financ", "credit", "crédit", "loan", "leasing", "mourabaha", "تمويل", "قرض", "تقسيط")) {
    const partnerText = knowledge.partners.length ? `Les organismes actuellement publiés : ${knowledge.partners.map(partner => partner.name).join(", ")}.` : "Les organismes et conditions sont étudiés selon le dossier.";
    if (locale === "en") return `${partnerText} Rates, terms and eligibility must be confirmed for each file. [Read the financing page](/financement) or [message the team](${whatsapp}).`;
    if (locale === "ar") return `${partnerText} تعتمد الشروط والأهلية على الملف. اطلع على صفحة التمويل أو تواصل مع الفريق.`;
    return `${partnerText} Les taux, la durée et les critères d’acceptation sont confirmés pour chaque dossier. [Voir le financement](/financement) ou [écrire à l’équipe](${whatsapp}).`;
  }
  if (has("reprise", "trade", "exchange", "sell my", "estimation", "تبديل", "استبدال", "بيع سيارتي")) {
    if (locale === "en") return `For a trade-in, send the make, model, year, mileage and condition of your vehicle. The team reviews each vehicle; no automatic price is promised. [Trade-in page](/reprise) · [WhatsApp](${whatsapp}).`;
    if (locale === "ar") return `لدراسة الاستبدال، أرسل ماركة سيارتك وطرازها وسنتها والمسافة المقطوعة وحالتها. [معلومات الاستبدال](/reprise).`;
    return `Pour étudier une reprise, transmettez la marque, le modèle, l’année, le kilométrage et l’état de votre voiture. L’équipe examine chaque véhicule ; aucune estimation automatique n’est promise. [Voir la reprise](/reprise) · [WhatsApp](${whatsapp}).`;
  }
  if (has("horaire", "heure", "adresse", "contact", "appeler", "phone", "address", "opening", "location", "مواعيد", "عنوان", "هاتف")) {
    if (locale === "en") return `The showroom is at **${address}**. Call **${phone}** or [open the contact page](/contact) before visiting.`;
    if (locale === "ar") return `المعرض موجود في **${address}**. اتصل على **${phone}** قبل الزيارة.`;
    return `Le showroom se trouve à **${address}**. Appelez le **${phone}** ou [ouvrez la page contact](/contact) pour préparer votre visite.`;
  }
  if (locale === "en") return `I can help with the published vehicles, financing, trade-ins, services and showroom visit. Try asking “which vehicles are available?” or [contact the team](${whatsapp}).`;
  if (locale === "ar") return `يمكنني مساعدتك بخصوص السيارات المنشورة والتمويل والاستبدال والخدمات والزيارة. تواصل مع الفريق لتأكيد التفاصيل.`;
  return `Je peux vous orienter vers les véhicules publiés, le financement, la reprise, les services et la visite du showroom. Demandez par exemple « quels véhicules sont disponibles ? » ou [écrivez à l’équipe](${whatsapp}).`;
}

export default function AssistantChatWidget() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const text = copy[locale];
  const inventory = trpc.automajorel.inventory.list.useQuery({});
  const settings = trpc.automajorel.site.settings.useQuery();
  const partners = trpc.automajorel.site.financingPartners.useQuery();
  const knowledge = useMemo<Knowledge>(() => ({ vehicles: (inventory.data ?? []) as Knowledge["vehicles"], settings: (settings.data ?? {}) as Record<string, string>, partners: (partners.data ?? []) as Knowledge["partners"] }), [inventory.data, settings.data, partners.data]);

  useEffect(() => { setMessages([]); setIsLoading(false); }, [locale]);
  const send = (content: string) => {
    setMessages(previous => [...previous, { role: "user", content }]); setIsLoading(true);
    window.setTimeout(() => { setMessages(previous => [...previous, { role: "assistant", content: responseTo(content, locale, knowledge) }]); setIsLoading(false); }, 320);
  };

  return <div className="assistant-widget" dir={locale === "ar" ? "rtl" : "ltr"}>
    {open && <section className="assistant-panel" aria-label={text.title}><header className="assistant-panel-header"><div><strong>{text.title}</strong><small>{text.subtitle}</small></div><button type="button" className="assistant-close" aria-label={text.close} onClick={() => setOpen(false)}><X size={18} /></button></header><AIChatBox messages={messages} onSendMessage={send} isLoading={isLoading} placeholder={text.placeholder} height="430px" className="assistant-chatbox" emptyStateMessage={text.empty} suggestedPrompts={[...text.prompts]} /><p className="assistant-note">{locale === "ar" ? "المعلومات المعروضة مأخوذة من الموقع؛ أكد التفاصيل التجارية مع الفريق." : locale === "en" ? "Information comes from this website; confirm commercial details with the team." : "Les réponses s’appuient sur les informations publiées sur le site ; confirmez les conditions commerciales avec l’équipe."}</p></section>}
    <button type="button" className="assistant-trigger" aria-label={open ? text.close : text.open} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? <X size={23} /> : <><Bot size={23} /><span>{locale === "ar" ? "مساعد" : locale === "en" ? "Help" : "Aide"}</span></>}</button>
  </div>;
}
