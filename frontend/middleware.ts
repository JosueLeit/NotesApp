import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api";

export async function middleware(req: NextRequest) {
    const { pathname } = req. nextUrl;

    const isProtected =
        pathname === "/" ||
        pathname.startsWith("/notes");

    if(!isProtected) return NextResponse.next();

    const sessionId = req.cookies.get("sessionid")?.value;
    if(!sessionId) {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }

    const cookieHeader = req.headers.get("cookie") || "";
    try {
        const res = await fetch(`${API_BASE}/auth/me`, {
            method: "GET",
            headers: {
                cookie: cookieHeader
            }
        });

        if(!res.ok) {
            const url = req.nextUrl.clone();
            url.pathname = "/login";
            return NextResponse.redirect(url);
        }

        return NextResponse.next();
    } catch {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }
}

export const config = {
    matcher: ["/", "/notes/:path*"],
}