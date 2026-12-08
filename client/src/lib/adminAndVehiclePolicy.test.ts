import { describe, expect, it } from "vitest";
import { ADMIN_AUTH_EMAIL, ADMIN_LOGIN_ID, resolveAdminLogin } from "@shared/adminLogin";
import { MAX_VEHICLE_IMAGES, parseVehicleImageUrls } from "@shared/vehicleImages";

describe("admin login alias", () => {
  it("resolves the configured username case-insensitively to the internal Auth email", () => {
    expect(resolveAdminLogin("automajorelle")).toBe(ADMIN_AUTH_EMAIL);
    expect(resolveAdminLogin("AutoMajorelle")).toBe(ADMIN_AUTH_EMAIL);
    expect(ADMIN_LOGIN_ID).toBe("automajorelle");
  });

  it("rejects any other login without revealing the Auth email", () => {
    expect(() => resolveAdminLogin("other@example.com")).toThrow("Identifiant ou mot de passe incorrect.");
  });
});

describe("vehicle image cap", () => {
  it("splits and normalizes manual URL entries", () => {
    expect(parseVehicleImageUrls(" https://a.test/1.jpg\n\nhttps://b.test/2.webp, https://c.test/3.png ")).toEqual([
      "https://a.test/1.jpg",
      "https://b.test/2.webp",
      "https://c.test/3.png",
    ]);
  });

  it("sets the vehicle image limit to six", () => {
    expect(MAX_VEHICLE_IMAGES).toBe(6);
  });
});
