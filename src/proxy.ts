import { NextResponse, type NextRequest } from "next/server";
import legacy from "@/data/legacyUrls";

const { GONE_PATHS, GONE_PREFIXES } = legacy as { GONE_PATHS: string[]; GONE_PREFIXES: string[] };
const GONE = new Set(GONE_PATHS);

/**
 * Old OneChannelAdmin software pages and WordPress internals that have no equivalent on the fulfillment site
 * answer 410 Gone, so Google removes them from its index faster than with a 404. The list lives in
 * src/data/legacyUrls.js; old URLs that do have a new home are 301-redirected in next.config.js instead.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  if (GONE.has(path) || GONE_PREFIXES.some((p) => `${path}/`.startsWith(p))) {
    return new NextResponse("410 Gone: this page has been permanently removed.", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
    });
  }
  return NextResponse.next();
}

// Only run on paths that could be legacy URLs; skip Next.js assets, images and API routes.
export const config = {
  matcher: ["/((?!_next/|api/|assets/|favicon|icon|apple-touch-icon).*)"],
};
