import { NextRequest, NextResponse } from "next/server";
import { progressSnapshotSchema } from "@/lib/storage";
import { createSupabasePostgrestAdapter } from "@/lib/supabase/sync-engine";
import {
  applySessionCookies,
  resolveServerSession,
} from "@/lib/supabase/server-session";

export async function GET() {
  const session = await resolveServerSession();
  if (!session.configured || !session.config) {
    return NextResponse.json(
      { ok: false, code: "unconfigured", snapshot: null },
      { status: 503 },
    );
  }
  if (!session.user || !session.accessToken) {
    return NextResponse.json(
      { ok: false, code: "unauthorized", snapshot: null },
      { status: 401 },
    );
  }

  const adapter = createSupabasePostgrestAdapter(
    session.config,
    session.user.id,
    session.accessToken,
  );
  const result = await adapter.pullSnapshot();
  if (!result.ok) {
    const status =
      result.code === "unauthorized" ? 401 : result.code === "offline" ? 503 : 502;
    return NextResponse.json(
      { ok: false, code: result.code, message: result.message },
      { status },
    );
  }

  const response = NextResponse.json({ ok: true, snapshot: result.snapshot });
  if (session.refreshedTokens) {
    applySessionCookies(response, session.refreshedTokens);
  }
  return response;
}

export async function PUT(request: NextRequest) {
  const session = await resolveServerSession();
  if (!session.configured || !session.config) {
    return NextResponse.json(
      { ok: false, code: "unconfigured", message: "Supabase is not configured." },
      { status: 503 },
    );
  }
  if (!session.user || !session.accessToken) {
    return NextResponse.json(
      { ok: false, code: "unauthorized", message: "Not authenticated." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "invalid_body", message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const rawSnapshot =
    body && typeof body === "object" && "snapshot" in body
      ? (body as { snapshot: unknown }).snapshot
      : null;

  const parsed = progressSnapshotSchema.safeParse(rawSnapshot);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "invalid_schema",
        message: "Progress snapshot failed schema validation.",
      },
      { status: 400 },
    );
  }

  const adapter = createSupabasePostgrestAdapter(
    session.config,
    session.user.id,
    session.accessToken,
  );
  const result = await adapter.pushSnapshot(parsed.data);
  if (!result.ok) {
    const status =
      result.code === "unauthorized" ? 401 : result.code === "offline" ? 503 : 502;
    return NextResponse.json(
      { ok: false, code: result.code, message: result.message },
      { status },
    );
  }

  const response = NextResponse.json({ ok: true, syncedAt: result.syncedAt });
  if (session.refreshedTokens) {
    applySessionCookies(response, session.refreshedTokens);
  }
  return response;
}
