import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const apiKey = process.env.ORITA_API_KEY;
  const baseUrl = process.env.ORITA_BASE_URL ?? "https://orita.online";

  if (!apiKey) {
    return NextResponse.json({ error: "ORITA_API_KEY is not set" }, { status: 500 });
  }

  const { resolutionId, optionId, customer } = await req.json();

  const res = await fetch(`${baseUrl}/api/v1/resolutions/${resolutionId}/confirm`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `confirm_${resolutionId}_${Date.now()}`,
    },
    body: JSON.stringify({ optionId, customer }),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json({ error: data.error ?? "Confirmation failed" }, { status: res.status });
  }

  return NextResponse.json(data);
}
