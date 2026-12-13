"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaStar } from "react-icons/fa";
import { IoCloseOutline } from "react-icons/io5";
import { formatFinishDatePtBr, WatchedAnime } from "@/lib/mal";

interface AnimeDetailDialogProps {
  anime: WatchedAnime | null;
  onClose: () => void;
}

export function AnimeDetailDialog({ anime, onClose }: AnimeDetailDialogProps) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (anime) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [anime, mounted]);

  if (!mounted) {
    return null;
  }

  const formattedFinishDate = anime
    ? formatFinishDatePtBr(anime.finishDate)
    : null;

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={event => {
        if (event.target === dialogRef.current) {
          dialogRef.current?.close();
        }
      }}
      className="bg-neutral-900 border border-[#333333] rounded-lg z-50 shadow-2xl p-6 max-w-[440px] w-[calc(100%-2rem)] max-h-[85vh] overflow-y-auto text-white backdrop:bg-black/70"
    >
      {anime && (
        <div className="relative flex flex-col gap-3">
          <button
            type="button"
            className="absolute top-0 right-0 cursor-pointer text-2xl text-[#d9d9d9] hover:text-white transition-colors"
            onClick={() => dialogRef.current?.close()}
            aria-label="Fechar detalhes do anime"
          >
            <IoCloseOutline />
          </button>

          {anime.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={anime.imageUrl}
              alt={anime.title}
              className="rounded-[6px] max-h-[240px] w-fit object-cover"
            />
          )}

          <div>
            <h3 className="text-lg font-semibold leading-snug pr-8">
              {anime.title}
            </h3>
            {anime.japaneseTitle && (
              <p className="text-sm italic text-[#8f9ba8] mt-0.5">
                {anime.japaneseTitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#d9d9d9]">
            {formattedFinishDate && (
              <span>Finalizado em {formattedFinishDate}</span>
            )}
            {anime.userScore > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <FaStar className="text-yellow-400" />
                <span>Sua nota: {anime.userScore}</span>
              </span>
            )}
            {anime.meanScore && (
              <span className="inline-flex items-center gap-1.5 text-[#8f9ba8]">
                <FaStar className="text-yellow-400/80" />
                <span>MAL: {anime.meanScore}</span>
              </span>
            )}
            {anime.episodesTotal > 0 && (
              <span className="text-[#8f9ba8]">
                {anime.episodesTotal}{" "}
                {anime.episodesTotal === 1 ? "episódio" : "episódios"}
              </span>
            )}
          </div>

          {anime.synopsis && (
            <p className="text-sm leading-relaxed text-[#d9d9d9]">
              {anime.synopsis}
            </p>
          )}

          <div className="pt-1">
            <a
              href={anime.malUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm font-medium text-[#ffb0a3] hover:underline"
            >
              Ver no MyAnimeList
            </a>
          </div>
        </div>
      )}
    </dialog>,
    document.body,
  );
}
