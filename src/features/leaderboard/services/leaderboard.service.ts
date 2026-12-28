import { supabase } from "@/lib/supabase";

export type LeaderboardEntry = {
  id: string;
  username: string;
  xp: number;
  best_score: number;
  games_played: number;
  best_streak: number;
  daily_streak: number;
};

export async function fetchLeaderboard(
  limit = 50
): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, username, xp, best_score, games_played, best_streak, daily_streak"
    )
    .order("xp", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}