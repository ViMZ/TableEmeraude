import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { MJ_COOKIE } from "@/lib/auth/session";

/**
 * Redirection OPTIMISTE uniquement (présence du cookie) — ce n'est PAS la
 * frontière de sécurité : la vraie vérification est faite par la DAL au plus
 * près des données (voir src/lib/auth/dal.ts).
 *
 * En Next 16 le middleware s'appelle « proxy » et tourne sur le runtime Node.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedMj =
    pathname === "/mj" ||
    (pathname.startsWith("/mj/") && pathname !== "/mj/login");

  if (isProtectedMj && !request.cookies.get(MJ_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/mj/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Exclut les assets et fichiers statiques ; l'espace joueur est gaté par la DAL.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
