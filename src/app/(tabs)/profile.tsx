import { BentoCard } from "@/components/ui/BentoCard";
import { CloudAuthCard } from "@/features/auth/components/CloudAuthCard";
import {
  XP_PER_LEVEL,
  getLevelInfo,
  usePlayerStore,
} from "@/features/player/store/usePlayerStore";
import type { QuestionCategory } from "@/features/quiz/types/quiz.types";
import {
  Award,
  Check,
  Edit3,
  Flame,
  Gamepad2,
  Target,
  Trash2,
  Trophy,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORY_INFO: { key: QuestionCategory; label: string; color: string }[] =
  [
    { key: "studio", label: "Studios d’animation", color: "bg-indigo-500" },
    { key: "year", label: "Années de sortie", color: "bg-amber-500" },
    { key: "character", label: "Personnages", color: "bg-rose-500" },
    { key: "cover", label: "Affiches & Couvertures", color: "bg-emerald-500" },
  ];

export default function ProfileScreen() {
  const {
    username,
    xp,
    gamesPlayed,
    totalQuestionsAnswered,
    totalCorrectAnswers,
    bestScore,
    bestStreak,
    dailyStreak,
    categoryStats,
    setUsername,
    resetStats,
  } = usePlayerStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(username);
  const [confirmReset, setConfirmReset] = useState(false);

  const { level, currentLevelXp, progressPercent, title } = getLevelInfo(xp);
  const globalAccuracy =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100)
      : 0;

  const handleSaveName = () => {
    setUsername(draftName);
    setIsEditingName(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-3xl self-center px-5 pb-10 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-extrabold text-white">Mon Profil</Text>

        {/* Synchronisation Cloud Supabase */}
        <CloudAuthCard />

        {/* Carte Identité & Niveau XP */}
        <BentoCard className="mt-4 border-indigo-500/30 bg-indigo-950/20">
          <View className="flex-row items-center gap-4">
            <View className="h-16 w-16 items-center justify-center rounded-3xl bg-rose-500/20 border border-rose-500/40">
              <Text className="text-2xl font-black text-rose-400">
                {username.slice(0, 1).toUpperCase()}
              </Text>
            </View>

            <View className="flex-1">
              {isEditingName ? (
                <View className="flex-row items-center gap-2">
                  <TextInput
                    value={draftName}
                    onChangeText={setDraftName}
                    maxLength={20}
                    autoFocus
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-bold text-white"
                  />
                  <Pressable
                    onPress={handleSaveName}
                    className="rounded-xl bg-emerald-500 p-2.5"
                  >
                    <Check size={16} color="#ffffff" />
                  </Pressable>
                </View>
              ) : (
                <View className="flex-row items-center gap-2">
                  <Text className="text-xl font-extrabold text-white">
                    {username}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setDraftName(username);
                      setIsEditingName(true);
                    }}
                    className="rounded-lg bg-slate-800 p-1.5"
                  >
                    <Edit3 size={14} color="#94a3b8" />
                  </Pressable>
                </View>
              )}

              <View className="mt-1 flex-row items-center gap-1.5">
                <Award size={14} color="#818cf8" />
                <Text className="text-xs font-bold text-indigo-400">
                  Niveau {level} • {title}
                </Text>
              </View>
            </View>
          </View>

          {/* Barre XP */}
          <View className="mt-5">
            <View className="mb-1.5 flex-row justify-between">
              <Text className="text-xs font-semibold text-slate-400">
                Expérience ({xp} XP total)
              </Text>
              <Text className="text-xs font-bold text-indigo-300">
                {currentLevelXp} / {XP_PER_LEVEL} XP
              </Text>
            </View>
            <View className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <View
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          </View>
        </BentoCard>

        {/* Grille Bento : Statistiques Clés */}
        <Text className="mb-3 mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">
          Statistiques
        </Text>

        <View className="flex-row flex-wrap gap-3">
          <BentoCard className="min-w-[47%] flex-1">
            <Trophy size={18} color="#fbbf24" />
            <Text className="mt-2 text-2xl font-black text-white">
              {bestScore}
            </Text>
            <Text className="text-xs text-slate-400">Meilleur score</Text>
          </BentoCard>

          <BentoCard className="min-w-[47%] flex-1">
            <Target size={18} color="#34d399" />
            <Text className="mt-2 text-2xl font-black text-white">
              {globalAccuracy}%
            </Text>
            <Text className="text-xs text-slate-400">Précision globale</Text>
          </BentoCard>

          <BentoCard className="min-w-[47%] flex-1">
            <Gamepad2 size={18} color="#818cf8" />
            <Text className="mt-2 text-2xl font-black text-white">
              {gamesPlayed}
            </Text>
            <Text className="text-xs text-slate-400">Parties jouées</Text>
          </BentoCard>

          <BentoCard className="min-w-[47%] flex-1">
            <Flame size={18} color="#fb7185" />
            <Text className="mt-2 text-2xl font-black text-white">
              x{bestStreak} • {dailyStreak}j
            </Text>
            <Text className="text-xs text-slate-400">
              Combo max • Streak jours
            </Text>
          </BentoCard>
        </View>

        {/* Maîtrise par catégorie */}
        <Text className="mb-3 mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">
          Maîtrise par thème
        </Text>

        <BentoCard className="gap-4">
          {CATEGORY_INFO.map((cat) => {
            const stat = categoryStats[cat.key];
            const ratio =
              stat.total > 0
                ? Math.round((stat.correct / stat.total) * 100)
                : 0;

            return (
              <View key={cat.key}>
                <View className="mb-1.5 flex-row justify-between">
                  <Text className="text-xs font-bold text-slate-200">
                    {cat.label}
                  </Text>
                  <Text className="text-xs font-semibold text-slate-400">
                    {stat.correct}/{stat.total} ({ratio}%)
                  </Text>
                </View>
                <View className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <View
                    className={`h-full rounded-full ${cat.color}`}
                    style={{ width: `${ratio}%` }}
                  />
                </View>
              </View>
            );
          })}
        </BentoCard>

        {/* Réinitialisation */}
        <View className="mt-7 items-center">
          {!confirmReset ? (
            <Pressable
              onPress={() => setConfirmReset(true)}
              className="flex-row items-center gap-2 rounded-xl border border-slate-800 px-4 py-2.5"
            >
              <Trash2 size={14} color="#94a3b8" />
              <Text className="text-xs font-semibold text-slate-400">
                Réinitialiser mes statistiques
              </Text>
            </Pressable>
          ) : (
            <View className="flex-row items-center gap-3">
              <Pressable
                onPress={() => {
                  resetStats();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2.5"
              >
                <Text className="text-xs font-bold text-white">
                  Confirmer la suppression
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setConfirmReset(false)}
                className="rounded-xl bg-slate-800 px-4 py-2.5"
              >
                <Text className="text-xs font-bold text-slate-300">
                  Annuler
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}