import { REVALIDATE_CONFIG } from "@/config/revalidate";

const MAL_USERNAME = "crisgonn";
const MAL_API_URL = process.env.MAL_API_URL ?? "https://api.myanimelist.net/v2";
const ANIME_FIELDS = [
  "list_status",
  "synopsis",
  "alternative_titles",
  "mean",
  "num_episodes",
].join(",");
const MAX_PAGES = 10;

export interface MALAnimeListItem {
  node: {
    id: number;
    title: string;
    main_picture?: {
      medium?: string;
      large?: string;
    };
    alternative_titles?: {
      synonyms?: string[];
      en?: string;
      ja?: string;
    };
    synopsis?: string;
    mean?: number;
    num_episodes?: number;
  };
  list_status: {
    status: "watching" | "completed" | "on_hold" | "dropped" | "plan_to_watch";
    score: number;
    num_episodes_watched: number;
    is_rewatching: boolean;
    updated_at: string;
    start_date?: string;
    finish_date?: string;
  };
}

export interface MALAnimeListResponse {
  data: MALAnimeListItem[];
  paging?: {
    next?: string;
    previous?: string;
  };
}

export interface WatchedAnime {
  id: number;
  title: string;
  japaneseTitle: string;
  imageUrl: string;
  synopsis: string;
  meanScore: string;
  userScore: number;
  episodesTotal: number;
  episodesWatched: number;
  finishDate: string | null;
  finishedYear: number | null;
  updatedAt: string;
  malUrl: string;
}

/**
 * Extracts a 4-digit year from a MAL date string (YYYY, YYYY-MM, or YYYY-MM-DD).
 */
export function extractYearFromDate(date?: string | null): number | null {
  if (!date) return null;

  const match = /^(\d{4})/.exec(date.trim());
  if (!match) return null;

  const year = Number.parseInt(match[1], 10);
  if (Number.isNaN(year) || year < 1900 || year > 2100) {
    return null;
  }

  return year;
}

/**
 * Formats a MAL finish_date string (YYYY-MM-DD, YYYY-MM, or YYYY) in pt-BR without UTC day shift.
 */
export function formatFinishDatePtBr(date?: string | null): string | null {
  if (!date) return null;

  const trimmed = date.trim();
  const fullMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (fullMatch) {
    const year = Number.parseInt(fullMatch[1], 10);
    const month = Number.parseInt(fullMatch[2], 10);
    const day = Number.parseInt(fullMatch[3], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(year, month - 1, day));
    }
  }

  const monthMatch = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (monthMatch) {
    const year = Number.parseInt(monthMatch[1], 10);
    const month = Number.parseInt(monthMatch[2], 10);
    if (month >= 1 && month <= 12) {
      return new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
      }).format(new Date(year, month - 1, 1));
    }
  }

  const year = extractYearFromDate(trimmed);
  return year !== null ? String(year) : null;
}

function getCompletedAnimeListURL(user: string): string {
  return `${MAL_API_URL}/users/${user}/animelist?status=completed&sort=list_updated_at&limit=1000&nsfw=true&fields=${ANIME_FIELDS}`;
}

function mapMALItemToWatchedAnime(item: MALAnimeListItem): WatchedAnime {
  const { node, list_status } = item;
  const finishDate = list_status.finish_date ?? null;

  return {
    id: node.id,
    title: node.title,
    japaneseTitle: node.alternative_titles?.ja ?? "",
    imageUrl: node.main_picture?.large ?? node.main_picture?.medium ?? "",
    synopsis: node.synopsis ?? "",
    meanScore: node.mean ? String(node.mean) : "",
    userScore: list_status.score ?? 0,
    episodesTotal: node.num_episodes ?? 0,
    episodesWatched: list_status.num_episodes_watched ?? 0,
    finishDate,
    finishedYear: extractYearFromDate(finishDate),
    updatedAt: list_status.updated_at,
    malUrl: `https://myanimelist.net/anime/${node.id}`,
  };
}

function sortWatchedAnimes(animes: WatchedAnime[]): WatchedAnime[] {
  return [...animes].sort((a, b) => {
    if (a.finishDate && b.finishDate) {
      const byFinishDate = b.finishDate.localeCompare(a.finishDate);
      if (byFinishDate !== 0) return byFinishDate;
    } else if (a.finishDate && !b.finishDate) {
      return -1;
    } else if (!a.finishDate && b.finishDate) {
      return 1;
    }

    const byUpdatedAt = b.updatedAt.localeCompare(a.updatedAt);
    if (byUpdatedAt !== 0) return byUpdatedAt;

    return a.title.localeCompare(b.title);
  });
}

/**
 * Fetches all completed animes for the configured MyAnimeList user.
 */
export async function getCompletedAnimes(
  revalidate: number = REVALIDATE_CONFIG.ANIME,
): Promise<WatchedAnime[]> {
  const clientId = process.env.MAL_CLIENT_ID;
  if (!clientId) {
    return [];
  }

  try {
    const itemsById = new Map<number, WatchedAnime>();
    let nextUrl: string | null = getCompletedAnimeListURL(MAL_USERNAME);
    let page = 0;

    while (nextUrl && page < MAX_PAGES) {
      const response = await fetch(nextUrl, {
        headers: {
          "X-MAL-CLIENT-ID": clientId,
        },
        next: {
          revalidate,
        },
      });

      if (!response.ok) {
        break;
      }

      const json: MALAnimeListResponse = await response.json();
      const items = json.data ?? [];

      for (const item of items) {
        if (item.list_status?.status !== "completed") {
          continue;
        }
        if (!itemsById.has(item.node.id)) {
          itemsById.set(item.node.id, mapMALItemToWatchedAnime(item));
        }
      }

      nextUrl = json.paging?.next ?? null;
      page += 1;
    }

    return sortWatchedAnimes(Array.from(itemsById.values()));
  } catch {
    return [];
  }
}

/**
 * Groups completed animes by their completion year (from finish_date), returning years descending.
 */
export function groupAnimesByYear(animes: WatchedAnime[]): {
  years: number[];
  byYear: Record<number, WatchedAnime[]>;
} {
  const byYear: Record<number, WatchedAnime[]> = {};

  for (const anime of animes) {
    if (anime.finishedYear === null) {
      continue;
    }
    if (!byYear[anime.finishedYear]) {
      byYear[anime.finishedYear] = [];
    }
    byYear[anime.finishedYear].push(anime);
  }

  const years = Object.keys(byYear)
    .map(year => Number.parseInt(year, 10))
    .sort((a, b) => b - a);

  return { years, byYear };
}
