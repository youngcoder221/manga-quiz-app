import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import { triggerErrorHaptic, triggerSuccessHaptic } from "@/lib/haptics";
import { useCallback, useEffect, useState } from "react";
import { generateClassicQuiz } from "../services/quizGenerator.service";
import type { QuizQuestion } from "../types/quiz.types";

export const QUESTION_DURATION_SECONDS = 15;
const TOTAL_QUESTIONS = 10;

export type QuizStatus = "playing" | "answered" | "finished";

export function useQuizSession(animes: AnimeMedia[] | undefined) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION_SECONDS);
  const [status, setStatus] = useState<QuizStatus>("playing");

  // Initialise la partie dès que les données AniList arrivent
  useEffect(() => {
    if (animes && animes.length > 0 && questions.length === 0) {
      setQuestions(generateClassicQuiz(animes, TOTAL_QUESTIONS));
    }
  }, [animes, questions.length]);

  // Décompte du chronomètre
  useEffect(() => {
    if (status !== "playing" || questions.length === 0 || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, questions.length, timeLeft]);

  // Gestion du temps écoulé
  useEffect(() => {
    if (status === "playing" && questions.length > 0 && timeLeft === 0) {
      setStatus("answered");
      setStreak(0);
      triggerErrorHaptic();
    }
  }, [status, questions.length, timeLeft]);

  const currentQuestion = questions[currentIndex] ?? null;

  const selectAnswer = useCallback(
    (option: string) => {
      if (status !== "playing" || !currentQuestion) return;

      setSelectedOption(option);
      setStatus("answered");

      if (option === currentQuestion.correctAnswer) {
        const nextStreak = streak + 1;
        // Bonus de rapidité + bonus de combo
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
      setStatus("finished");
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setTimeLeft(QUESTION_DURATION_SECONDS);
    setStatus("playing");
  }, [currentIndex, questions.length]);

  const restartQuiz = useCallback(() => {
    if (!animes || animes.length === 0) return;
    setQuestions(generateClassicQuiz(animes, TOTAL_QUESTIONS));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(QUESTION_DURATION_SECONDS);
    setStatus("playing");
  }, [animes]);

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