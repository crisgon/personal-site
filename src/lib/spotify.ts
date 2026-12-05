const SPOTIFY_TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const SPOTIFY_CURRENTLY_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing";
const SPOTIFY_RECENTLY_PLAYED_ENDPOINT =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

export interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
  refresh_token?: string;
}

export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

export interface SpotifyArtist {
  name: string;
}

export interface SpotifyAlbum {
  name: string;
  images: SpotifyImage[];
}

export interface SpotifyTrack {
  name: string;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
  external_urls: {
    spotify?: string;
  };
}

export interface SpotifyCurrentlyPlayingResponse {
  is_playing: boolean;
  currently_playing_type: "track" | "episode" | "ad" | "unknown";
  timestamp?: number;
  item: SpotifyTrack | null;
}

export interface SpotifyPlayHistoryItem {
  track: SpotifyTrack;
  played_at: string;
}

export interface SpotifyRecentlyPlayedResponse {
  items: SpotifyPlayHistoryItem[];
}

export interface SpotifyLastTrackResult {
  track: SpotifyTrack;
  date: string;
  isNowPlaying: boolean;
}

/**
 * Exchanges the configured Spotify refresh token for a fresh access token.
 */
async function getAccessToken(revalidate: number): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const response = await fetch(SPOTIFY_TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }).toString(),
    next: {
      revalidate,
    },
  });

  if (!response.ok) {
    return null;
  }

  const data: SpotifyTokenResponse = await response.json();
  return data.access_token || null;
}

/**
 * Fetches the user's currently playing playback state from Spotify.
 */
async function getCurrentlyPlaying(
  accessToken: string,
  revalidate: number
): Promise<SpotifyCurrentlyPlayingResponse | null> {
  const response = await fetch(SPOTIFY_CURRENTLY_PLAYING_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    next: {
      revalidate,
    },
  });

  if (response.status === 204 || !response.ok) {
    return null;
  }

  return response.json();
}

/**
 * Fetches the most recently played track from Spotify playback history.
 */
async function getRecentlyPlayed(
  accessToken: string,
  revalidate: number
): Promise<SpotifyPlayHistoryItem | null> {
  const response = await fetch(SPOTIFY_RECENTLY_PLAYED_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    next: {
      revalidate,
    },
  });

  if (!response.ok) {
    return null;
  }

  const data: SpotifyRecentlyPlayedResponse = await response.json();
  return data.items?.[0] ?? null;
}

/**
 * Returns the currently playing track or falls back to the most recently played track.
 */
export async function getLastSpotifyTrack(
  revalidate: number
): Promise<SpotifyLastTrackResult | null> {
  try {
    const accessToken = await getAccessToken(revalidate);

    if (!accessToken) {
      return null;
    }

    const currentlyPlaying = await getCurrentlyPlaying(accessToken, revalidate);

    if (
      currentlyPlaying?.is_playing &&
      currentlyPlaying.currently_playing_type === "track" &&
      currentlyPlaying.item
    ) {
      return {
        track: currentlyPlaying.item,
        date: new Date().toISOString(),
        isNowPlaying: true,
      };
    }

    const recentlyPlayed = await getRecentlyPlayed(accessToken, revalidate);

    if (recentlyPlayed?.track) {
      return {
        track: recentlyPlayed.track,
        date: recentlyPlayed.played_at,
        isNowPlaying: false,
      };
    }

    if (
      currentlyPlaying?.currently_playing_type === "track" &&
      currentlyPlaying.item
    ) {
      return {
        track: currentlyPlaying.item,
        date: currentlyPlaying.timestamp
          ? new Date(currentlyPlaying.timestamp).toISOString()
          : new Date().toISOString(),
        isNowPlaying: false,
      };
    }

    return null;
  } catch {
    return null;
  }
}
