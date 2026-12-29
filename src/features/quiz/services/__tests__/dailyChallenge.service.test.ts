import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import {
  extractDailyCharacters,
  getDailyCharacter,
} from "../dailyChallenge.service";

const sampleAnimes: AnimeMedia[] = [
  {
    id: 1,
    title: { romaji: "Shingeki no Kyojin", english: "Attack on Titan" },
    coverImage: { large: "https://ex.com/1.jpg", extraLarge: null },
    seasonYear: 2013,
    episodes: 25,
    averageScore: 85,
    genres: ["Action"],
    studios: { nodes: [{ name: "Wit Studio" }] },
    characters: {
      nodes: [
        { name: { full: "Eren Yeager" }, image: { large: "https://ex.com/eren.jpg" } },
        { name: { full: "Eren Yeager" }, image: { large: "https://ex.com/eren.jpg" } },
        { name: { full: "Sans Image" }, image: { large: "https://ex.com/default.jpg" } },
      ],
    },
  },
  {
    id: 2,
    title: { romaji: "Jujutsu Kaisen", english: "Jujutsu Kaisen" },
    coverImage: { large: "https://ex.com/2.jpg", extraLarge: null },
    seasonYear: 2020,
    episodes: 24,
    averageScore: 86,
    genres: ["Action"],
    studios: { nodes: [{ name: "MAPPA" }] },
    characters: {
      nodes: [
        { name: { full: "Satoru Gojo" }, image: { large: "https://ex.com/gojo.jpg" } },
      ],
    },
  },
];

describe("dailyChallenge.service", () => {
  it("extrait les personnages uniques sans default.jpg", () => {
    const characters = extractDailyCharacters(sampleAnimes);
    expect(characters).toHaveLength(2);
    expect(characters.map((c) => c.name)).toEqual([
      "Eren Yeager",
      "Satoru Gojo",
    ]);
  });

  it("sélectionne le même personnage de manière déterministe pour une date donnée", () => {
    const characters = extractDailyCharacters(sampleAnimes);
    const pick1 = getDailyCharacter(characters, "2026-12-29");
    const pick2 = getDailyCharacter(characters, "2026-12-29");

    expect(pick1).not.toBeNull();
    expect(pick1).toEqual(pick2);
  });

  it("retourne null si la liste est vide", () => {
    expect(getDailyCharacter([], "2026-12-29")).toBeNull();
  });
});