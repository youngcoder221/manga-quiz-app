import { usePopularAnimes } from "@/features/anime/hooks/usePopularAnimes";
import { QuizResultView } from "@/features/quiz/components/QuizResultView";
import { TimerBar } from "@/features/quiz/components/TimerBar";
import { useQuizSession } from "@/features/quiz/hooks/useQuizSession";
import type { QuestionCategory } from "@/features/quiz/types/quiz.types";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  X,
  XCircle,
} from "lucide-react-native";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  studio: "Studio",
  year: "Année de sortie",
  character: "Personnage",
  cover: "Couverture",
};

export default function ClassicQuizScreen() {
  const router = useRouter();
  const { data: animes, isLoading, isError, refetch } = usePopularAnimes();
  const {
    currentQuestion,
    currentIndex,
    totalQuestions,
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
  } = useQuizSession(animes);

  if (isLoading || (animes && !currentQuestion && status !== "finished")) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator size="large" color="#f43f5e" />
        <Text className="mt-3 text-sm text-slate-400">
          Préparation des questions...
        </Text>
      </SafeAreaView>
    );
  }

  if (isError || !animes) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-950 px-6">
        <Text className="text-center text-base font-semibold text-rose-400">
          Impossible de charger les questions depuis AniList.
        </Text>
        <Pressable
          onPress={() => refetch()}
          className="mt-4 rounded-xl bg-rose-500 px-5 py-3"
        >
          <Text className="font-bold text-white">Réessayer</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (status === "finished") {
    return (
      <SafeAreaView className="flex-1 bg-slate-950">
        <QuizResultView
          score={score}
          correctCount={correctCount}
          totalQuestions={totalQuestions}
          bestStreak={bestStreak}
          onRestart={restartQuiz}
          onGoHome={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  if (!currentQuestion) return null;

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-2xl self-center px-5 pb-10 pt-3"
        showsVerticalScrollIndicator={false}
      >
        {/* Barre supérieure : Fermer, Progression, Score & Combo */}
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-slate-900"
          >
            <X size={20} color="#e2e8f0" />
          </Pressable>

          <Text className="text-sm font-bold text-slate-300">
            Question {currentIndex + 1} / {totalQuestions}
          </Text>

          <View className="flex-row items-center gap-2">
            {streak > 1 && (
              <View className="flex-row items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1">
                <Flame size={14} color="#f59e0b" />
                <Text className="text-xs font-extrabold text-amber-400">
                  x{streak}
                </Text>
              </View>
            )}
            <View className="rounded-full bg-slate-900 px-3 py-1.5 border border-slate-800">
              <Text className="text-xs font-extrabold text-white">
                {score} pts
              </Text>
            </View>
          </View>
        </View>

        {/* Chronomètre */}
        <View className="mt-3">
          <TimerBar timeLeft={timeLeft} />
        </View>

        {/* Carte Question */}
        <View className="mt-3 items-center rounded-3xl border border-slate-800 bg-slate-900 p-4">
          <View className="rounded-full bg-indigo-500/15 px-3 py-1">
            <Text className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              {CATEGORY_LABELS[currentQuestion.category]}
            </Text>
          </View>

          {currentQuestion.imageUrl && (
            <Image
              source={{ uri: currentQuestion.imageUrl }}
              className="mt-3 h-36 w-28 rounded-2xl bg-slate-800"
              resizeMode="cover"
            />
          )}

          <Text className="mt-3 text-center text-base font-bold leading-6 text-white">
            {currentQuestion.prompt}
          </Text>
        </View>

        {/* Propositions */}
        <View className="mt-3 gap-2.5">
          {currentQuestion.options.map((option) => {
            const isCorrect = option === currentQuestion.correctAnswer;
            const isSelected = option === selectedOption;

            let containerClass =
              "border-slate-800 bg-slate-900 active:scale-[0.99]";
            let textClass = "text-white";

            if (status === "answered") {
              if (isCorrect) {
                containerClass = "border-emerald-500 bg-emerald-500/20";
                textClass = "text-emerald-300";
              } else if (isSelected) {
                containerClass = "border-rose-500 bg-rose-500/20";
                textClass = "text-rose-300";
              } else {
                containerClass = "border-slate-800/50 bg-slate-900/40 opacity-50";
                textClass = "text-slate-400";
              }
            }

            return (
              <Pressable
                key={option}
                disabled={status !== "playing"}
                onPress={() => selectAnswer(option)}
                className={`flex-row items-center justify-between rounded-2xl border px-4 py-3 ${containerClass}`}
              >
                <Text className={`flex-1 pr-3 text-sm font-semibold ${textClass}`}>
                  {option}
                </Text>

                {status === "answered" && isCorrect && (
                  <CheckCircle2 size={18} color="#34d399" />
                )}
                {status === "answered" && isSelected && !isCorrect && (
                  <XCircle size={18} color="#fb7185" />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Bouton fixe en bas : toujours visible sans scroller */}
      {status === "answered" && (
        <View className="w-full max-w-2xl self-center border-t border-slate-800/80 bg-slate-950 px-5 pb-3 pt-3">
          <Pressable
            onPress={nextQuestion}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-rose-500 py-3.5 active:opacity-90"
          >
            <Text className="text-base font-bold text-white">
              {currentIndex + 1 >= totalQuestions
                ? "Voir les résultats"
                : "Question suivante"}
            </Text>
            <ArrowRight size={18} color="#ffffff" />
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}