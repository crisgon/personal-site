export interface Anime {
  synopsis: string;
  title: string;
  japaneseTitle: string;
  imageUrl: string;
  date: string;
  episodes_seen: number;
  episodes_total: number;
  score: string;
  status: string;
}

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
  };
}

export interface MALAnimeListResponse {
  data: MALAnimeListItem[];
}
