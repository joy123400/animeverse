"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Anime = {
  id: number;
  title: {
    english: string | null;
    romaji: string;
  };
  coverImage: {
    extraLarge: string;
    large: string;
  };
  genres: string[];
  seasonYear: number | null;
  averageScore: number | null;
  episodes: number | null;
  siteUrl: string;
};

type AnimeResponse = {
  media: Anime[];
  pageInfo: {
    currentPage: number;
    hasNextPage: boolean;
    lastPage: number;
    total: number;
  };
};

const STORAGE_KEY = "animeverse_saved_anime";

const categories = [
  { id: "popular", label: "🔥 Popular" },
  { id: "trending", label: "📈 Trending" },
  { id: "top", label: "⭐ Top Rated" },
  { id: "latest", label: "🆕 Latest" },
];

function titleOf(anime: Anime) {
  return anime.title.english || anime.title.romaji;
}

export default function Home() {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [saved, setSaved] = useState<Anime[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("popular");
  const [page, setPage] = useState(1);
  const [showSaved, setShowSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasNext, setHasNext] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      if (Array.isArray(stored)) {
        setSaved(
          stored.filter(
            (item) => item && typeof item.id === "number"
          )
        );
      }
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    if (showSaved) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          category,
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        const response = await fetch(
          `/api/anime?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Anime could not be loaded. Try again.");
        }

        const data: AnimeResponse = await response.json();

        setAnime(data.media || []);
        setHasNext(Boolean(data.pageInfo?.hasNextPage));
        setTotal(data.pageInfo?.total || 0);
      } catch (e) {
        if (!controller.signal.aborted) {
          setError(
            e instanceof Error
              ? e.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, page, category, showSaved]);

  const visibleAnime = useMemo(
    () => showSaved ? saved : anime,
    [showSaved, saved, anime]
  );

  function changeCategory(id: string) {
    setCategory(id);
    setPage(1);
    setShowSaved(false);
    setSearch("");
  }

  function toggleSaved(item: Anime) {
    const exists = saved.some((x) => x.id === item.id);

    const updated = exists
      ? saved.filter((x) => x.id !== item.id)
      : [item, ...saved];

    setSaved(updated);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      setError("Could not save your list on this device.");
    }
  }

  function isSaved(id: number) {
    return saved.some((x) => x.id === id);
  }

  return (
    <main>
      <nav className="navbar">
        <Link href="/" className="logo">
          ANIME<span>VERSE</span>
        </Link>

        <div className="nav-links">
          <a href="#explore">Explore</a>

          <button
            onClick={() => {
              setShowSaved(true);
              setSearch("");
              setPage(1);
            }}
          >
            ♥ My List ({saved.length})
          </button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">YOUR ANIME UNIVERSE</p>

          <h1>
            ENTER A NEW <span>WORLD.</span>
          </h1>

          <p>
            Discover anime adventures, explore amazing stories
            and build your own anime collection.
          </p>

          <a className="primary-btn" href="#explore">
            EXPLORE ANIME →
          </a>
        </div>

        <div className="hero-mark">アニメ</div>
      </section>

      <section className="catalog" id="explore">
        <div className="section-heading">
          <div>
            <p className="eyebrow">DISCOVER YOUR NEXT STORY</p>

            <h2>
              {showSaved
                ? "MY LIST"
                : search
                  ? "SEARCH RESULTS"
                  : categories.find((x) => x.id === category)?.label}
            </h2>
          </div>

          {showSaved && (
            <button
              className="text-btn"
              onClick={() => setShowSaved(false)}
            >
              ← Back to Anime
            </button>
          )}
        </div>

        {!showSaved && (
          <>
            <div className="category-tabs">
              {categories.map((item) => (
                <button
                  key={item.id}
                  className={
                    category === item.id
                      ? "category-tab active"
                      : "category-tab"
                  }
                  onClick={() => changeCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="search-wrap">
              <span>⌕</span>

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search anime by name..."
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  ✕
                </button>
              )}
            </div>

            {!search && (
              <p className="catalog-count">
                Browse anime · {total.toLocaleString()} catalogue entries
              </p>
            )}
          </>
        )}

        {loading && (
          <div className="message">
            Loading anime universe...
          </div>
        )}

        {error && (
          <div className="message error">{error}</div>
        )}

        {!loading && !error && visibleAnime.length === 0 && (
          <div className="message">
            {showSaved
              ? "Your list is empty. Add anime using the heart button."
              : "No anime found. Try another name."}
          </div>
        )}

        <div className="anime-grid">
          {visibleAnime.map((item) => (
            <article className="anime-card" key={item.id}>
              <Link
                href={`/anime/${item.id}`}
                className="poster-link"
              >
                <img
                  className="poster"
                  src={
                    item.coverImage.extraLarge ||
                    item.coverImage.large
                  }
                  alt={titleOf(item)}
                  loading="lazy"
                />

                <span className="card-score">
                  ★{" "}
                  {item.averageScore
                    ? (item.averageScore / 10).toFixed(1)
                    : "N/A"}
                </span>
              </Link>

              <button
                className={
                  isSaved(item.id)
                    ? "save-btn saved"
                    : "save-btn"
                }
                onClick={() => toggleSaved(item)}
                aria-label="Save anime"
              >
                {isSaved(item.id) ? "♥" : "♡"}
              </button>

              <div className="card-info">
                <Link
                  href={`/anime/${item.id}`}
                  className="card-title"
                >
                  {titleOf(item)}
                </Link>

                <p>
                  {item.seasonYear || "Unknown year"} ·{" "}
                  {item.episodes || "?"} Episodes
                </p>

                <div className="genres">
                  {item.genres?.slice(0, 2).join(" · ")}
                </div>
              </div>
            </article>
          ))}
        </div>

        {!showSaved && !loading && !error && (
          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1);
                window.scrollTo(0, 400);
              }}
            >
              ← Previous
            </button>

            <span>Page {page}</span>

            <button
              disabled={!hasNext}
              onClick={() => {
                setPage(page + 1);
                window.scrollTo(0, 400);
              }}
            >
              Next →
            </button>
          </div>
        )}
      </section>

      <footer>
        <div className="logo">
          ANIME<span>VERSE</span>
        </div>

        <p>Anime discovery made simple.</p>

        <small>
          Anime information provided by AniList.
          Streaming availability depends on official providers
          and your region.
        </small>
      </footer>
    </main>
  );
}
