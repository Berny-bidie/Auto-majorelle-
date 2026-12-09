import { describe, expect, it } from "vitest";
import { ADMIN_LOGIN_ID, isAdminLogin } from "@shared/adminLogin";
import { MAX_VEHICLE_IMAGES, parseVehicleImageUrls } from "@shared/vehicleImages";

describe("admin login alias", () => {
  it("accepts only the configured username case-insensitively", () => {
    expect(isAdminLogin("automajorelle")).toBe(true);
    expect(isAdminLogin("AutoMajorelle")).toBe(true);
    expect(ADMIN_LOGIN_ID).toBe("automajorelle");
  });

  it("rejects email addresses and other logins", () => {
    expect(isAdminLogin("other@example.com")).toBe(false);
    expect(isAdminLogin("automajorelle@example.com")).toBe(false);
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
