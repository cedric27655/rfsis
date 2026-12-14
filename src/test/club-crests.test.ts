import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { ClubCrest } from "@/components/app/ui-bits";
import { OfficialClubCrest, getOfficialClubLogoUrl } from "@/components/app/OfficialClubLogos";
import { RfsisShield, FerwafaLogo } from "@/components/app/RfsisLogo";

describe("Official Rwandan Football Club & League Logos", () => {
  it("renders official Rayon Sports FC logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "RAY" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("Rayon%20Sports%20FC.png");
  });

  it("renders official Police FC logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "POL" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("Police%20FC.png");
  });

  it("renders official AS Kigali / Kigali City FC logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "KCF" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("AS%20Kigali%20FC.jpeg");
  });

  it("renders official SC Kiyovu logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "KIY" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("Kiyovu%20Sports%20FC.png");
  });

  it("renders official Mukura Victory Sports logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "MUK" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("Mukura%20Victory%20Sports%20FC.png");
  });

  it("renders official Musanze FC logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "MUS" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("Musanze%20FC.jpeg");
  });

  it("renders official APR FC logo from /public/Football Club Log/", () => {
    const markup = renderToStaticMarkup(createElement(ClubCrest, { short: "APR" }));
    expect(markup).toContain("<img");
    expect(markup).toContain("APR%20FC.jpeg");
  });

  it("renders official Rwanda Premier League webp logo in RfsisShield", () => {
    const markup = renderToStaticMarkup(createElement(RfsisShield, {}));
    expect(markup).toContain("<img");
    expect(markup).toContain("Rwanda%20Premier%20League.webp");
  });

  it("renders official FERWAFA webp logo in FerwafaLogo", () => {
    const markup = renderToStaticMarkup(createElement(FerwafaLogo, {}));
    expect(markup).toContain("<img");
    expect(markup).toContain("FERWAFA.webp");
  });

  it("resolves all official club and federation logo URLs accurately", () => {
    expect(getOfficialClubLogoUrl("APR")).toContain("APR%20FC.jpeg");
    expect(getOfficialClubLogoUrl("FERWAFA")).toContain("FERWAFA.webp");
    expect(getOfficialClubLogoUrl("RPL")).toContain("Rwanda%20Premier%20League.webp");
    expect(getOfficialClubLogoUrl("BUG")).toContain("Bugesera%20FC.png");
    expect(getOfficialClubLogoUrl("ETI")).toContain("Etincelles%20FC.png");
    expect(getOfficialClubLogoUrl("GAS")).toContain("Gasogi%20United%20FC.webp");
    expect(getOfficialClubLogoUrl("GIC")).toContain("Gicumbi%20FC.png");
    expect(getOfficialClubLogoUrl("GOR")).toContain("Gorilla%20FC.jpeg");
    expect(getOfficialClubLogoUrl("MAR")).toContain("Marine%20FC.png");
    expect(getOfficialClubLogoUrl("MUZ")).toContain("Muhazi%20FC.jpeg");
    expect(getOfficialClubLogoUrl("AMA")).toContain("Amagaju%20FC.jpeg");
    expect(getOfficialClubLogoUrl("RUT")).toContain("Rutsiro%20FC.jpg");
  });
});
