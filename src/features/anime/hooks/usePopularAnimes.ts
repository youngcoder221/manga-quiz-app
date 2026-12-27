import { useQuery } from "@tanstack/react-query";
import { fetchPopularAnimes } from "../services/anilist.service";

export function usePopularAnimes(page = 1, perPage = 40) {
  return useQuery({
    queryKey: ["popular-animes", page, perPage],
    queryFn: () => fetchPopularAnimes(page, perPage),
  });
}