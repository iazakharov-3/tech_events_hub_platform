import { NextResponse } from "next/server";

// SCRAPPER_PUBLIC_URL is a runtime server-side env var (no NEXT_PUBLIC_ prefix),
// so it is NOT inlined at build time and can differ from the Docker-internal API URL.
// Must be the browser-accessible scrapper address (e.g. http://localhost:8080).
const SCRAPPER_PUBLIC_URL = process.env.SCRAPPER_PUBLIC_URL ?? "http://localhost:8080";

export async function GET() {
  return NextResponse.redirect(`${SCRAPPER_PUBLIC_URL}/auth/yandex/login`);
}
