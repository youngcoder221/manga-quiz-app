import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import {
  generateCharacterQuiz,
  generateClassicQuiz,
} from "../quizGenerator.service";

function createMockAnime(index: number): AnimeMedia {
  return {
    id: index,
    title: {
      romaji: `Anime Romaji ${index}`,
      english: `Anime ${index}`,
    },
    coverImage: {
      large: `https://example.com/cover-${index}.jpg`,
      extraLarge: `https://example.com/cover-xl-${index}.jpg`,
    },
    seasonYear: 2010 + index,
    episodes: 12 + index,
    averageScore: 80,
    genres: ["Action", "Adventure"],
    studios: {
      nodes: [{ name: `Studio ${index}` }],
    },
    characters: {
      nodes: [
        {
          name: { full: `Character ${index}` },
          image: {
            large:
              index === 99
                ? "https://example.com/default.jpg"
                : `https://example.com/char-${index}.jpg`,
          },
        },
      ],
    },
  };
}

describe("quizGenerator.service", () => {
  const mockAnimes = Array.from({ length: 12 }, (_, i) => createMockAnime(i + 1));

  it("génère un quiz classique avec 4 options uniques contenant la bonne réponse", () => {
    const questions = generateClassicQuiz(mockAnimes, 8);

    expect(questions).toHaveLength(8);
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options).toContain(question.correctAnswer);
    }
  });

  it("génère un quiz personnages en excluant les avatars default.jpg", () => {
    const withDefault = [...mockAnimes, createMockAnime(99)];
    const questions = generateCharacterQuiz(withDefault, 10);

    expect(questions.length).toBeGreaterThan(0);
    expect(questions.every((q) => q.correctAnswer !== "Character 99")).toBe(
      true
    );
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.correctAnswer);
    }
  });
});