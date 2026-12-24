import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const state = (request.nextUrl.searchParams.get("state") || "MN")
    .trim()
    .toUpperCase()
    .slice(0, 2);

  try {
    const upstream = await fetch(
      `https://plan.gradbuddy.io/v1/colleges?state=${encodeURIComponent(state)}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "PocketTerm/1.0 (CosmoHacks2026)",
        },
        next: { revalidate: 86400 },
      }
    );

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `GradBuddy returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const raw = (await upstream.json()) as Array<{
      unit_id?: string | number;
      name?: string;
      short_name?: string;
      degrees?: string[];
    }>;

    // Filter to bachelor's-granting colleges and return compact sorted list
    const colleges = (Array.isArray(raw) ? raw : [])
      .filter(
        (c) =>
          c.unit_id &&
          c.name &&
          (!c.degrees || c.degrees.includes("bachelors"))
      )
      .map((c) => ({
        unitId: String(c.unit_id),
        name: String(c.name),
        shortName: c.short_name ? String(c.short_name) : String(c.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ state, colleges });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach GradBuddy colleges endpoint." },
      { status: 502 }
    );
  }
}
