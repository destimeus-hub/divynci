import { NextRequest, NextResponse } from "next/server";

const GOOGLE_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbxTqFWxpPpMJaWMA2zXqhQ0ytGiJvkpIomvKMhgSH31vValpnQZCl4TYPvnyUwaO_umDw/exec";

export async function GET() {
  try {
    const res = await fetch(GOOGLE_SHEET_URL, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json({
        prebookings: [],
        surveys: [],
        settings: { auditVisible: true },
      });
    }

    const data = await res.json();
    return NextResponse.json({
      prebookings: Array.isArray(data.prebookings) ? data.prebookings : [],
      surveys: Array.isArray(data.surveys) ? data.surveys : [],
      settings:
        data.settings && typeof data.settings.auditVisible === "boolean"
          ? data.settings
          : { auditVisible: true },
    });
  } catch {
    return NextResponse.json({
      prebookings: [],
      surveys: [],
      settings: { auditVisible: true },
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const res = await fetch(GOOGLE_SHEET_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
    });

    return NextResponse.json({ ok: res.ok });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
