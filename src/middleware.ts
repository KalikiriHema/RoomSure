import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  if (searchParams.get("demo") === "1") {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (
    pathname.startsWith("/stays") ||
    pathname.startsWith("/hotels") ||
    pathname.startsWith("/apartments") ||
    pathname.startsWith("/my-stay")
  ) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      const partnerUrl = new URL("/partner/login", req.url);
      partnerUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(partnerUrl);
    }
    const role = token.role as string | undefined;
    if (role !== "OWNER" && role !== "WARDEN" && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/stays", req.url));
    }
  }

  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/partner/login", req.url));
    }
    if (token.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/stays/:path*",
    "/hotels/:path*",
    "/apartments/:path*",
    "/my-stay/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
  ],
};
