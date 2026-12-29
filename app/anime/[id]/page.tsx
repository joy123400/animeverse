"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type AnimeDetails = {
  id: number;
  title: { english: string | null; romaji: string; native: string | null };
  coverImage: { extraLarge: string; large: string };
  bannerImage: string | null;
  description: string | null;
  genres: string[];
  seasonYear: number | null;
  averageScore: number | null;
  episodes: number | null;
  status: string;
  format: string;
  duration: number | null;
  siteUrl: string;
  studios: { nodes: { name: string }[] };
  externalLinks: { site: string; url: string; type: string | null }[];
};

function AnimeDetailsContent() {
  const params = useParams();
  const id = params.id as string;

  const [anime, setAnime] = useState<AnimeDetails | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/anime/${id}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error("Anime details could not be loaded.");
        return r.json();
      })
      .then(setAnime)
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(e.message || "Something went wrong.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  if (loading) return <main className="message">Loading anime details...</main>;

  if (error || !anime) {
    return (
      <main className="message error">
        {error || "Anime not found."}
        <p><Link href="/">← Home</Link></p>
      </main>
    );
  }

  const title = anime.title.english || anime.title.romaji;
  const streamingLinks =
    anime.externalLinks?.filter((x) => x.type === "STREAMING") || [];

  return (
    <main className="details-page">
      <nav className="navbar">
        <Link href="/" className="logo">ANIME<span>VERSE</span></Link>
        <Link href="/" className="back-link">← Back to Explore</Link>
      </nav>

      <section
        className="details-hero"
        style={
          anime.bannerImage
            ? {
                backgroundImage: `linear-gradient(90deg,#080a10 15%,rgba(8,10,16,.78)),url(${anime.bannerImage})`,
              }
            : {}
        }
      >
        <div className="details-main">
          <img
            className="details-poster"
            src={anime.coverImage.extraLarge || anime.coverImage.large}
            alt={title}
          />

          <div className="details-info">
            <p className="eyebrow">ANIME DETAILS</p>
            <h1>{title}</h1>
            {anime.title.native && (
              <p className="native-title">{anime.title.native}</p>
            )}

            <div className="details-stats">
              <span>★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "N/A"}</span>
              <span>{anime.seasonYear || "Year unknown"}</span>
              <span>{anime.format || "Anime"}</span>
              <span>{anime.status?.replaceAll("_", " ")}</span>
            </div>

            <div className="genres detail-genres">
              {anime.genres?.map((g) => <span key={g}>{g}</span>)}
            </div>

            <p className="description">
              {anime.description?.replace(/<[^>]*>/g, "") || "No synopsis available."}
            </p>
          </div>
        </div>
      </section>

      <section className="episode-section">
        <p className="eyebrow">EPISODE INFORMATION</p>
        <h2>EPISODES</h2>
        <p className="episode-total">
          {anime.episodes
            ? `${anime.episodes} episodes listed`
            : "Episode count not available"}
        </p>

        <p className="notice">
          ANIMEVERSE shows anime information and official viewing sources.
          Actual episode videos and free availability depend on the provider
          and your region.
        </p>

        <h2 className="source-heading">OFFICIAL STREAMING SOURCES</h2>

        {streamingLinks.length > 0 ? (
          <div className="source-list">
            {streamingLinks.map((link) => (
              <a
                key={`${link.site}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch on {link.site} ↗
              </a>
            ))}
          </div>
        ) : (
          <p className="notice">
            No streaming provider link is listed for this anime.
            Check its official availability in your region.
          </p>
        )}

        <a
          className="primary-btn"
          href={anime.siteUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          MORE ANIME INFORMATION ↗
        </a>

        <p className="studio">
          Studio: {anime.studios?.nodes?.map((s) => s.name).join(", ") || "Not listed"}
        </p>
      </section>

      <footer>
        <div className="logo">ANIME<span>VERSE</span></div>
        <p>Discover your next story.</p>
      </footer>
    </main>
  );
}

export default function AnimeDetailsPage() {
  return (
    <Suspense fallback={<main className="message">Loading anime...</main>}>
      <AnimeDetailsContent />
    </Suspense>
  );
}
