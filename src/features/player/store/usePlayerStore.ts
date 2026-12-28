import type { QuestionCategory } from "@/features/quiz/types/quiz.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  fetchCloudProfile,
  pushCloudProfile,
  syncIfAuthenticated,
} from "../services/playerSync.service";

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
  syncWithCloud: (userId: string) => Promise<void>;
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
          const state = get();
          void syncIfAuthenticated({
            username: trimmed,
            xp: state.xp,
            games_played: state.gamesPlayed,
            total_questions_answered: state.totalQuestionsAnswered,
            total_correct_answers: state.totalCorrectAnswers,
            best_score: state.bestScore,
            best_streak: state.bestStreak,
            daily_streak: state.dailyStreak,
            last_played_date: state.lastPlayedDate,
          });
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

        const nextState = {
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
        };

        set(nextState);

        void syncIfAuthenticated({
          username: state.username,
          xp: nextState.xp,
          games_played: nextState.gamesPlayed,
          total_questions_answered: nextState.totalQuestionsAnswered,
          total_correct_answers: nextState.totalCorrectAnswers,
          best_score: nextState.bestScore,
          best_streak: nextState.bestStreak,
          daily_streak: nextState.dailyStreak,
          last_played_date: nextState.lastPlayedDate,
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

        const nextXp = state.xp + gainedXp;
        set({
          xp: nextXp,
          dailyStreak: nextDailyStreak,
          lastPlayedDate: dateKey,
          dailyChallengeHistory: {
            ...state.dailyChallengeHistory,
            [dateKey]: { ...record, gainedXp },
          },
        });

        void syncIfAuthenticated({
          username: state.username,
          xp: nextXp,
          games_played: state.gamesPlayed,
          total_questions_answered: state.totalQuestionsAnswered,
          total_correct_answers: state.totalCorrectAnswers,
          best_score: state.bestScore,
          best_streak: state.bestStreak,
          daily_streak: nextDailyStreak,
          last_played_date: dateKey,
        });
      },

      clearDailyChallengeForDate: (dateKey) =>
        set((state) => {
          const { [dateKey]: _, ...rest } = state.dailyChallengeHistory;
          return { dailyChallengeHistory: rest };
        }),

      syncWithCloud: async (userId) => {
        const local = get();
        const cloud = await fetchCloudProfile(userId);

        if (!cloud) {
          await pushCloudProfile(userId, {
            username: local.username,
            xp: local.xp,
            games_played: local.gamesPlayed,
            total_questions_answered: local.totalQuestionsAnswered,
            total_correct_answers: local.totalCorrectAnswers,
            best_score: local.bestScore,
            best_streak: local.bestStreak,
            daily_streak: local.dailyStreak,
            last_played_date: local.lastPlayedDate,
          });
          return;
        }

        // Fusion intelligente : on conserve la progression la plus avancée
        const merged = {
          username:
            local.username === "Otaku Anonyme" ? cloud.username : local.username,
          xp: Math.max(local.xp, cloud.xp),
          games_played: Math.max(local.gamesPlayed, cloud.games_played),
          total_questions_answered: Math.max(
            local.totalQuestionsAnswered,
            cloud.total_questions_answered
          ),
          total_correct_answers: Math.max(
            local.totalCorrectAnswers,
            cloud.total_correct_answers
          ),
          best_score: Math.max(local.bestScore, cloud.best_score),
          best_streak: Math.max(local.bestStreak, cloud.best_streak),
          daily_streak: Math.max(local.dailyStreak, cloud.daily_streak),
          last_played_date: local.lastPlayedDate ?? cloud.last_played_date,
        };

        set({
          username: merged.username,
          xp: merged.xp,
          gamesPlayed: merged.games_played,
          totalQuestionsAnswered: merged.total_questions_answered,
          totalCorrectAnswers: merged.total_correct_answers,
          bestScore: merged.best_score,
          bestStreak: merged.best_streak,
          dailyStreak: merged.daily_streak,
          lastPlayedDate: merged.last_played_date,
        });

        await pushCloudProfile(userId, merged);
      },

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