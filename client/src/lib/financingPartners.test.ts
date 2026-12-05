import { describe, expect, it } from "vitest";
import { getFinancingPartnerCards } from "./financingPartners";

const expectedNames = ["Bank Al Yousr", "SOFAC", "Wafasalaf", "Salafin", "Maghrebail", "Vivalis Salaf"];

describe("financing partner references", () => {
  it.each([undefined, null, []])("keeps all six local logos when the API has no rows", (published) => {
    const partners = getFinancingPartnerCards(published);

    expect(partners.map((partner) => partner.name)).toEqual(expectedNames);
    expect(partners.every((partner) => partner.isReference)).toBe(true);
    expect(partners.every((partner) => partner.logoUrl?.startsWith("/assets/partners/") && partner.logoUrl.endsWith(".jpg"))).toBe(true);
  });

  it("uses the local brand logo when Supabase publishes conditions for a listed partner", () => {
    const partners = getFinancingPartnerCards([{
      id: 42,
      name: "SOFAC",
      logoUrl: "https://example.test/sofac.png",
      annualRate: 7,
      minTermMonths: 12,
      maxTermMonths: 72,
    }]);
    const sofac = partners.find((partner) => partner.name === "SOFAC");

    expect(partners).toHaveLength(6);
    expect(sofac).toMatchObject({
      id: 42,
      logoUrl: "/assets/partners/sofac.jpg",
      annualRate: 7,
      minTermMonths: 12,
      maxTermMonths: 72,
      isReference: false,
    });
  });
});
