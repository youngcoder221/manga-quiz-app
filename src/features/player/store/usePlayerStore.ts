import type { QuestionCategory } from "@/features/quiz/types/quiz.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CategoryStats = Record<
  QuestionCategory,
  { correct: number; total: number }
>;

export type QuizResultPayload = {
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  categoryBreakdown: CategoryStats;
};

export type DailyChallengeRecord = {
  won: boolean;
  attempts: number;
  characterName: string;
  animeTitle: string;
  gainedXp: number;
};

type PlayerState = {
  username: string;
  xp: number;
  gamesPlayed: number;
  totalQuestionsAnswered: number;
  totalCorrectAnswers: number;
  bestScore: number;
  bestStreak: number;
  dailyStreak: number;
  lastPlayedDate: string | null;
  categoryStats: CategoryStats;
  dailyChallengeHistory: Record<string, DailyChallengeRecord>;
  setUsername: (name: string) => void;
  recordQuizResult: (result: QuizResultPayload) => void;
  recordDailyChallengeResult: (
    dateKey: string,
    record: Omit<DailyChallengeRecord, "gainedXp">
  ) => void;
  clearDailyChallengeForDate: (dateKey: string) => void;
  resetStats: () => void;
};

export const XP_PER_LEVEL = 500;

const INITIAL_CATEGORY_STATS: CategoryStats = {
  studio: { correct: 0, total: 0 },
  year: { correct: 0, total: 0 },
  character: { correct: 0, total: 0 },
  cover: { correct: 0, total: 0 },
};

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLevelInfo(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const currentLevelXp = xp % XP_PER_LEVEL;
  const progressPercent = Math.round((currentLevelXp / XP_PER_LEVEL) * 100);

  let title = "Apprenti Otaku";
  if (level >= 15) title = "Empereur (Yonko)";
  else if (level >= 10) title = "Pilier (Hashira)";
  else if (level >= 6) title = "Jonin Confirmé";
  else if (level >= 3) title = "Chunin Éveillé";

  return { level, currentLevelXp, progressPercent, title };
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      username: "Otaku Anonyme",
      xp: 0,
      gamesPlayed: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      bestScore: 0,
      bestStreak: 0,
      dailyStreak: 0,
      lastPlayedDate: null,
      categoryStats: INITIAL_CATEGORY_STATS,
      dailyChallengeHistory: {},

      setUsername: (name) => {
        const trimmed = name.trim();
        if (trimmed.length > 0) {
          set({ username: trimmed });
        }
      },

      recordQuizResult: (result) => {
        const state = get();
        const today = getLocalDateKey();
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterday = getLocalDateKey(yesterdayDate);

        let nextDailyStreak = state.dailyStreak;
        if (state.lastPlayedDate === today) {
          nextDailyStreak = Math.max(1, state.dailyStreak);
        } else if (state.lastPlayedDate === yesterday) {
          nextDailyStreak = state.dailyStreak + 1;
        } else {
          nextDailyStreak = 1;
        }

        // XP gagnée : 10 % du score + bonus fixe par bonne réponse
        const gainedXp = Math.round(result.score / 10) + result.correctCount * 15;

        const updatedCategories: CategoryStats = {
          studio: {
            correct:
              state.categoryStats.studio.correct +
              result.categoryBreakdown.studio.correct,
            total:
              state.categoryStats.studio.total +
              result.categoryBreakdown.studio.total,
          },
          year: {
            correct:
              state.categoryStats.year.correct +
              result.categoryBreakdown.year.correct,
            total:
              state.categoryStats.year.total +
              result.categoryBreakdown.year.total,
          },
          character: {
            correct:
              state.categoryStats.character.correct +
              result.categoryBreakdown.character.correct,
            total:
              state.categoryStats.character.total +
              result.categoryBreakdown.character.total,
          },
          cover: {
            correct:
              state.categoryStats.cover.correct +
              result.categoryBreakdown.cover.correct,
            total:
              state.categoryStats.cover.total +
              result.categoryBreakdown.cover.total,
          },
        };

        set({
          xp: state.xp + gainedXp,
          gamesPlayed: state.gamesPlayed + 1,
          totalQuestionsAnswered:
            state.totalQuestionsAnswered + result.totalQuestions,
          totalCorrectAnswers:
            state.totalCorrectAnswers + result.correctCount,
          bestScore: Math.max(state.bestScore, result.score),
          bestStreak: Math.max(state.bestStreak, result.bestStreak),
          dailyStreak: nextDailyStreak,
          lastPlayedDate: today,
          categoryStats: updatedCategories,
        });
      },

      recordDailyChallengeResult: (dateKey, record) => {
        const state = get();
        if (state.dailyChallengeHistory[dateKey]) return;

        const gainedXp = record.won
          ? Math.max(100, 350 - (record.attempts - 1) * 50)
          : record.attempts > 0
            ? 25
            : 0;

        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterday = getLocalDateKey(yesterdayDate);

        let nextDailyStreak = state.dailyStreak;
        if (state.lastPlayedDate === dateKey) {
          nextDailyStreak = Math.max(1, state.dailyStreak);
        } else if (state.lastPlayedDate === yesterday) {
          nextDailyStreak = state.dailyStreak + 1;
        } else {
          nextDailyStreak = 1;
        }

        set({
          xp: state.xp + gainedXp,
          dailyStreak: nextDailyStreak,
          lastPlayedDate: dateKey,
          dailyChallengeHistory: {
            ...state.dailyChallengeHistory,
            [dateKey]: { ...record, gainedXp },
          },
        });
      },

      clearDailyChallengeForDate: (dateKey) =>
        set((state) => {
          const { [dateKey]: _, ...rest } = state.dailyChallengeHistory;
          return { dailyChallengeHistory: rest };
        }),

      resetStats: () =>
        set({
          xp: 0,
          gamesPlayed: 0,
          totalQuestionsAnswered: 0,
          totalCorrectAnswers: 0,
          bestScore: 0,
          bestStreak: 0,
          dailyStreak: 0,
          lastPlayedDate: null,
          categoryStats: INITIAL_CATEGORY_STATS,
          dailyChallengeHistory: {},
        }),
    }),
    {
      name: "manga-quiz-player-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);