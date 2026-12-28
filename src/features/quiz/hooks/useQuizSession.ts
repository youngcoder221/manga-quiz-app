import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import {
  type CategoryStats,
  usePlayerStore,
} from "@/features/player/store/usePlayerStore";
import { triggerErrorHaptic, triggerSuccessHaptic } from "@/lib/haptics";
import { useCallback, useEffect, useState } from "react";
import {
  generateCharacterQuiz,
  generateClassicQuiz,
} from "../services/quizGenerator.service";
import type { QuizQuestion } from "../types/quiz.types";

export const QUESTION_DURATION_SECONDS = 15;
const TOTAL_QUESTIONS = 10;

export type QuizStatus = "playing" | "answered" | "finished";
export type QuizMode = "classic" | "character";

function createEmptyBreakdown(): CategoryStats {
  return {
    studio: { correct: 0, total: 0 },
    year: { correct: 0, total: 0 },
    character: { correct: 0, total: 0 },
    cover: { correct: 0, total: 0 },
  };
}

export function useQuizSession(
  animes: AnimeMedia[] | undefined,
  mode: QuizMode = "classic"
) {
  const recordQuizResult = usePlayerStore((s) => s.recordQuizResult);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION_SECONDS);
  const [status, setStatus] = useState<QuizStatus>("playing");
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryStats>(
    createEmptyBreakdown
  );

  const currentQuestion = questions[currentIndex] ?? null;

  useEffect(() => {
    if (animes && animes.length > 0 && questions.length === 0) {
      const generated =
        mode === "character"
          ? generateCharacterQuiz(animes, TOTAL_QUESTIONS)
          : generateClassicQuiz(animes, TOTAL_QUESTIONS);
      setQuestions(generated);
    }
  }, [animes, questions.length, mode]);

  useEffect(() => {
    if (status !== "playing" || questions.length === 0 || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, questions.length, timeLeft]);

  useEffect(() => {
    if (
      status === "playing" &&
      questions.length > 0 &&
      timeLeft === 0 &&
      currentQuestion
    ) {
      setStatus("answered");
      setStreak(0);
      setCategoryBreakdown((prev) => ({
        ...prev,
        [currentQuestion.category]: {
          ...prev[currentQuestion.category],
          total: prev[currentQuestion.category].total + 1,
        },
      }));
      triggerErrorHaptic();
    }
  }, [status, questions.length, timeLeft, currentQuestion]);

  const selectAnswer = useCallback(
    (option: string) => {
      if (status !== "playing" || !currentQuestion) return;

      const isCorrect = option === currentQuestion.correctAnswer;
      setSelectedOption(option);
      setStatus("answered");

      setCategoryBreakdown((prev) => ({
        ...prev,
        [currentQuestion.category]: {
          correct:
            prev[currentQuestion.category].correct + (isCorrect ? 1 : 0),
          total: prev[currentQuestion.category].total + 1,
        },
      }));

      if (isCorrect) {
        const nextStreak = streak + 1;
        const earnedPoints = 100 + timeLeft * 10 + streak * 25;

        setScore((prev) => prev + earnedPoints);
        setCorrectCount((prev) => prev + 1);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        triggerSuccessHaptic();
      } else {
        setStreak(0);
        triggerErrorHaptic();
      }
    },
    [status, currentQuestion, streak, timeLeft]
  );

  const nextQuestion = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      recordQuizResult({
        score,
        correctCount,
        totalQuestions: questions.length,
        bestStreak,
        categoryBreakdown,
      });
      setStatus("finished");
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setTimeLeft(QUESTION_DURATION_SECONDS);
    setStatus("playing");
  }, [
    currentIndex,
    questions.length,
    recordQuizResult,
    score,
    correctCount,
    bestStreak,
    categoryBreakdown,
  ]);

  const restartQuiz = useCallback(() => {
    if (!animes || animes.length === 0) return;
    const generated =
      mode === "character"
        ? generateCharacterQuiz(animes, TOTAL_QUESTIONS)
        : generateClassicQuiz(animes, TOTAL_QUESTIONS);
    setQuestions(generated);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(QUESTION_DURATION_SECONDS);
    setCategoryBreakdown(createEmptyBreakdown());
    setStatus("playing");
  }, [animes, mode]);

  return {
    questions,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    selectedOption,
    score,
    correctCount,
    streak,
    bestStreak,
    timeLeft,
    status,
    selectAnswer,
    nextQuestion,
    restartQuiz,
  };
}