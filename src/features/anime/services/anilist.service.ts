import {
  AniListPageResponseSchema,
  type AnimeMedia,
} from "../types/anime.schema";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const POPULAR_ANIMES_QUERY = `
  query GetPopularAnimes($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
        id
        title {
          romaji
          english
        }
        coverImage {
          large
          extraLarge
        }
        seasonYear
        episodes
        averageScore
        genres
        studios(isMain: true) {
          nodes {
            name
          }
        }
        characters(sort: ROLE, page: 1, perPage: 2) {
          nodes {
            name {
              full
            }
            image {
              large
            }
          }
        }
      }
    }
  }
`;

export async function fetchPopularAnimes(
  page = 1,
  perPage = 40
): Promise<AnimeMedia[]> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: POPULAR_ANIMES_QUERY,
      variables: { page, perPage },
    }),
  });

  if (!response.ok) {
    throw new Error(`Erreur API AniList (${response.status})`);
  }

  const json = await response.json();
  const parsed = AniListPageResponseSchema.parse(json);
  return parsed.data.Page.media;
}

export function getAnimeDisplayTitle(anime: AnimeMedia): string {
  return anime.title.english ?? anime.title.romaji;
}