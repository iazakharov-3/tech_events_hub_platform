import { NextResponse } from "next/server";
import { exchangeCodeForToken } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  // Inside Docker, request.url contains the container hostname instead of localhost.
  // The Host header carries the browser-visible origin (e.g. localhost:3000).
  const host = request.headers.get("host") ?? "localhost:3000";
  const origin = `http://${host}`;

  if (!code) {
    return NextResponse.redirect(`${origin}/?error=missing_code`);
  }

  try {
    const token = await exchangeCodeForToken(code);
    const response = NextResponse.redirect(`${origin}/dashboard`);
    response.cookies.set("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.redirect(`${origin}/?error=auth_failed`);
  }
}
