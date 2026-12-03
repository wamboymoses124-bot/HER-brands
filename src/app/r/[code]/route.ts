import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const ambassador = await prisma.ambassador.findFirst({ where: { code: code.toUpperCase(), status: "approved" } });
  const response = NextResponse.redirect(new URL("/", request.url));
  if (ambassador) {
    response.cookies.set("hb_amb", ambassador.code, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}
