import { NextRequest, NextResponse } from "next/server";

const QUERY = `
query ($page: Int, $search: String, $sort: [MediaSort]) {
  Page(page: $page, perPage: 24) {
    pageInfo {
      currentPage
      hasNextPage
      lastPage
      total
    }
    media(
      search: $search
      type: ANIME
      isAdult: false
      sort: $sort
    ) {
      id
      title { english romaji }
      coverImage { extraLarge large }
      description(asHtml: false)
      genres
      seasonYear
      averageScore
      episodes
      status
      siteUrl
    }
  }
}`;

const SORTS: Record<string, string> = {
  popular: "POPULARITY_DESC",
  trending: "TRENDING_DESC",
  top: "SCORE_DESC",
  latest: "START_DATE_DESC",
};

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const search = params.get("search")?.trim() || null;
    const rawPage = Number(params.get("page") || "1");
    const page =
      Number.isInteger(rawPage) && rawPage > 0
        ? Math.min(rawPage, 500)
        : 1;

    const category = params.get("category") || "popular";
    const sort = SORTS[category] || SORTS.popular;

    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { page, search, sort: [sort] },
      }),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Anime service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const json = await response.json();

    if (json.errors) {
      return NextResponse.json(
        { error: "Anime catalogue could not be loaded." },
        { status: 502 }
      );
    }

    return NextResponse.json(json.data.Page);
  } catch {
    return NextResponse.json(
      { error: "Could not connect to anime service." },
      { status: 503 }
    );
  }
}
