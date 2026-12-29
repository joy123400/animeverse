import { NextRequest, NextResponse } from "next/server";

const QUERY = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    title { english romaji native }
    coverImage { extraLarge large }
    bannerImage
    description(asHtml: false)
    genres
    seasonYear
    averageScore
    episodes
    status
    format
    duration
    siteUrl
    studios(isMain: true) { nodes { name } }
    externalLinks { site url type }
  }
}`;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ error: "Invalid anime ID." }, { status: 400 });
    }

    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { id: Number(id) } }),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Anime details unavailable." }, { status: 502 });
    }

    const json = await response.json();
    if (json.errors || !json.data?.Media) {
      return NextResponse.json({ error: "Anime not found." }, { status: 404 });
    }

    return NextResponse.json(json.data.Media);
  } catch {
    return NextResponse.json({ error: "Could not connect to anime service." }, { status: 503 });
  }
}
