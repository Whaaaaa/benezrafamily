import { NextRequest, NextResponse } from "next/server";
import { checkZyPassword, createZySession, isZyAuthed, ZY_COOKIE } from "@/lib/zy-auth";

// Whether this browser is signed in, so the public pages (which are cached)
// can show the admin links only to people who are.
export async function GET() {
  return NextResponse.json({ authed: await isZyAuthed() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const { password } = await request.json().catch(() => ({}));
  if (!process.env.ZY_ADMIN_PASSWORD) {
    return NextResponse.json({ error: "ZY_ADMIN_PASSWORD is not set on the server" }, { status: 500 });
  }
  if (!checkZyPassword(password)) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }
  const { value, maxAge } = await createZySession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ZY_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ZY_COOKIE);
  return response;
}
