import { describe, expect, it } from "vitest";
import { getAllPhotos, getRandomPhotos } from "../lib/photos";

describe("Photo management", () => {
  it("discovers all photographs from Photo folder with credits", () => {
    const photos = getAllPhotos();
    expect(photos.length).toBe(12);
    expect(photos[0]).toHaveProperty("src");
    expect(photos[0]).toHaveProperty("playerName");
    expect(photos[0]).toHaveProperty("clubName");
    expect(photos[0]).toHaveProperty("credit");
    expect(photos[0].playerName).toBe("Fitina Omborenga");
    expect(photos[0].clubName).toBe("APR FC");
  });

  it("returns randomized photos without errors", () => {
    const random = getRandomPhotos(3);
    expect(random.length).toBe(3);
  });
});
