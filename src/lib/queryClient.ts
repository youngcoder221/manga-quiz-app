import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Garde les données en cache 10 minutes pour respecter le rate-limit d'AniList (30 req/min)
      staleTime: 1000 * 60 * 10,
      retry: 1,
    },
  },
});