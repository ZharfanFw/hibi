import { NextRequest, NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 400;

export async function GET(request: NextRequest) {
  const rawText = request.nextUrl.searchParams.get("text") ?? "";
  const text = rawText.trim();

  if (!text) {
    return NextResponse.json(
      { error: "Missing text parameter" },
      { status: 400 },
    );
  }

  if (text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: `Text exceeds maximum length of ${MAX_TEXT_LENGTH} characters` },
      { status: 400 },
    );
  }

  const upstreamUrl = new URL("https://translate.googleapis.com/translate_tts");
  upstreamUrl.searchParams.set("ie", "UTF-8");
  upstreamUrl.searchParams.set("tl", "ja");
  upstreamUrl.searchParams.set("client", "gtx");
  upstreamUrl.searchParams.set("q", text);

  try {
    const upstream = await fetch(upstreamUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
      },
      cache: "force-cache",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `TTS upstream returned ${upstream.status}` },
        { status: 502 },
      );
    }

    const audioBuffer = await upstream.arrayBuffer();
    if (audioBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "TTS upstream returned empty audio" },
        { status: 502 },
      );
    }

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch Japanese TTS audio" },
      { status: 502 },
    );
  }
}
