import { REVALIDATE_CONFIG } from "@/config/revalidate";

import { FiExternalLink } from "react-icons/fi";
import { FaMusic } from "react-icons/fa6";
import { Track } from "./types";
import { getDiffDate } from "@/lib/date";
import { getLastSpotifyTrack } from "@/lib/spotify";

const TRACK_NAME_SIZE = 40;

async function getData(): Promise<Track | null> {
  const result = await getLastSpotifyTrack(REVALIDATE_CONFIG.MUSIC);

  if (!result) {
    return null;
  }

  const { track, date, isNowPlaying } = result;

  return {
    name:
      track.name.length > TRACK_NAME_SIZE
        ? `${track.name.slice(0, TRACK_NAME_SIZE)}...`
        : track.name,
    artist: track.artists.map((artist) => artist.name).join(", "),
    image: track.album.images[1]?.url ?? track.album.images[0]?.url ?? "",
    album: track.album.name,
    date,
    isNowPlaying,
    url: track.external_urls?.spotify ?? null,
  };
}

export async function LastMusicPlayed() {
  const lastTrack = await getData();

  if (!lastTrack) return <div className="h-10  mt-5" />;

  return (
    <div className="flex flex-col gap-4 mt-5 text-white">
      <p className="flex gap-4 items-center" suppressHydrationWarning>
        <FaMusic /> Ultima música tocada
      </p>
      <div className="flex gap-2 items-center bg-neutral-900 rounded-lg overflow-hidden  w-full md:w-fit md:min-w-[362px] pr-10 relative">
        <div className="relative">
          {lastTrack.image ? (
            <img
              src={lastTrack.image}
              alt={`${lastTrack.name} - ${lastTrack.album}`}
              width={64}
              height={64}
            />
          ) : (
            <div className="w-16 h-16 bg-neutral-800" />
          )}
        </div>
        <div className="flex flex-col">
          <div title={`${lastTrack.name} • ${lastTrack.album}`}>
            <p className="font-bold w-full max-w-[250px] overflow-hidden whitespace-nowrap text-ellipsis">
              {lastTrack.name} • {lastTrack.album}
            </p>
          </div>

          <div className="flex gap-2 items-end justify-between">
            <p>{lastTrack.artist}</p>
            {lastTrack.isNowPlaying ? (
              <span className="text-[10px]">agora mesmo</span>
            ) : (
              <span
                className="text-[10px]"
                title={new Date(lastTrack.date).toString()}
                suppressHydrationWarning
              >
                {getDiffDate(lastTrack.date)}
              </span>
            )}
          </div>
        </div>
        {lastTrack.url ? (
          <a
            href={lastTrack.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-2 top-2 cursor-pointer text-xl"
          >
            <FiExternalLink />
          </a>
        ) : null}
      </div>
    </div>
  );
}
