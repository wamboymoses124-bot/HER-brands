import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) return null;
  return new TextEncoder().encode(value);
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("hb_session")?.value;
  const key = secret();
  const path = request.nextUrl.pathname;
  const login = new URL("/login", request.url);
  login.searchParams.set("next", path);
  if (!token || !key) return NextResponse.redirect(login);
  try {
    const { payload } = await jwtVerify(token, key);
    if (path.startsWith("/admin") && payload.role !== "staff") {
      const denied = new URL("/login", request.url);
      denied.searchParams.set("error", "staff");
      return NextResponse.redirect(denied);
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(login);
  }
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/ambassador/:path*", "/supplier/:path*"],
};
