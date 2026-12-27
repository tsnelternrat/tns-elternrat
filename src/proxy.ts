import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Bot-Sperre, erster Teil: weist Adressen ab, die es auf dieser Website nicht geben kann, bevor sie die Datenbank
 * erreichen. Bots rufen laufend alte Spam- und WordPress-Adressen auf («/Irgendwas-123.html»,
 * «/wp-content/…»). Ohne Sperre weckt jede neue davon die Neon-Datenbank für rund fünf Minuten und
 * zehrt am monatlichen Kontingent.
 *
 * Seitenadressen bestehen nur aus Kleinbuchstaben, Ziffern, «-» und «/» (src/lib/slug.ts). Die
 * Umleitungen alter Adressen in next.config.ts laufen vor dieser Datei und bleiben darum wirksam.
 * Adressen in gültiger Form, die nicht in der Sitemap stehen, fängt src/lib/adressen.ts ab.
 */

/** Echte Adressen mit Sonderzeichen: Next.js, Vercel, Payload und die Metadaten-Dateien aus src/app. */
const ERLAUBT =
  /^\/(?:(?:_next|_vercel|admin|api)(?:\/|$)|(?:robots\.txt|sitemap\.xml|icon[^/]*\.svg)$)|\.rsc$/

const SEITENADRESSE = /^\/(?!wp-)[a-z0-9/-]*$/

const ANTWORT = `<!doctype html>
<html lang="de-CH">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Diese Seite gibt es nicht</title>
<h1>Diese Seite gibt es nicht</h1>
<p><a href="/">Zur Startseite des Elternrats</a></p>
</html>
`

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (ERLAUBT.test(pathname) || SEITENADRESSE.test(pathname)) return NextResponse.next()
  return new NextResponse(ANTWORT, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}

// Gewöhnliche Seitenaufrufe lösen den Proxy gar nicht erst aus.
export const config = {
  matcher: ['/(.*[^a-z0-9/-].*)', '/(wp-.*)'],
}
