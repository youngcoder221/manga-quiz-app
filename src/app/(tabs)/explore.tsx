import { usePopularAnimes } from "@/features/anime/hooks/usePopularAnimes";
import { getAnimeDisplayTitle } from "@/features/anime/services/anilist.service";
import type { AnimeMedia } from "@/features/anime/types/anime.schema";
import { Search, Star } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function AnimeCard({ anime }: { anime: AnimeMedia }) {
  const title = getAnimeDisplayTitle(anime);
  const studio = anime.studios.nodes[0]?.name ?? "Studio inconnu";

  return (
    <View className="mb-3 flex-row gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-3">
      <Image
        source={{ uri: anime.coverImage.large }}
        className="h-28 w-20 rounded-xl bg-slate-800"
        resizeMode="cover"
      />
      <View className="flex-1 justify-between py-0.5">
        <View>
          <Text
            className="text-base font-bold text-white"
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text className="mt-1 text-xs text-slate-400">
            {studio} {anime.seasonYear ? `• ${anime.seasonYear}` : ""}
          </Text>
        </View>

        <View className="flex-row flex-wrap items-center gap-1.5">
          {anime.averageScore && (
            <View className="flex-row items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1">
              <Star size={12} color="#fbbf24" fill="#fbbf24" />
              <Text className="text-xs font-bold text-amber-400">
                {anime.averageScore}%
              </Text>
            </View>
          )}
          {anime.genres.slice(0, 2).map((genre) => (
            <View
              key={genre}
              className="rounded-lg bg-slate-800 px-2 py-1"
            >
              <Text className="text-[11px] font-medium text-slate-300">
                {genre}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function ExploreScreen() {
  const { data: animes, isLoading, isError, refetch } = usePopularAnimes();
  const [search, setSearch] = useState("");

  const filteredAnimes = useMemo(() => {
    if (!animes) return [];
    const query = search.trim().toLowerCase();
    if (!query) return animes;

    return animes.filter((anime) => {
      const titleEn = anime.title.english?.toLowerCase() ?? "";
      const titleRo = anime.title.romaji.toLowerCase();
      const matchesGenre = anime.genres.some((g) =>
        g.toLowerCase().includes(query)
      );
      return titleEn.includes(query) || titleRo.includes(query) || matchesGenre;
    });
  }, [animes, search]);

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={["top"]}>
      <View className="w-full max-w-3xl flex-1 self-center px-5 pt-4">
        <Text className="text-2xl font-extrabold text-white">
          Culture &amp; Wiki
        </Text>
        <Text className="mt-1 text-sm text-slate-400">
          Top animes populaires en direct d’AniList
        </Text>

        {/* Barre de recherche */}
        <View className="my-4 flex-row items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
          <Search size={18} color="#64748b" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un anime ou un genre..."
            placeholderTextColor="#64748b"
            className="flex-1 text-sm text-white"
          />
        </View>

        {isLoading && (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#f43f5e" />
            <Text className="mt-3 text-sm text-slate-400">
              Chargement des données AniList...
            </Text>
          </View>
        )}

        {isError && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-center text-sm text-rose-400">
              Impossible de contacter AniList pour le moment.
            </Text>
            <Pressable
              onPress={() => refetch()}
              className="mt-4 rounded-xl bg-rose-500 px-5 py-2.5"
            >
              <Text className="text-sm font-bold text-white">Réessayer</Text>
            </Pressable>
          </View>
        )}

        {!isLoading && !isError && (
          <FlatList
            data={filteredAnimes}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <AnimeCard anime={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="pb-6"
            ListEmptyComponent={
              <Text className="mt-10 text-center text-sm text-slate-500">
                Aucun anime trouvé pour « {search} ».
              </Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}