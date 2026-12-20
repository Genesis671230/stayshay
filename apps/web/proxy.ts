import { NextResponse, type NextRequest } from "next/server";

/**
 * The domain had an earlier life as a fashion shop. Its old URLs (products, collections, WordPress paths) still
 * get crawled and show up as 404s in Search Console. They will never come back, so answer 410 Gone: Google drops
 * a 410 faster than a 404. The matcher below is narrow, so no Stayshay page ever runs through this.
 */
export function proxy(req: NextRequest) {
  // AI agents asking for Markdown (Accept: text/markdown) get the page as Markdown from /api/md.
  if ((req.headers.get("accept") ?? "").includes("text/markdown") && !req.headers.get("x-stayshay-md")) {
    const url = req.nextUrl.clone();
    url.pathname = "/api/md";
    url.search = "";
    url.protocol = "http:"; // behind nginx the URL says https, but the app itself listens on plain http
    const headers = new Headers(req.headers);
    headers.set("x-md-path", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.rewrite(url, { request: { headers } });
  }
  return new NextResponse("Gone. This page no longer exists. Stayshay: monthly rooms, bed spaces and airport pick-ups in the UAE, https://stayshay.com", {
    status: 410,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "public, max-age=86400" },
  });
}

export const config = {
  matcher: [
    "/product/:path*",
    "/products/:path*",
    "/collections/:path*",
    "/shop/:path*",
    "/cart/:path*",
    "/category/:path*",
    "/product-category/:path*",
    "/product-tag/:path*",
    "/tag/:path*",
    "/author/:path*",
    "/feed/:path*",
    "/my-account/:path*",
    "/wp-content/:path*",
    "/wp-admin/:path*",
    "/wp-includes/:path*",
    "/wp-login.php",
    "/xmlrpc.php",
    // Every page, but only when the request asks for Markdown.
    { source: "/((?!_next/|api/|.*\\.[a-z0-9]+$).*)", has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }] },
  ],
};
