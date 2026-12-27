import { BentoCard } from "@/components/ui/BentoCard";
import { Flame, Home, RotateCcw, Trophy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type QuizResultViewProps = {
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  onRestart: () => void;
  onGoHome: () => void;
};

function getRank(correctCount: number, total: number) {
  const ratio = total > 0 ? correctCount / total : 0;
  if (ratio >= 0.9) return { letter: "S", label: "Légende Otaku", color: "text-amber-400" };
  if (ratio >= 0.7) return { letter: "A", label: "Maître Shonen", color: "text-emerald-400" };
  if (ratio >= 0.5) return { letter: "B", label: "Bon Connaisseur", color: "text-indigo-400" };
  return { letter: "C", label: "Apprenti Ninja", color: "text-rose-400" };
}

export function QuizResultView({
  score,
  correctCount,
  totalQuestions,
  bestStreak,
  onRestart,
  onGoHome,
}: QuizResultViewProps) {
  const rank = getRank(correctCount, totalQuestions);

  return (
    <View className="w-full max-w-xl flex-1 justify-center self-center px-5">
      <BentoCard className="items-center border-slate-800 p-7">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-amber-500/15">
          <Trophy size={32} color="#fbbf24" />
        </View>

        <Text className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">
          Partie terminée
        </Text>
        <Text className={`mt-1 text-5xl font-black ${rank.color}`}>
          Rang {rank.letter}
        </Text>
        <Text className="mt-1 text-base font-semibold text-white">
          {rank.label}
        </Text>

        {/* Statistiques de la partie */}
        <View className="mt-6 w-full flex-row gap-3">
          <View className="flex-1 items-center rounded-2xl bg-slate-950 p-4">
            <Text className="text-xs text-slate-400">Score</Text>
            <Text className="mt-1 text-xl font-extrabold text-white">
              {score}
            </Text>
          </View>

          <View className="flex-1 items-center rounded-2xl bg-slate-950 p-4">
            <Text className="text-xs text-slate-400">Précision</Text>
            <Text className="mt-1 text-xl font-extrabold text-emerald-400">
              {correctCount}/{totalQuestions}
            </Text>
          </View>

          <View className="flex-1 items-center rounded-2xl bg-slate-950 p-4">
            <Text className="text-xs text-slate-400">Combo max</Text>
            <View className="mt-1 flex-row items-center gap-1">
              <Flame size={16} color="#f59e0b" />
              <Text className="text-xl font-extrabold text-amber-400">
                x{bestStreak}
              </Text>
            </View>
          </View>
        </View>

        {/* Boutons d'action */}
        <View className="mt-7 w-full gap-3">
          <Pressable
            onPress={onRestart}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-rose-500 py-4 active:opacity-90"
          >
            <RotateCcw size={18} color="#ffffff" />
            <Text className="text-base font-bold text-white">Rejouer</Text>
          </Pressable>

          <Pressable
            onPress={onGoHome}
            className="flex-row items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 py-4 active:opacity-90"
          >
            <Home size={18} color="#e2e8f0" />
            <Text className="text-base font-bold text-slate-200">
              Retour à l’accueil
            </Text>
          </Pressable>
        </View>
      </BentoCard>
    </View>
  );
}