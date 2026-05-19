import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const host = request.headers.get("host") ?? "localhost:3000";
  const response = NextResponse.redirect(`http://${host}/`);
  response.cookies.delete("jwt");
  return response;
}
