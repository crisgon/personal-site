import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import { AnimeGallery } from "@/components/animes/anime-gallery";
import { REVALIDATE_CONFIG } from "@/config/revalidate";
import { getCompletedAnimes } from "@/lib/mal";

const roboto = Roboto({ weight: ["400", "500"], subsets: ["latin"] });

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const description =
    "Um diário dos animes que já vi, organizado pelo ano em que assisti.";
  const title = "Cristiano Gonçalves | Animes";
  const url = "https://www.cristiano.dev/animes";
  const thumb = "/thumb.png";

  return {
    title,
    description,
    openGraph: {
      url,
      images: [thumb],
      title,
      description,
    },
    category: "technology",
    twitter: {
      site: url,
      images: [thumb],
      title,
      description,
      card: "summary_large_image",
      creator: "Cristiano Gonçalves",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "black",
};

export default async function AnimesPage() {
  const animes = await getCompletedAnimes(REVALIDATE_CONFIG.ANIME);

  return (
    <main className={`${roboto.className} flex flex-1 flex-col mb-10`}>
      <header className="pt-6">
        <h1 className="text-[38px] leading-[42px] sm:text-5xl sm:leading-[52px] font-normal">
          <span
            className="block w-fit bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(270deg, rgb(177, 42, 91) 0%, rgb(207, 85, 108) 25.381%, rgb(255, 140, 127) 63.267%, rgb(255, 129, 119) 100%)",
            }}
          >
            Animes
          </span>
          <span className="block text-[#d9d9d9]">assistidos</span>
        </h1>
        <p className="mt-[13px] max-w-xl text-[16px] leading-[23px] text-[#8f9ba8]">
          Um diário dos animes que já vi, organizado pelo ano em que assisti.
        </p>
      </header>

      <AnimeGallery animes={animes} />
    </main>
  );
}
