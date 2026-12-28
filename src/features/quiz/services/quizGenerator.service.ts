import { getAnimeDisplayTitle } from "@/features/anime/services/anilist.service";
import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import type { QuizQuestion } from "../types/quiz.types";

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correct: string, pool: string[]): string[] | null {
  const distractors = Array.from(
    new Set(pool.filter((item) => item !== correct))
  );
  if (distractors.length < 3) return null;

  const pickedDistractors = shuffleArray(distractors).slice(0, 3);
  return shuffleArray([correct, ...pickedDistractors]);
}

export function generateClassicQuiz(
  animes: AnimeMedia[],
  questionCount = 10
): QuizQuestion[] {
  const shuffledAnimes = shuffleArray(animes);

  const allStudios = animes
    .map((a) => a.studios.nodes[0]?.name)
    .filter((s): s is string => Boolean(s));

  const allYears = animes
    .map((a) => (a.seasonYear ? String(a.seasonYear) : null))
    .filter((y): y is string => Boolean(y));

  const allTitles = animes.map((a) => getAnimeDisplayTitle(a));

  const questions: QuizQuestion[] = [];

  for (let i = 0; i < shuffledAnimes.length; i++) {
    if (questions.length >= questionCount) break;

    const anime = shuffledAnimes[i];
    const title = getAnimeDisplayTitle(anime);
    const questionTypeIndex = i % 4;

    if (questionTypeIndex === 0) {
      const studio = anime.studios.nodes[0]?.name;
      if (!studio) continue;
      const options = buildOptions(studio, allStudios);
      if (!options) continue;

      questions.push({
        id: `studio-${anime.id}`,
        category: "studio",
        prompt: `Quel studio d'animation principal a produit « ${title} » ?`,
        imageUrl: anime.coverImage.large,
        options,
        correctAnswer: studio,
        animeTitle: title,
      });
    } else if (questionTypeIndex === 1) {
      if (!anime.seasonYear) continue;
      const year = String(anime.seasonYear);
      const options = buildOptions(year, allYears);
      if (!options) continue;

      questions.push({
        id: `year-${anime.id}`,
        category: "year",
        prompt: `En quelle année a débuté la diffusion de « ${title} » ?`,
        imageUrl: anime.coverImage.large,
        options,
        correctAnswer: year,
        animeTitle: title,
      });
    } else if (questionTypeIndex === 2) {
      const character = anime.characters.nodes[0];
      if (!character) continue;
      const options = buildOptions(title, allTitles);
      if (!options) continue;

      questions.push({
        id: `character-${anime.id}`,
        category: "character",
        prompt: `Dans quel anime apparaît le personnage « ${character.name.full} » ?`,
        imageUrl: character.image?.large ?? undefined,
        options,
        correctAnswer: title,
        animeTitle: title,
      });
    } else {
      const options = buildOptions(title, allTitles);
      if (!options) continue;

      questions.push({
        id: `cover-${anime.id}`,
        category: "cover",
        prompt: "Quel anime correspond à cette couverture ?",
        imageUrl: anime.coverImage.extraLarge ?? anime.coverImage.large,
        options,
        correctAnswer: title,
        animeTitle: title,
      });
    }
  }

  return questions;
}

export function generateCharacterQuiz(
  animes: AnimeMedia[],
  questionCount = 10
): QuizQuestion[] {
  const characterEntries = animes.flatMap((anime) => {
    const animeTitle = getAnimeDisplayTitle(anime);
    return anime.characters.nodes
      .filter(
        (char) =>
          Boolean(char.image?.large) &&
          !char.image?.large?.includes("default.jpg")
      )
      .map((char) => ({
        name: char.name.full,
        imageUrl: char.image!.large!,
        animeTitle,
        animeId: anime.id,
      }));
  });

  const allNames = characterEntries.map((c) => c.name);
  const shuffled = shuffleArray(characterEntries);
  const usedNames = new Set<string>();
  const questions: QuizQuestion[] = [];

  for (const entry of shuffled) {
    if (questions.length >= questionCount) break;
    if (usedNames.has(entry.name)) continue;

    const options = buildOptions(entry.name, allNames);
    if (!options) continue;

    usedNames.add(entry.name);
    questions.push({
      id: `char-${entry.animeId}-${entry.name}`,
      category: "character",
      prompt: "Qui est ce personnage ?",
      imageUrl: entry.imageUrl,
      options,
      correctAnswer: entry.name,
      animeTitle: entry.animeTitle,
    });
  }

  return questions;
}