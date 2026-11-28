import { FaDisplay } from "react-icons/fa6";
import { Anime, MALAnimeListResponse } from "./types";
import { getDiffDate } from "@/lib/date";
import { REVALIDATE_CONFIG } from "@/config/revalidate";
import { LastAnimeInfo } from "./last-anime-info";

const USERNAME = "crisgonn";
const MAL_API_URL = process.env.MAL_API_URL ?? "https://api.myanimelist.net/v2";
const ANIME_FIELDS = [
  "list_status",
  "synopsis",
  "alternative_titles",
  "mean",
  "num_episodes",
].join(",");

function getLastAnimeListURL(user: string) {
  return `${MAL_API_URL}/users/${user}/animelist?sort=list_updated_at&limit=1&nsfw=true&fields=${ANIME_FIELDS}`;
}

async function getData(): Promise<Anime | null> {
  const clientId = process.env.MAL_CLIENT_ID;

  if (!clientId) {
    return null;
  }

  try {
    const response = await fetch(getLastAnimeListURL(USERNAME), {
      headers: {
        "X-MAL-CLIENT-ID": clientId,
      },
      next: {
        revalidate: REVALIDATE_CONFIG.ANIME,
      },
    });

    if (!response.ok) {
      return null;
    }

    const json: MALAnimeListResponse = await response.json();
    const lastItem = json.data?.[0];

    if (!lastItem) {
      return null;
    }

    const { node, list_status } = lastItem;

    return {
      synopsis: node.synopsis ?? "",
      title: node.title,
      japaneseTitle: node.alternative_titles?.ja ?? "",
      imageUrl: node.main_picture?.large ?? node.main_picture?.medium ?? "",
      date: list_status.updated_at,
      episodes_seen: list_status.num_episodes_watched,
      episodes_total: node.num_episodes ?? 0,
      score: node.mean ? String(node.mean) : "",
      status: list_status.status,
    };
  } catch {
    return null;
  }
}

export async function LastAnimeWatched() {
  const lastAnime = await getData();

  if (!lastAnime) return <div className="h-10  mt-5" />;

  const isCompleted = lastAnime.status === "completed";

  return (
    <div className="flex flex-col gap-4 mt-5 text-white ">
      <p className="flex gap-4 items-center">
        <FaDisplay /> Ultimo anime visto
      </p>
      <div
        className="flex gap-2 items-center rounded-lg overflow-hidden w-full md:w-fit md:min-w-[362px] pr-10 relative 
        bg-neutral-900"
        title={isCompleted ? "Anime finalizado!" : ""}
      >
        <div className="relative">
          <img width={100} height={141.33} src={lastAnime.imageUrl} />
        </div>
        <div className="flex flex-col gap-2">
          <p title="Último anime visto">
            <strong>{lastAnime.title}</strong>
          </p>

          <p>{lastAnime.japaneseTitle}</p>

          <div className="flex gap-2 items-center justify-between">
            <span className="text-md">
              Episódio {lastAnime.episodes_seen} de {lastAnime.episodes_total}
            </span>
          </div>
          <div className="flex gap-2 items-center justify-between">
            <span
              className="text-xs"
              title={new Date(lastAnime.date).toString()}
              suppressHydrationWarning
            >
              {getDiffDate(lastAnime.date)}
            </span>
          </div>
        </div>

        {isCompleted && (
          <div className=" absolute bottom-2 right-2 rounded-md bg-green-800 py-0.5 px-2.5 border border-transparent text-sm text-white transition-all shadow-sm">
            Finalizado
          </div>
        )}

        <div className="absolute top-2 right-2">
          <LastAnimeInfo
            synopsis={lastAnime.synopsis}
            name={lastAnime.title}
            japaneseName={lastAnime.japaneseTitle}
            imageUrl={lastAnime.imageUrl}
            score={lastAnime.score}
          />
        </div>
      </div>
    </div>
  );
}
