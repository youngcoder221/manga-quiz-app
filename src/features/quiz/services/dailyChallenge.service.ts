import { getAnimeDisplayTitle } from "@/features/anime/services/anilist.service";
import type { AnimeMedia } from "@/features/anime/types/anime.schema";

export type DailyCharacterTarget = {
  id: string;
  name: string;
  imageUrl: string;
  animeTitle: string;
  genres: string[];
  seasonYear: number | null;
  episodes: number | null;
  studio: string;
};

export function extractDailyCharacters(
  animes: AnimeMedia[]
): DailyCharacterTarget[] {
  const seenNames = new Set<string>();
  const results: DailyCharacterTarget[] = [];

  for (const anime of animes) {
    const animeTitle = getAnimeDisplayTitle(anime);
    const studio = anime.studios.nodes[0]?.name ?? "Studio inconnu";

    for (const char of anime.characters.nodes) {
      const imageUrl = char.image?.large;
      if (!imageUrl || imageUrl.includes("default.jpg")) continue;
      if (seenNames.has(char.name.full)) continue;

      seenNames.add(char.name.full);
      results.push({
        id: `${anime.id}-${char.name.full}`,
        name: char.name.full,
        imageUrl,
        animeTitle,
        genres: anime.genres,
        seasonYear: anime.seasonYear,
        episodes: anime.episodes,
        studio,
      });
    }
  }

  return results;
}

export function getDailyCharacter(
  characters: DailyCharacterTarget[],
  dateKey: string
): DailyCharacterTarget | null {
  if (characters.length === 0) return null;

  // Hash déterministe simple basé sur la date "YYYY-MM-DD"
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const index = Math.abs(hash) % characters.length;
  return characters[index];
}