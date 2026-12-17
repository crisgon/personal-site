"use client";

import { useMemo, useState } from "react";
import { BackToTop } from "@/components/back-to-top/back-to-top";
import { groupAnimesByYear, WatchedAnime } from "@/lib/mal";
import { AnimeDetailDialog } from "./anime-detail-dialog";

interface AnimeGalleryProps {
  animes: WatchedAnime[];
}

export function AnimeGallery({ animes }: AnimeGalleryProps) {
  const { years, byYear } = useMemo(() => groupAnimesByYear(animes), [animes]);
  const [selectedYear, setSelectedYear] = useState<"all" | number>("all");
  const [selectedAnime, setSelectedAnime] = useState<WatchedAnime | null>(null);

  const visibleAnimes =
    selectedYear === "all" ? animes : (byYear[selectedYear] ?? []);

  const sectionHeading =
    selectedYear === "all"
      ? "Todos os animes"
      : `Assistidos em ${selectedYear}`;

  const countLabel = `${visibleAnimes.length} ${
    visibleAnimes.length === 1 ? "anime" : "animes"
  }`;

  return (
    <>
      <section className="mt-[28px] flex flex-col gap-[10px]">
        <p className="text-[14px] font-medium leading-[20px] text-[#d9d9d9]">
          Ano em que assisti
        </p>

        <div
          role="group"
          aria-label="Ano em que assisti"
          className="grid grid-cols-4 sm:flex sm:flex-wrap gap-[8px]"
        >
          <button
            type="button"
            aria-pressed={selectedYear === "all"}
            onClick={() => setSelectedYear("all")}
            className={`h-[40px] sm:min-w-[80px] sm:px-4 rounded-[8px] border border-solid text-[14px] leading-[18px] transition-colors flex items-center justify-center cursor-pointer ${
              selectedYear === "all"
                ? "bg-[#321b23] border-[#ae655e] text-[#ffb0a3] font-medium"
                : "bg-[#121212] border-[#333333] text-[#d9d9d9] font-normal hover:border-[#555555] hover:text-white"
            }`}
          >
            Todos
          </button>

          {years.map(year => {
            const isSelected = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedYear(year)}
                className={`h-[40px] sm:min-w-[80px] sm:px-4 rounded-[8px] border border-solid text-[14px] leading-[18px] transition-colors flex items-center justify-center cursor-pointer ${
                  isSelected
                    ? "bg-[#321b23] border-[#ae655e] text-[#ffb0a3] font-medium"
                    : "bg-[#121212] border-[#333333] text-[#d9d9d9] font-normal hover:border-[#555555] hover:text-white"
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-[28px] flex flex-col gap-[12px]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[20px] leading-[25px] font-normal text-white">
            {sectionHeading}
          </h2>
          <span className="text-[13px] leading-[18px] text-[#8f9ba8] shrink-0">
            {countLabel}
          </span>
        </div>

        {visibleAnimes.length === 0 ? (
          <div className="rounded-[8px] border border-[#333333] bg-[#121212] p-6 text-sm text-[#8f9ba8]">
            Nenhum anime encontrado no momento.
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-[8px] sm:gap-[12px]">
            {visibleAnimes.map(anime => (
              <button
                key={anime.id}
                type="button"
                onClick={() => setSelectedAnime(anime)}
                title={anime.title}
                aria-label={anime.title}
                className="group relative aspect-square w-full overflow-hidden rounded-[6px] bg-[#121212] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ae655e]"
              >
                {anime.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={anime.imageUrl}
                    alt={anime.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-[#8f9ba8]">
                    {anime.title}
                  </span>
                )}
                <span className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="line-clamp-2 text-left text-[11px] leading-tight font-medium text-white">
                    {anime.title}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <AnimeDetailDialog
        anime={selectedAnime}
        onClose={() => setSelectedAnime(null)}
      />

      <BackToTop />
    </>
  );
}
