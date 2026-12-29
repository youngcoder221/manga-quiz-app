import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import {
  type CategoryStats,
  getLevelInfo,
  usePlayerStore,
} from "@/features/player/store/usePlayerStore";
import { QUESTION_DURATION_SECONDS } from "@/features/quiz/hooks/useQuizSession";
import { generateClassicQuiz } from "@/features/quiz/services/quizGenerator.service";
import type { QuizQuestion } from "@/features/quiz/types/quiz.types";
import { triggerErrorHaptic, triggerSuccessHaptic } from "@/lib/haptics";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";

const DUEL_QUESTION_COUNT = 10;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type DuelPhase =
  | "lobby"
  | "waiting_room"
  | "playing"
  | "waiting_opponent"
  | "finished";

export type DuelPlayer = {
  playerId: string;
  username: string;
  level: number;
};

type ProgressPayload = {
  playerId: string;
  score: number;
  answeredCount: number;
  finished: boolean;
};

function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

function createEmptyBreakdown(): CategoryStats {
  return {
    studio: { correct: 0, total: 0 },
    year: { correct: 0, total: 0 },
    character: { correct: 0, total: 0 },
    cover: { correct: 0, total: 0 },
  };
}

export function useDuelRoom(animes: AnimeMedia[] | undefined) {
  const username = usePlayerStore((s) => s.username);
  const xp = usePlayerStore((s) => s.xp);
  const recordQuizResult = usePlayerStore((s) => s.recordQuizResult);
  const { level } = getLevelInfo(xp);

  const myId = useRef(
    `p-${Math.random().toString(36).slice(2, 10)}`
  ).current;

  const channelRef = useRef<RealtimeChannel | null>(null);
  const phaseRef = useRef<DuelPhase>("lobby");
  const opponentFinishedRef = useRef(false);

  const [phase, setPhase] = useState<DuelPhase>("lobby");
  const [roomCode, setRoomCode] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [opponent, setOpponent] = useState<DuelPlayer | null>(null);
  const [opponentScore, setOpponentScore] = useState(0);
  const [opponentAnswered, setOpponentAnswered] = useState(0);
  const [opponentFinished, setOpponentFinished] = useState(false);
  const [opponentLeft, setOpponentLeft] = useState(false);
  const [wantsRematch, setWantsRematch] = useState(false);
  const [opponentWantsRematch, setOpponentWantsRematch] = useState(false);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnsweredCurrent, setHasAnsweredCurrent] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION_SECONDS);
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryStats>(
    createEmptyBreakdown
  );

  const updatePhase = useCallback((next: DuelPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const cleanupChannel = useCallback(async () => {
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      void cleanupChannel();
    };
  }, [cleanupChannel]);

  const connectToChannel = useCallback(
    async (code: string, hostFlag: boolean) => {
      await cleanupChannel();
      setConnectionError(null);
      setOpponent(null);
      setOpponentScore(0);
      setOpponentAnswered(0);
      setOpponentFinished(false);
      opponentFinishedRef.current = false;
      setOpponentLeft(false);
      setWantsRematch(false);
      setOpponentWantsRematch(false);

      const cleanCode = code.trim().toUpperCase();
      setRoomCode(cleanCode);
      setIsHost(hostFlag);

      const channel = supabase.channel(`duel:${cleanCode}`, {
        config: {
          broadcast: { self: false },
          presence: { key: myId },
        },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState<DuelPlayer>();
          const others = Object.values(state)
            .flat()
            .filter((p) => p.playerId !== myId);

          if (others.length > 0) {
            setOpponent(others[0]);
            setOpponentLeft(false);
          } else {
            setOpponent(null);
            if (
              phaseRef.current === "playing" ||
              phaseRef.current === "waiting_opponent"
            ) {
              setOpponentLeft(true);
            }
          }
        })
        .on("broadcast", { event: "start_game" }, ({ payload }) => {
          const incoming = payload as { questions: QuizQuestion[] };
          if (!incoming?.questions?.length) return;

          setQuestions(incoming.questions);
          setCurrentIndex(0);
          setSelectedOption(null);
          setHasAnsweredCurrent(false);
          setScore(0);
          setCorrectCount(0);
          setStreak(0);
          setBestStreak(0);
          setTimeLeft(QUESTION_DURATION_SECONDS);
          setCategoryBreakdown(createEmptyBreakdown());
          setOpponentScore(0);
          setOpponentAnswered(0);
          setOpponentFinished(false);
          opponentFinishedRef.current = false;
          setWantsRematch(false);
          setOpponentWantsRematch(false);
          updatePhase("playing");
        })
        .on("broadcast", { event: "progress_update" }, ({ payload }) => {
          const data = payload as ProgressPayload;
          if (!data || data.playerId === myId) return;

          setOpponentScore(data.score);
          setOpponentAnswered(data.answeredCount);
          if (data.finished) {
            setOpponentFinished(true);
            opponentFinishedRef.current = true;
            if (phaseRef.current === "waiting_opponent") {
              updatePhase("finished");
            }
          }
        })
        .on("broadcast", { event: "rematch_request" }, ({ payload }) => {
          const data = payload as { playerId: string };
          if (!data || data.playerId === myId) return;
          setOpponentWantsRematch(true);
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            await channel.track({
              playerId: myId,
              username,
              level,
            });
            updatePhase("waiting_room");
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setConnectionError(
              "Impossible de se connecter à la salle. Vérifie ta connexion."
            );
          }
        });

      channelRef.current = channel;
    },
    [cleanupChannel, level, myId, updatePhase, username]
  );

  const createRoom = useCallback(() => {
    const code = generateRoomCode();
    void connectToChannel(code, true);
  }, [connectToChannel]);

  const joinRoom = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      if (clean.length < 4) {
        setConnectionError("Entre un code de salle valide (5 caractères).");
        return;
      }
      void connectToChannel(clean, false);
    },
    [connectToChannel]
  );

  const startDuel = useCallback(async () => {
    if (!isHost || !animes || animes.length === 0 || !channelRef.current) {
      return;
    }

    const generated = generateClassicQuiz(animes, DUEL_QUESTION_COUNT);
    setQuestions(generated);
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasAnsweredCurrent(false);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(QUESTION_DURATION_SECONDS);
    setCategoryBreakdown(createEmptyBreakdown());
    setOpponentScore(0);
    setOpponentAnswered(0);
    setOpponentFinished(false);
    opponentFinishedRef.current = false;
    setWantsRematch(false);
    setOpponentWantsRematch(false);

    await channelRef.current.send({
      type: "broadcast",
      event: "start_game",
      payload: { questions: generated },
    });

    updatePhase("playing");
  }, [animes, isHost, updatePhase]);

  const currentQuestion = questions[currentIndex] ?? null;

  // Décompte du chrono pendant la partie
  useEffect(() => {
    if (phase !== "playing" || hasAnsweredCurrent || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, hasAnsweredCurrent, timeLeft]);

  // Temps écoulé
  useEffect(() => {
    if (
      phase === "playing" &&
      !hasAnsweredCurrent &&
      timeLeft === 0 &&
      currentQuestion
    ) {
      setHasAnsweredCurrent(true);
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
  }, [phase, hasAnsweredCurrent, timeLeft, currentQuestion]);

  const selectAnswer = useCallback(
    (option: string) => {
      if (phase !== "playing" || hasAnsweredCurrent || !currentQuestion) return;

      const isCorrect = option === currentQuestion.correctAnswer;
      setSelectedOption(option);
      setHasAnsweredCurrent(true);

      setCategoryBreakdown((prev) => ({
        ...prev,
        [currentQuestion.category]: {
          correct:
            prev[currentQuestion.category].correct + (isCorrect ? 1 : 0),
          total: prev[currentQuestion.category].total + 1,
        },
      }));

      let updatedScore = score;
      if (isCorrect) {
        const nextStreak = streak + 1;
        const earned = 100 + timeLeft * 10 + streak * 25;
        updatedScore = score + earned;
        setScore(updatedScore);
        setCorrectCount((prev) => prev + 1);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        triggerSuccessHaptic();
      } else {
        setStreak(0);
        triggerErrorHaptic();
      }

      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "progress_update",
          payload: {
            playerId: myId,
            score: updatedScore,
            answeredCount: currentIndex + 1,
            finished: false,
          } satisfies ProgressPayload,
        });
      }
    },
    [
      phase,
      hasAnsweredCurrent,
      currentQuestion,
      score,
      streak,
      timeLeft,
      myId,
      currentIndex,
    ]
  );

  const nextQuestion = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      if (channelRef.current) {
        void channelRef.current.send({
          type: "broadcast",
          event: "progress_update",
          payload: {
            playerId: myId,
            score,
            answeredCount: questions.length,
            finished: true,
          } satisfies ProgressPayload,
        });
      }

      recordQuizResult({
        score,
        correctCount,
        totalQuestions: questions.length,
        bestStreak,
        categoryBreakdown,
      });

      updatePhase(
        opponentFinishedRef.current ? "finished" : "waiting_opponent"
      );
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setHasAnsweredCurrent(false);
    setTimeLeft(QUESTION_DURATION_SECONDS);
  }, [
    currentIndex,
    questions.length,
    myId,
    score,
    recordQuizResult,
    correctCount,
    bestStreak,
    categoryBreakdown,
    updatePhase,
  ]);

  const requestRematch = useCallback(() => {
    if (!channelRef.current || opponentLeft || wantsRematch) return;
    setWantsRematch(true);
    void channelRef.current.send({
      type: "broadcast",
      event: "rematch_request",
      payload: { playerId: myId },
    });
  }, [myId, opponentLeft, wantsRematch]);

  // Déclenche automatiquement la nouvelle manche dès que les 2 joueurs acceptent
  useEffect(() => {
    if (
      phase === "finished" &&
      isHost &&
      wantsRematch &&
      opponentWantsRematch &&
      !opponentLeft
    ) {
      setWantsRematch(false);
      setOpponentWantsRematch(false);
      void startDuel();
    }
  }, [
    phase,
    isHost,
    wantsRematch,
    opponentWantsRematch,
    opponentLeft,
    startDuel,
  ]);

  const leaveDuel = useCallback(async () => {
    await cleanupChannel();
    updatePhase("lobby");
    setRoomCode("");
    setOpponent(null);
    setWantsRematch(false);
    setOpponentWantsRematch(false);
  }, [cleanupChannel, updatePhase]);

  return {
    phase,
    roomCode,
    isHost,
    connectionError,
    username,
    opponent,
    opponentScore,
    opponentAnswered,
    opponentFinished,
    opponentLeft,
    wantsRematch,
    opponentWantsRematch,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    selectedOption,
    hasAnsweredCurrent,
    score,
    correctCount,
    streak,
    timeLeft,
    createRoom,
    joinRoom,
    startDuel,
    selectAnswer,
    nextQuestion,
    requestRematch,
    leaveDuel,
  };
}