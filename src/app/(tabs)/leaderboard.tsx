import { BentoCard } from "@/components/ui/BentoCard";
import { useLeaderboard } from "@/features/leaderboard/hooks/useLeaderboard";
import type { LeaderboardEntry } from "@/features/leaderboard/services/leaderboard.service";
import { getLevelInfo } from "@/features/player/store/usePlayerStore";
import { supabase } from "@/lib/supabase";
import { useFocusEffect, useRouter } from "expo-router";
import { Crown, Flame, Medal, RefreshCw, Trophy, UserCheck } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function getRankBadgeStyle(rank: number) {
  if (rank === 1) return { bg: "bg-amber-500/20", border: "border-amber-500/40", text: "text-amber-400", color: "#fbbf24" };
  if (rank === 2) return { bg: "bg-slate-400/20", border: "border-slate-400/40", text: "text-slate-300", color: "#cbd5e1" };
  if (rank === 3) return { bg: "bg-orange-600/20", border: "border-orange-500/40", text: "text-orange-400", color: "#fb923c" };
  return { bg: "bg-slate-800", border: "border-slate-800", text: "text-slate-400", color: "#94a3b8" };
}

function LeaderboardRow({
  entry,
  rank,
  isCurrentUser,
}: {
  entry: LeaderboardEntry;
  rank: number;
  isCurrentUser: boolean;
}) {
  const { level, title } = getLevelInfo(entry.xp);
  const badge = getRankBadgeStyle(rank);

  return (
    <View
      className={`mb-2.5 flex-row items-center gap-3 rounded-2xl border p-3.5 ${
        isCurrentUser
          ? "border-indigo-500/60 bg-indigo-950/30"
          : "border-slate-800 bg-slate-900"
      }`}
    >
      {/* Position */}
      <View
        className={`h-10 w-10 items-center justify-center rounded-xl border ${badge.bg} ${badge.border}`}
      >
        {rank === 1 ? (
          <Crown size={18} color={badge.color} />
        ) : rank <= 3 ? (
          <Medal size={18} color={badge.color} />
        ) : (
          <Text className={`text-sm font-black ${badge.text}`}>#{rank}</Text>
        )}
      </View>

      {/* Infos Joueur */}
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-sm font-extrabold text-white" numberOfLines={1}>
            {entry.username}
          </Text>
          {isCurrentUser && (
            <View className="rounded-md bg-indigo-500/25 px-2 py-0.5">
              <Text className="text-[10px] font-bold uppercase text-indigo-300">
                Toi
              </Text>
            </View>
          )}
        </View>

        <Text className="mt-0.5 text-xs text-slate-400">
          Niv. {level} ({title}) • {entry.games_played} partie(s)
        </Text>
      </View>

      {/* XP & Streak */}
      <View className="items-end">
        <Text className="text-sm font-black text-amber-400">
          {entry.xp} XP
        </Text>
        {entry.daily_streak > 0 && (
          <View className="mt-0.5 flex-row items-center gap-1">
            <Flame size={11} color="#f59e0b" />
            <Text className="text-[11px] font-semibold text-slate-400">
              {entry.daily_streak}j
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function LeaderboardScreen() {
  const router = useRouter();
  const { data: players, isLoading, isError, isRefetching, refetch } =
    useLeaderboard();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUserId(session?.user?.id ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUserId(session?.user?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Rafraîchit automatiquement quand on revient sur l'onglet
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["top"]}>
      <View className="w-full max-w-3xl flex-1 self-center px-5 pt-4">
        {/* En-tête */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-extrabold text-white">
              Classement
            </Text>
            <Text className="mt-0.5 text-sm text-slate-400">
              Top 50 mondial par XP cumulée
            </Text>
          </View>

          <Pressable
            onPress={() => refetch()}
            disabled={isRefetching}
            className="h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 active:opacity-80"
          >
            {isRefetching ? (
              <ActivityIndicator size="small" color="#f43f5e" />
            ) : (
              <RefreshCw size={18} color="#e2e8f0" />
            )}
          </Pressable>
        </View>

        {/* Invitation si non connecté */}
        {!currentUserId && (
          <BentoCard
            onPress={() => router.push("/(tabs)/profile")}
            className="mt-4 flex-row items-center justify-between border-indigo-500/30 bg-indigo-950/20 p-4"
          >
            <View className="flex-1 pr-3">
              <Text className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Apparaître dans le Top 50
              </Text>
              <Text className="mt-0.5 text-xs text-slate-300">
                Connecte-toi dans Profil pour synchroniser ton score ici !
              </Text>
            </View>
            <UserCheck size={20} color="#818cf8" />
          </BentoCard>
        )}

        {/* Corps de la page */}
        <View className="mt-4 flex-1">
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#f43f5e" />
              <Text className="mt-3 text-sm text-slate-400">
                Chargement du classement...
              </Text>
            </View>
          ) : isError ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-center text-sm text-rose-400">
                Impossible de charger le classement pour le moment.
              </Text>
              <Pressable
                onPress={() => refetch()}
                className="mt-4 rounded-xl bg-rose-500 px-5 py-2.5"
              >
                <Text className="text-sm font-bold text-white">Réessayer</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={players ?? []}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <LeaderboardRow
                  entry={item}
                  rank={index + 1}
                  isCurrentUser={item.id === currentUserId}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerClassName="pb-6"
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={() => {
                    void refetch();
                  }}
                  tintColor="#f43f5e"
                />
              }
              ListEmptyComponent={
                <View className="mt-12 items-center">
                  <Trophy size={40} color="#475569" />
                  <Text className="mt-3 text-center text-sm text-slate-400">
                    Aucun joueur classé pour le moment. Sois le premier !
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}