import { BentoCard } from "@/components/ui/BentoCard";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";
import { Cloud, CloudCheck, LogOut, RefreshCw } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

export function CloudAuthCard() {
  const syncWithCloud = usePlayerStore((s) => s.syncWithCloud);

  const [session, setSession] = useState<Session | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "ok"; text: string } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: current } }) => {
      setSession(current);
      if (current?.user) {
        void syncWithCloud(current.user.id);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        void syncWithCloud(nextSession.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [syncWithCloud]);

  const handleAuth = async () => {
    setMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      setMessage({
        type: "error",
        text: "Entre un email valide et un mot de passe d’au moins 6 caractères.",
      });
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) {
          setMessage({
            type: "ok",
            text: "Compte créé ! Vérifie ton email si la confirmation est activée.",
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
      }
      setPassword("");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erreur d’authentification.";
      setMessage({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    if (!session?.user) return;
    setSyncing(true);
    await syncWithCloud(session.user.id);
    setSyncing(false);
    setMessage({ type: "ok", text: "Profil synchronisé avec le Cloud !" });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setMessage(null);
  };

  if (session?.user) {
    return (
      <BentoCard className="mt-4 border-emerald-500/30 bg-emerald-950/20">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-1.5">
              <CloudCheck size={16} color="#34d399" />
              <Text className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Compte Cloud connecté
              </Text>
            </View>
            <Text className="mt-1 text-sm font-semibold text-white" numberOfLines={1}>
              {session.user.email}
            </Text>
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={handleManualSync}
              disabled={syncing}
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5"
            >
              {syncing ? (
                <ActivityIndicator size="small" color="#34d399" />
              ) : (
                <RefreshCw size={16} color="#34d399" />
              )}
            </Pressable>
            <Pressable
              onPress={handleSignOut}
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5"
            >
              <LogOut size={16} color="#fb7185" />
            </Pressable>
          </View>
        </View>

        {message && (
          <Text className="mt-2 text-xs font-medium text-emerald-300">
            {message.text}
          </Text>
        )}
      </BentoCard>
    );
  }

  return (
    <BentoCard className="mt-4 border-slate-800">
      <View className="flex-row items-center gap-2">
        <Cloud size={18} color="#818cf8" />
        <Text className="text-sm font-extrabold text-white">
          {isSignUp ? "Créer un compte Cloud" : "Synchroniser mes stats"}
        </Text>
      </View>
      <Text className="mt-1 text-xs text-slate-400">
        Connecte-toi pour retrouver ton XP entre Web et Mobile et apparaître au classement.
      </Text>

      <View className="mt-3 gap-2.5">
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#64748b"
          keyboardType="email-address"
          autoCapitalize="none"
          className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Mot de passe (6+ caractères)"
          placeholderTextColor="#64748b"
          secureTextEntry
          className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
      </View>

      {message && (
        <Text
          className={`mt-2 text-xs font-medium ${
            message.type === "error" ? "text-rose-400" : "text-emerald-400"
          }`}
        >
          {message.text}
        </Text>
      )}

      <View className="mt-3 flex-row items-center justify-between gap-3">
        <Pressable
          onPress={() => {
            setIsSignUp((prev) => !prev);
            setMessage(null);
          }}
        >
          <Text className="text-xs font-semibold text-indigo-400">
            {isSignUp ? "Déjà un compte ? Connexion" : "Pas de compte ? S’inscrire"}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleAuth}
          disabled={loading}
          className="rounded-xl bg-indigo-500 px-4 py-2.5 active:opacity-90"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text className="text-xs font-bold text-white">
              {isSignUp ? "Créer le compte" : "Se connecter"}
            </Text>
          )}
        </Pressable>
      </View>
    </BentoCard>
  );
}