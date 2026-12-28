import { supabase } from "@/lib/supabase";

export type CloudProfile = {
  id: string;
  username: string;
  xp: number;
  games_played: number;
  total_questions_answered: number;
  total_correct_answers: number;
  best_score: number;
  best_streak: number;
  daily_streak: number;
  last_played_date: string | null;
};

export type SyncablePlayerData = Omit<CloudProfile, "id">;

export async function fetchCloudProfile(
  userId: string
): Promise<CloudProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.warn("Erreur lecture profil cloud :", error.message);
    return null;
  }
  return data;
}

export async function pushCloudProfile(
  userId: string,
  payload: SyncablePlayerData
): Promise<void> {
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    ...payload,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.warn("Erreur sauvegarde profil cloud :", error.message);
  }
}

export async function syncIfAuthenticated(payload: SyncablePlayerData) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session?.user) {
    await pushCloudProfile(session.user.id, payload);
  }
}