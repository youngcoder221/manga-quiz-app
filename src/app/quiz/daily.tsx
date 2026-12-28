import { BentoCard } from "@/components/ui/BentoCard";
import { usePopularAnimes } from "@/features/anime/hooks/usePopularAnimes";
import {
  getLocalDateKey,
  usePlayerStore,
} from "@/features/player/store/usePlayerStore";
import {
  extractDailyCharacters,
  getDailyCharacter,
  type DailyCharacterTarget,
} from "@/features/quiz/services/dailyChallenge.service";
import { triggerErrorHaptic, triggerSuccessHaptic } from "@/lib/haptics";
import { useRouter } from "expo-router";
import {
  CheckCircle2,
  Home,
  Lock,
  Search,
  Sparkles,
  Flag,
  X,
  XCircle,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MAX_ATTEMPTS = 5;

function getNameInitialsHint(name: string): string {
  const parts = name.trim().split(/\s+/);
  const initials = parts.map((p) => `${p.charAt(0).toUpperCase()}.`).join(" ");
  return `${parts.length} mot${parts.length > 1 ? "s" : ""} • Initiales : ${initials}`;
}

export default function DailyChallengeScreen() {
  const router = useRouter();
  const todayKey = getLocalDateKey();

  const { data: animes, isLoading, isError, refetch } = usePopularAnimes();
  const todayRecord = usePlayerStore(
    (s) => s.dailyChallengeHistory[todayKey]
  );
  const recordDailyChallengeResult = usePlayerStore(
    (s) => s.recordDailyChallengeResult
  );
  const clearDailyChallengeForDate = usePlayerStore(
    (s) => s.clearDailyChallengeForDate
  );

  const [guesses, setGuesses] = useState<string[]>([]);
  const [searchText, setSearchText] = useState("");

  const allCharacters = useMemo(
    () => (animes ? extractDailyCharacters(animes) : []),
    [animes]
  );

  const target = useMemo(
    () => getDailyCharacter(allCharacters, todayKey),
    [allCharacters, todayKey]
  );

  const suggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (q.length < 1) return [];

    return allCharacters
      .filter(
        (char) =>
          !guesses.includes(char.name) &&
          (char.name.toLowerCase().includes(q) ||
            char.animeTitle.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [allCharacters, guesses, searchText]);

  const handleGiveUp = () => {
    if (!target || todayRecord) return;
    triggerErrorHaptic();
    recordDailyChallengeResult(todayKey, {
      won: false,
      attempts: guesses.length,
      characterName: target.name,
      animeTitle: target.animeTitle,
    });
  };

  const handleSubmitGuess = (candidate: DailyCharacterTarget) => {
    if (!target || todayRecord) return;

    const nextGuesses = [...guesses, candidate.name];
    const isCorrect = candidate.name === target.name;
    const isLastAttempt = nextGuesses.length >= MAX_ATTEMPTS;

    setGuesses(nextGuesses);
    setSearchText("");

    if (isCorrect) {
      triggerSuccessHaptic();
      recordDailyChallengeResult(todayKey, {
        won: true,
        attempts: nextGuesses.length,
        characterName: target.name,
        animeTitle: target.animeTitle,
      });
    } else {
      triggerErrorHaptic();
      if (isLastAttempt) {
        recordDailyChallengeResult(todayKey, {
          won: false,
          attempts: nextGuesses.length,
          characterName: target.name,
          animeTitle: target.animeTitle,
        });
      }
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator size="large" color="#f43f5e" />
        <Text className="mt-3 text-sm text-slate-400">
          Chargement du Défi du Jour...
        </Text>
      </SafeAreaView>
    );
  }

  if (isError || !target) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-950 px-6">
        <Text className="text-center text-base font-semibold text-rose-400">
          Impossible de charger le défi du jour.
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

  const wrongAttempts = guesses.length;
  const clues = [
    {
      step: 1,
      title: "Genres de l’anime",
      value: target.genres.slice(0, 3).join(" • ") || "Non renseigné",
      unlocked: wrongAttempts >= 0,
    },
    {
      step: 2,
      title: "Diffusion & Épisodes",
      value: `${target.seasonYear ?? "?"} • ${target.episodes ?? "?"} épisodes`,
      unlocked: wrongAttempts >= 1,
    },
    {
      step: 3,
      title: "Studio d’animation",
      value: target.studio,
      unlocked: wrongAttempts >= 2,
    },
    {
      step: 4,
      title: "Indice sur le nom",
      value: getNameInitialsHint(target.name),
      unlocked: wrongAttempts >= 3,
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-2xl self-center px-5 pb-10 pt-2"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Barre supérieure */}
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-slate-900"
          >
            <X size={20} color="#e2e8f0" />
          </Pressable>

          <View className="flex-row items-center gap-1.5">
            <Sparkles size={16} color="#fb7185" />
            <Text className="text-sm font-extrabold text-white">
              Défi du Jour
            </Text>
          </View>

          <View className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5">
            <Text className="text-xs font-bold text-slate-300">
              {todayRecord
                ? `${todayRecord.attempts}/${MAX_ATTEMPTS}`
                : `${wrongAttempts}/${MAX_ATTEMPTS}`}
            </Text>
          </View>
        </View>

        {/* Écran Résultat si déjà terminé aujourd'hui */}
        {todayRecord ? (
          <BentoCard className="mt-6 items-center border-rose-500/30 p-6">
            <View
              className={`rounded-full px-3.5 py-1 ${
                todayRecord.won ? "bg-emerald-500/15" : "bg-rose-500/15"
              }`}
            >
              <Text
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  todayRecord.won ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {todayRecord.won
                  ? `Trouvé en ${todayRecord.attempts} essai(s) !`
                  : "Dommage pour aujourd’hui !"}
              </Text>
            </View>

            <Image
              source={{ uri: target.imageUrl }}
              className="mt-5 h-52 w-40 rounded-2xl border border-slate-700 bg-slate-800"
              resizeMode="cover"
            />

            <Text className="mt-4 text-center text-2xl font-black text-white">
              {todayRecord.characterName}
            </Text>
            <Text className="mt-1 text-center text-sm font-medium text-slate-400">
              Anime : {todayRecord.animeTitle}
            </Text>

            <View className="mt-4 rounded-2xl bg-slate-950 px-5 py-3">
              <Text className="text-sm font-bold text-amber-400">
                +{todayRecord.gainedXp} XP gagnés
              </Text>
            </View>

            <Text className="mt-4 text-center text-xs text-slate-500">
              Reviens demain pour un nouveau personnage mystère !
            </Text>

            <Pressable
              onPress={() => router.back()}
              className="mt-6 w-full flex-row items-center justify-center gap-2 rounded-2xl bg-rose-500 py-3.5 active:opacity-90"
            >
              <Home size={18} color="#ffffff" />
              <Text className="text-base font-bold text-white">
                Retour à l’accueil
              </Text>
            </Pressable>

            {__DEV__ && (
              <Pressable
                onPress={() => {
                  setGuesses([]);
                  setSearchText("");
                  clearDailyChallengeForDate(todayKey);
                }}
                className="mt-3 w-full items-center rounded-2xl border border-dashed border-amber-500/40 py-2.5 active:opacity-80"
              >
                <Text className="text-xs font-bold text-amber-400">
                  [DEV] Réinitialiser le défi du jour
                </Text>
              </Pressable>
            )}
          </BentoCard>
        ) : (
          <>
            {/* Pastilles d'essais */}
            <View className="mt-4 flex-row justify-center gap-2">
              {Array.from({ length: MAX_ATTEMPTS }).map((_, idx) => {
                const isUsed = idx < wrongAttempts;
                return (
                  <View
                    key={idx}
                    className={`h-2.5 w-10 rounded-full ${
                      isUsed ? "bg-rose-500" : "bg-slate-800"
                    }`}
                  />
                );
              })}
            </View>

            {/* Portrait flouté dès le début, de plus en plus net à chaque erreur */}
            <View className="mt-4 items-center">
              <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                Portrait mystère (s’éclaircit à chaque essai)
              </Text>
              <Image
                source={{ uri: target.imageUrl }}
                className="h-40 w-32 rounded-2xl border border-amber-500/40 bg-slate-800"
                resizeMode="cover"
                blurRadius={[14, 10, 6, 3, 1][Math.min(wrongAttempts, 4)]}
              />
            </View>

            {/* Indices progressifs */}
            <View className="mt-4 gap-2.5">
              {clues.map((clue) => (
                <View
                  key={clue.step}
                  className={`flex-row items-center justify-between rounded-2xl border px-4 py-3 ${
                    clue.unlocked
                      ? "border-slate-800 bg-slate-900"
                      : "border-slate-800/40 bg-slate-900/40"
                  }`}
                >
                  <View className="flex-1">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Indice {clue.step} • {clue.title}
                    </Text>
                    {clue.unlocked ? (
                      <Text className="mt-0.5 text-sm font-bold text-white">
                        {clue.value}
                      </Text>
                    ) : (
                      <Text className="mt-0.5 text-xs italic text-slate-500">
                        Débloqué après {clue.step - 1} erreur(s)
                      </Text>
                    )}
                  </View>

                  {clue.unlocked ? (
                    <CheckCircle2 size={16} color="#34d399" />
                  ) : (
                    <Lock size={16} color="#64748b" />
                  )}
                </View>
              ))}
            </View>

            {/* Barre de saisie avec autocomplétion */}
            <View className="mt-5">
              <View className="flex-row items-center gap-2.5 rounded-2xl border border-rose-500/40 bg-slate-900 px-4 py-3">
                <Search size={18} color="#fb7185" />
                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Nom du personnage ou de son anime..."
                  placeholderTextColor="#64748b"
                  className="flex-1 text-sm font-medium text-white"
                />
              </View>

              {suggestions.length > 0 && (
                <View className="mt-2 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                  {suggestions.map((char) => (
                    <Pressable
                      key={char.id}
                      onPress={() => handleSubmitGuess(char)}
                      className="flex-row items-center justify-between border-b border-slate-800/80 px-4 py-3 active:bg-slate-800"
                    >
                      <View className="flex-1 pr-3">
                        <Text className="text-sm font-bold text-white">
                          {char.name}
                        </Text>
                        <Text className="text-xs text-slate-400" numberOfLines={1}>
                          {char.animeTitle}
                        </Text>
                      </View>
                      <Text className="text-xs font-bold text-rose-400">
                        Choisir
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Essais précédents */}
            {guesses.length > 0 && (
              <View className="mt-5 gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tes essais
                </Text>
                {guesses.map((guess) => (
                  <View
                    key={guess}
                    className="flex-row items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5"
                  >
                    <XCircle size={16} color="#fb7185" />
                    <Text className="text-sm font-semibold text-rose-200">
                      {guess}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Bouton d'abandon pour les novices */}
            <Pressable
              onPress={handleGiveUp}
              className="mt-6 flex-row items-center justify-center gap-2 self-center rounded-xl border border-slate-800 px-4 py-2.5 active:opacity-80"
            >
              <Flag size={14} color="#94a3b8" />
              <Text className="text-xs font-semibold text-slate-400">
                Abandonner et révéler la réponse
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}