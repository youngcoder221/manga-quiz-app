import { z } from "zod";

export const AnimeMediaSchema = z.object({
  id: z.number(),
  title: z.object({
    romaji: z.string(),
    english: z.string().nullable(),
  }),
  coverImage: z.object({
    large: z.string(),
    extraLarge: z.string().nullable(),
  }),
  seasonYear: z.number().nullable(),
  episodes: z.number().nullable(),
  averageScore: z.number().nullable(),
  genres: z.array(z.string()),
  studios: z.object({
    nodes: z.array(
      z.object({
        name: z.string(),
      })
    ),
  }),
  characters: z.object({
    nodes: z.array(
      z.object({
        name: z.object({
          full: z.string(),
        }),
        image: z
          .object({
            large: z.string().nullable(),
          })
          .nullable(),
      })
    ),
  }),
});

export const AniListPageResponseSchema = z.object({
  data: z.object({
    Page: z.object({
      media: z.array(AnimeMediaSchema),
    }),
  }),
});

export type AnimeMedia = z.infer<typeof AnimeMediaSchema>;