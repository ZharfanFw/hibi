import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getSiteUrl,
  getSupabaseConfig,
  sanitizeRedirectPath,
} from "@/lib/supabase/config";
import {
  SUPABASE_COOKIES,
  getAuthCookieOptions,
} from "@/lib/supabase/auth-cookies";

const otpRequestSchema = z.object({
  email: z.string().trim().email(),
  next: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { ok: false, code: "unconfigured", message: "Supabase is not configured." },
      { status: 503 },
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

  const parsed = otpRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "invalid_email", message: "Valid email is required." },
      { status: 400 },
    );
  }

  const nextPath = sanitizeRedirectPath(parsed.data.next, "/id/learn");
  const siteUrl = getSiteUrl(request.nextUrl.origin);
  const callbackUrl = `${siteUrl}/api/auth/callback`;

  try {
    const res = await fetch(`${config.url}/auth/v1/otp`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: parsed.data.email,
        create_user: true,
        email_redirect_to: callbackUrl,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "otp_failed",
          message: `Failed to send sign-in link (${res.status}).`,
        },
        { status: 502 },
      );
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      SUPABASE_COOKIES.nextPath,
      nextPath,
      getAuthCookieOptions(600),
    );
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, code: "network_error", message: "Could not reach Supabase Auth." },
      { status: 502 },
    );
  }
}
