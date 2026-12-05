import { SOURCE_PARTNERS } from "@shared/siteData";

export const REFERENCE_FINANCING_PARTNERS = SOURCE_PARTNERS.map((partner, index) => ({
  id: `reference-${index + 1}`,
  name: partner.name,
  logoUrl: partner.logo,
}));

export type PublishedFinancingPartner = {
  id: string | number;
  name: string;
  logoUrl?: string | null;
  annualRate?: number | null;
  minTermMonths?: number | null;
  maxTermMonths?: number | null;
};

export type FinancingPartnerCard = {
  id: string | number;
  name: string;
  logoUrl: string | null;
  description: string;
  annualRate: number | null;
  minTermMonths: number | null;
  maxTermMonths: number | null;
  isReference: boolean;
};

const referenceDescription = "Organisme financier indiqué par Auto Majorelle. La disponibilité, les conditions et l’acceptation sont à confirmer pour chaque projet.";

function normalizeName(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

export function getFinancingPartnerCards(published?: readonly PublishedFinancingPartner[] | null): FinancingPartnerCard[] {
  const publishedByName = new Map((published ?? []).map((partner) => [normalizeName(partner.name), partner]));
  const matchedNames = new Set<string>();

  const references: FinancingPartnerCard[] = REFERENCE_FINANCING_PARTNERS.map((reference) => {
    const key = normalizeName(reference.name);
    const partner = publishedByName.get(key);
    if (partner) matchedNames.add(key);
    return {
      id: partner?.id ?? reference.id,
      name: reference.name,
      logoUrl: reference.logoUrl,
      description: referenceDescription,
      annualRate: partner?.annualRate ?? null,
      minTermMonths: partner?.minTermMonths ?? null,
      maxTermMonths: partner?.maxTermMonths ?? null,
      isReference: !partner,
    };
  });

  const additionalPublished = (published ?? [])
    .filter((partner) => !matchedNames.has(normalizeName(partner.name)))
    .map((partner): FinancingPartnerCard => ({
      id: partner.id,
      name: partner.name,
      logoUrl: partner.logoUrl ?? null,
      description: referenceDescription,
      annualRate: partner.annualRate ?? null,
      minTermMonths: partner.minTermMonths ?? null,
      maxTermMonths: partner.maxTermMonths ?? null,
      isReference: false,
    }));

  return [...references, ...additionalPublished];
}
