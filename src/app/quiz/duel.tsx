import { BentoCard } from "@/components/ui/BentoCard";
import { usePopularAnimes } from "@/features/anime/hooks/usePopularAnimes";
import { useDuelRoom } from "@/features/duel/hooks/useDuelRoom";
import { TimerBar } from "@/features/quiz/components/TimerBar";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Flame,
  Home,
  LogIn,
  PlusCircle,
  RotateCcw,
  Swords,
  Users,
  X,
  XCircle,
} from "lucide-react-native";
import { useState } from "react";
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

export default function DuelScreen() {
  const router = useRouter();
  const { data: animes, isLoading } = usePopularAnimes();
  const [joinCodeInput, setJoinCodeInput] = useState("");

  const {
    phase,
    roomCode,
    isHost,
    connectionError,
    username,
    opponent,
    opponentScore,
    opponentAnswered,
    opponentLeft,
    wantsRematch,
    opponentWantsRematch,
    currentQuestion,
    currentIndex,
    totalQuestions,
    selectedOption,
    hasAnsweredCurrent,
    score,
    streak,
    timeLeft,
    createRoom,
    joinRoom,
    startDuel,
    selectAnswer,
    nextQuestion,
    requestRematch,
    leaveDuel,
  } = useDuelRoom(animes);

  const handleExit = async () => {
    await leaveDuel();
    router.back();
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator size="large" color="#fb7185" />
        <Text className="mt-3 text-sm text-slate-400">
          Chargement de l’arène Duel...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-2xl self-center px-5 pb-6 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {/* Barre supérieure */}
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={handleExit}
            className="h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-slate-900"
          >
            <X size={20} color="#e2e8f0" />
          </Pressable>

          <View className="flex-row items-center gap-1.5">
            <Swords size={16} color="#fb7185" />
            <Text className="text-sm font-extrabold text-white">
              Duel 1v1 {roomCode ? `• ${roomCode}` : ""}
            </Text>
          </View>

          <View className="w-10" />
        </View>

        {/* PHASE 1 : LOBBY */}
        {phase === "lobby" && (
          <View className="mt-6 gap-4">
            <BentoCard className="border-rose-500/30 bg-rose-950/20">
              <View className="flex-row items-center gap-2">
                <PlusCircle size={20} color="#fb7185" />
                <Text className="text-lg font-extrabold text-white">
                  Créer une salle
                </Text>
              </View>
              <Text className="mt-1 text-xs text-slate-300">
                Génère un code à 5 lettres et invite un ami depuis son téléphone
                ou navigateur.
              </Text>
              <Pressable
                onPress={createRoom}
                disabled={!animes?.length}
                className="mt-4 items-center rounded-2xl bg-rose-500 py-3.5 active:opacity-90"
              >
                <Text className="text-sm font-bold text-white">
                  Créer un Duel
                </Text>
              </Pressable>
            </BentoCard>

            <BentoCard className="border-slate-800">
              <View className="flex-row items-center gap-2">
                <LogIn size={20} color="#818cf8" />
                <Text className="text-lg font-extrabold text-white">
                  Rejoindre une salle
                </Text>
              </View>
              <Text className="mt-1 text-xs text-slate-400">
                Entre le code communiqué par ton adversaire :
              </Text>

              <View className="mt-4 flex-row gap-2.5">
                <TextInput
                  value={joinCodeInput}
                  onChangeText={(t) => setJoinCodeInput(t.toUpperCase())}
                  maxLength={5}
                  autoCapitalize="characters"
                  placeholder="EX: K7P9M"
                  placeholderTextColor="#64748b"
                  className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-center text-base font-black tracking-widest text-white"
                />
                <Pressable
                  onPress={() => joinRoom(joinCodeInput)}
                  className="justify-center rounded-2xl bg-indigo-500 px-5 active:opacity-90"
                >
                  <Text className="text-sm font-bold text-white">
                    Rejoindre
                  </Text>
                </Pressable>
              </View>

              {connectionError && (
                <Text className="mt-3 text-xs font-semibold text-rose-400">
                  {connectionError}
                </Text>
              )}
            </BentoCard>
          </View>
        )}

        {/* PHASE 2 : SALLE D'ATTENTE */}
        {phase === "waiting_room" && (
          <BentoCard className="mt-6 items-center border-indigo-500/30 p-6">
            <Text className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Code de la salle
            </Text>
            <Text className="mt-2 text-4xl font-black tracking-[6px] text-rose-400">
              {roomCode}
            </Text>
            <Text className="mt-2 text-center text-xs text-slate-400">
              Partage ce code à ton adversaire pour qu’il rejoigne l’arène.
            </Text>

            <View className="mt-6 w-full gap-2.5">
              <View className="flex-row items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <Text className="text-sm font-bold text-white">
                  {username} (Toi)
                </Text>
                <Text className="text-xs font-bold text-emerald-400">Prêt</Text>
              </View>

              {opponent ? (
                <View className="flex-row items-center justify-between rounded-2xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3">
                  <Text className="text-sm font-bold text-white">
                    {opponent.username} (Niv. {opponent.level})
                  </Text>
                  <Text className="text-xs font-bold text-indigo-300">
                    Connecté
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 py-3.5">
                  <ActivityIndicator size="small" color="#94a3b8" />
                  <Text className="text-xs font-semibold text-slate-400">
                    En attente d’un adversaire...
                  </Text>
                </View>
              )}
            </View>

            {isHost ? (
              <Pressable
                onPress={startDuel}
                disabled={!opponent}
                className={`mt-6 w-full items-center rounded-2xl py-4 ${
                  opponent ? "bg-rose-500 active:opacity-90" : "bg-slate-800 opacity-50"
                }`}
              >
                <Text className="text-base font-bold text-white">
                  {opponent ? "Lancer le Duel !" : "Attente de l’adversaire..."}
                </Text>
              </Pressable>
            ) : (
              <View className="mt-6 flex-row items-center gap-2">
                <Users size={16} color="#818cf8" />
                <Text className="text-xs font-semibold text-indigo-300">
                  En attente que l’hôte lance la partie...
                </Text>
              </View>
            )}
          </BentoCard>
        )}

        {/* PHASE 3 : PARTIE EN COURS */}
        {phase === "playing" && currentQuestion && (
          <>
            {/* Tableau des scores en direct */}
            <View className="mt-3 flex-row gap-2.5">
              <View className="flex-1 rounded-2xl border border-indigo-500/40 bg-indigo-950/30 p-3">
                <Text className="text-[11px] font-bold text-indigo-300" numberOfLines={1}>
                  {username} (Toi)
                </Text>
                <View className="mt-0.5 flex-row items-center justify-between">
                  <Text className="text-lg font-black text-white">
                    {score} pts
                  </Text>
                  {streak > 1 && (
                    <View className="flex-row items-center gap-0.5">
                      <Flame size={12} color="#f59e0b" />
                      <Text className="text-xs font-bold text-amber-400">
                        x{streak}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <View className="flex-1 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-3">
                <Text className="text-[11px] font-bold text-rose-300" numberOfLines={1}>
                  {opponent?.username ?? "Adversaire"}
                </Text>
                <View className="mt-0.5 flex-row items-center justify-between">
                  <Text className="text-lg font-black text-white">
                    {opponentScore} pts
                  </Text>
                  <Text className="text-[11px] font-semibold text-slate-400">
                    {opponentAnswered}/{totalQuestions}
                  </Text>
                </View>
              </View>
            </View>

            {opponentLeft && (
              <Text className="mt-2 text-center text-xs font-semibold text-amber-400">
                Ton adversaire s’est déconnecté de la salle.
              </Text>
            )}

            <View className="mt-3">
              <TimerBar timeLeft={timeLeft} />
            </View>

            <View className="mt-3 items-center rounded-3xl border border-slate-800 bg-slate-900 p-4">
              <Text className="text-xs font-bold text-slate-400">
                Question {currentIndex + 1} / {totalQuestions}
              </Text>

              {currentQuestion.imageUrl && (
                <Image
                  source={{ uri: currentQuestion.imageUrl }}
                  className="mt-2.5 h-32 w-24 rounded-2xl bg-slate-800"
                  resizeMode="cover"
                />
              )}

              <Text className="mt-3 text-center text-base font-bold text-white">
                {currentQuestion.prompt}
              </Text>
            </View>

            <View className="mt-3 gap-2.5">
              {currentQuestion.options.map((option) => {
                const isCorrect = option === currentQuestion.correctAnswer;
                const isSelected = option === selectedOption;

                let containerClass =
                  "border-slate-800 bg-slate-900 active:scale-[0.99]";
                let textClass = "text-white";

                if (hasAnsweredCurrent) {
                  if (isCorrect) {
                    containerClass = "border-emerald-500 bg-emerald-500/20";
                    textClass = "text-emerald-300";
                  } else if (isSelected) {
                    containerClass = "border-rose-500 bg-rose-500/20";
                    textClass = "text-rose-300";
                  } else {
                    containerClass =
                      "border-slate-800/50 bg-slate-900/40 opacity-50";
                    textClass = "text-slate-400";
                  }
                }

                return (
                  <Pressable
                    key={option}
                    disabled={hasAnsweredCurrent}
                    onPress={() => selectAnswer(option)}
                    className={`flex-row items-center justify-between rounded-2xl border px-4 py-3 ${containerClass}`}
                  >
                    <Text
                      className={`flex-1 pr-3 text-sm font-semibold ${textClass}`}
                    >
                      {option}
                    </Text>

                    {hasAnsweredCurrent && isCorrect && (
                      <CheckCircle2 size={18} color="#34d399" />
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrect && (
                      <XCircle size={18} color="#fb7185" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {/* PHASE 4 : EN ATTENTE DE L'ADVERSAIRE */}
        {phase === "waiting_opponent" && (
          <BentoCard className="mt-8 items-center p-7">
            <ActivityIndicator size="large" color="#818cf8" />
            <Text className="mt-4 text-xl font-extrabold text-white">
              Tu as terminé !
            </Text>
            <Text className="mt-1 text-2xl font-black text-amber-400">
              {score} pts
            </Text>
            <Text className="mt-3 text-center text-sm text-slate-400">
              En attente que {opponent?.username ?? "ton adversaire"} termine
              ({opponentAnswered}/{totalQuestions})...
            </Text>

            {opponentLeft && (
              <Pressable
                onPress={handleExit}
                className="mt-6 rounded-2xl bg-slate-800 px-5 py-3"
              >
                <Text className="text-sm font-bold text-white">
                  Adversaire parti • Quitter
                </Text>
              </Pressable>
            )}
          </BentoCard>
        )}

        {/* PHASE 5 : VERDICT FINAL DU DUEL */}
        {phase === "finished" && (
          <BentoCard className="mt-8 items-center border-amber-500/30 p-7">
            <View className="h-16 w-16 items-center justify-center rounded-3xl bg-amber-500/15">
              <Crown
                size={32}
                color={score >= opponentScore ? "#fbbf24" : "#94a3b8"}
              />
            </View>

            <Text className="mt-4 text-3xl font-black text-white">
              {score > opponentScore
                ? "VICTOIRE !"
                : score < opponentScore
                  ? "DÉFAITE..."
                  : "ÉGALITÉ !"}
            </Text>

            <View className="mt-6 w-full flex-row gap-3">
              <View className="flex-1 items-center rounded-2xl border border-indigo-500/40 bg-slate-950 p-4">
                <Text className="text-xs text-slate-400" numberOfLines={1}>
                  {username}
                </Text>
                <Text className="mt-1 text-2xl font-black text-indigo-400">
                  {score}
                </Text>
              </View>

              <View className="flex-1 items-center rounded-2xl border border-rose-500/40 bg-slate-950 p-4">
                <Text className="text-xs text-slate-400" numberOfLines={1}>
                  {opponent?.username ?? "Adversaire"}
                </Text>
                <Text className="mt-1 text-2xl font-black text-rose-400">
                  {opponentScore}
                </Text>
              </View>
            </View>

            {opponentWantsRematch && !wantsRematch && !opponentLeft && (
              <View className="mt-5 rounded-full bg-indigo-500/20 px-4 py-1.5">
                <Text className="text-xs font-bold text-indigo-300">
                  {opponent?.username ?? "Ton adversaire"} demande une revanche !
                </Text>
              </View>
            )}

            <View className="mt-6 w-full gap-3">
              <Pressable
                onPress={requestRematch}
                disabled={opponentLeft || wantsRematch}
                className={`w-full flex-row items-center justify-center gap-2 rounded-2xl py-3.5 ${
                  opponentLeft
                    ? "bg-slate-800 opacity-50"
                    : wantsRematch
                      ? "bg-indigo-500/30 border border-indigo-500/50"
                      : "bg-rose-500 active:opacity-90"
                }`}
              >
                {wantsRematch && !opponentLeft ? (
                  <ActivityIndicator size="small" color="#a5b4fc" />
                ) : (
                  <RotateCcw size={18} color="#ffffff" />
                )}
                <Text className="text-base font-bold text-white">
                  {opponentLeft
                    ? "Adversaire parti"
                    : wantsRematch
                      ? "En attente de l’adversaire..."
                      : opponentWantsRematch
                        ? "Accepter la revanche !"
                        : "Relancer une revanche"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleExit}
                className="w-full flex-row items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 py-3.5 active:opacity-90"
              >
                <Home size={18} color="#e2e8f0" />
                <Text className="text-base font-bold text-slate-200">
                  Retour à l’accueil
                </Text>
              </Pressable>
            </View>
          </BentoCard>
        )}
      </ScrollView>

      {/* Bouton fixe en bas pendant la partie */}
      {phase === "playing" && hasAnsweredCurrent && (
        <View className="w-full max-w-2xl self-center border-t border-slate-800/80 bg-slate-950 px-5 pb-3 pt-3">
          <Pressable
            onPress={nextQuestion}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-rose-500 py-3.5 active:opacity-90"
          >
            <Text className="text-base font-bold text-white">
              {currentIndex + 1 >= totalQuestions
                ? "Terminer le Duel"
                : "Question suivante"}
            </Text>
            <ArrowRight size={18} color="#ffffff" />
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}