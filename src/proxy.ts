import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

function applyPreviewRobotsHeader(response: NextResponse) {
  if (process.env.VERCEL_ENV === "preview") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host")?.toLowerCase() ?? "";

  // 1. Canonical non-www redirect (www.pariskozmetik.com -> pariskozmetik.com)
  if (host === "www.pariskozmetik.com") {
    const target = new URL(`https://pariskozmetik.com${pathname}${search}`);
    return NextResponse.redirect(target, 308);
  }

  // 2. Permanent redirect /tr and /tr/* -> / and /* (Turkish lives at root)
  if (pathname === "/tr" || pathname.startsWith("/tr/")) {
    const stripped = pathname === "/tr" ? "/" : pathname.slice(3) || "/";
    const target = new URL(`${stripped}${search}`, request.url);
    return NextResponse.redirect(target, 308);
  }

  // 3. Admin routes are not locale-prefixed; refresh Supabase auth session directly.
  if (pathname.startsWith("/admin")) {
    let supabaseResponse = NextResponse.next({ request });
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createServerClient(supabaseUrl, supabaseKey, {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              supabaseResponse = NextResponse.next({ request });
              cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
              );
            },
          },
        });
        await supabase.auth.getUser();
      } catch {
        // Avoid crashing middleware if auth refresh transiently fails
      }
    }

    supabaseResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    return supabaseResponse;
  }

  // 4. Public storefront routes: run next-intl middleware directly (no auth needed).
  const intlResponse = intlMiddleware(request);
  return applyPreviewRobotsHeader(intlResponse);
}

export const config = {
  matcher: [
    "/",
    "/(ar|tr)/:path*",
    "/admin/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml|llms.txt|google[a-z0-9]+\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
