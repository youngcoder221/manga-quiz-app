import { useQuery } from "@tanstack/react-query";
import { fetchLeaderboard } from "../services/leaderboard.service";

export function useLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => fetchLeaderboard(50),
    staleTime: 1000 * 15, // 15 secondes
  });
}