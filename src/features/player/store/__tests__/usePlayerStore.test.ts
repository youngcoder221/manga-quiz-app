jest.mock("@react-native-async-storage/async-storage", () => {
  const memory: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => Promise.resolve(memory[key] ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      memory[key] = value;
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      delete memory[key];
      return Promise.resolve();
    }),
  };
});

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
    },
  },
}));

import {
  XP_PER_LEVEL,
  getLevelInfo,
  usePlayerStore,
} from "../usePlayerStore";

describe("usePlayerStore & getLevelInfo", () => {
  beforeEach(() => {
    usePlayerStore.getState().resetStats();
  });

  it("calcule correctement les niveaux et titres selon l'XP", () => {
    expect(getLevelInfo(0)).toEqual({
      level: 1,
      currentLevelXp: 0,
      progressPercent: 0,
      title: "Apprenti Otaku",
    });

    const level3 = getLevelInfo(XP_PER_LEVEL * 2 + 250);
    expect(level3.level).toBe(3);
    expect(level3.progressPercent).toBe(50);
    expect(level3.title).toBe("Chunin Éveillé");
  });

  it("met à jour l'XP, le meilleur score et les stats par catégorie après un quiz", () => {
    usePlayerStore.getState().recordQuizResult({
      score: 1200,
      correctCount: 8,
      totalQuestions: 10,
      bestStreak: 5,
      categoryBreakdown: {
        studio: { correct: 2, total: 3 },
        year: { correct: 2, total: 2 },
        character: { correct: 2, total: 3 },
        cover: { correct: 2, total: 2 },
      },
    });

    const state = usePlayerStore.getState();
    expect(state.gamesPlayed).toBe(1);
    expect(state.bestScore).toBe(1200);
    expect(state.bestStreak).toBe(5);
    expect(state.xp).toBe(240); // 1200/10 + 8*15
    expect(state.categoryStats.studio).toEqual({ correct: 2, total: 3 });
  });

  it("empêche d'enregistrer deux fois le Défi du Jour à la même date", () => {
    usePlayerStore.getState().recordDailyChallengeResult("2026-12-29", {
      won: true,
      attempts: 1,
      characterName: "Satoru Gojo",
      animeTitle: "Jujutsu Kaisen",
    });
    const xpAfterFirst = usePlayerStore.getState().xp;

    usePlayerStore.getState().recordDailyChallengeResult("2026-12-29", {
      won: true,
      attempts: 1,
      characterName: "Satoru Gojo",
      animeTitle: "Jujutsu Kaisen",
    });

    expect(usePlayerStore.getState().xp).toBe(xpAfterFirst);
  });
});