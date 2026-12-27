import { BentoCard } from "@/components/ui/BentoCard";
import { getLevelInfo, usePlayerStore } from "@/features/player/store/usePlayerStore";
import { useRouter } from "expo-router";
import { Flame, Image as ImageIcon, Music, Sparkles, Swords, Zap } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlayHomeScreen() {
  const router = useRouter();
  const dailyStreak = usePlayerStore((s) => s.dailyStreak);
  const xp = usePlayerStore((s) => s.xp);
  const username = usePlayerStore((s) => s.username);
  const { level, title } = getLevelInfo(xp);

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-3xl self-center px-5 pb-10 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-xs font-bold uppercase tracking-widest text-rose-500">
              Manga Quiz App
            </Text>
            <Text className="mt-1 text-2xl font-extrabold text-white">
              Salut, {username}
            </Text>
            <Text className="mt-0.5 text-xs font-medium text-slate-400">
              Niveau {level} • {title}
            </Text>
          </View>

          {/* Badge Streak */}
          <View className="flex-row items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-2">
            <Flame size={18} color="#f59e0b" />
            <Text className="text-sm font-bold text-amber-400">
              {dailyStreak} j
            </Text>
          </View>
        </View>

        {/* Carte Hero : Défi Quotidien */}
        <BentoCard
          onPress={() => console.log("Lancer le Défi Quotidien")}
          className="mt-6 border-rose-500/40 bg-rose-950/30"
        >
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-rose-500/20 px-3 py-1">
              <Text className="text-xs font-bold text-rose-400">
                DÉFI DU JOUR
              </Text>
            </View>
            <Sparkles size={20} color="#fb7185" />
          </View>

          <Text className="mt-4 text-xl font-extrabold text-white">
            Devine le personnage mystère
          </Text>
          <Text className="mt-1.5 text-sm leading-5 text-slate-300">
            1 personnage par jour, 5 indices progressifs. Sauras-tu trouver sans
            te tromper ?
          </Text>

          <View className="mt-5 self-start rounded-xl bg-rose-500 px-4 py-2.5">
            <Text className="text-sm font-bold text-white">Jouer maintenant</Text>
          </View>
        </BentoCard>

        {/* Grille Bento : Modes de jeu */}
        <Text className="mb-3 mt-7 text-sm font-bold uppercase tracking-wider text-slate-400">
          Modes de jeu
        </Text>

        <View className="flex-row flex-wrap gap-3">
          <BentoCard
            onPress={() => router.push("/quiz/classic")}
            className="min-w-[47%] flex-1"
          >
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/20">
              <Zap size={20} color="#818cf8" />
            </View>
            <Text className="mt-3 text-base font-bold text-white">
              Quiz Classique
            </Text>
            <Text className="mt-1 text-xs text-slate-400">
              10 questions chronométrées sur tes animes favoris
            </Text>
          </BentoCard>

          <BentoCard
            onPress={() => console.log("Pixel Challenge")}
            className="min-w-[47%] flex-1"
          >
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20">
              <ImageIcon size={20} color="#34d399" />
            </View>
            <Text className="mt-3 text-base font-bold text-white">
              Zoom / Pixel
            </Text>
            <Text className="mt-1 text-xs text-slate-400">
              Reconnais l’œuvre avant le dévoilement total
            </Text>
          </BentoCard>

          <BentoCard
            onPress={() => console.log("Blind Test")}
            className="min-w-[47%] flex-1"
          >
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20">
              <Music size={20} color="#fbbf24" />
            </View>
            <Text className="mt-3 text-base font-bold text-white">
              Blind Test
            </Text>
            <Text className="mt-1 text-xs text-slate-400">
              Openings et Endings cultes en 15 secondes
            </Text>
          </BentoCard>

          <BentoCard
            onPress={() => console.log("Duel 1v1")}
            className="min-w-[47%] flex-1"
          >
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20">
              <Swords size={20} color="#fb7185" />
            </View>
            <Text className="mt-3 text-base font-bold text-white">
              Duel 1v1
            </Text>
            <Text className="mt-1 text-xs text-slate-400">
              Affronte un joueur en direct et grimpe en ELO
            </Text>
          </BentoCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}