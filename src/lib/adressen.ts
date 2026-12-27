import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'

import { hatDetailseite, payloadClient } from './data'
import { standardAdressen } from './standardSeiten'
import { WEBSITE_TAG } from './websiteTag'

/**
 * Speichert ein Ergebnis aus der Datenbank, bis im Admin etwas geändert oder neu deployt wird.
 * Der Next-Cache überlebt Deployments; BUILD_KENNUNG (next.config.ts) sorgt dafür, dass auch
 * Änderungen per Skript, die am Admin vorbeigehen, mit dem nächsten Deployment sichtbar werden.
 */
export const zwischenspeichern = <T>(name: string, laden: () => Promise<T>) =>
  unstable_cache(laden, [name, process.env.BUILD_KENNUNG ?? ''], { tags: [WEBSITE_TAG] })

export type Adresse = { pfad: string; geaendert?: string }

/** Alle öffentlichen Adressen ohne führendes «/», direkt aus der Datenbank. Die Startseite ist ''. */
export async function ladeAdressen(): Promise<Adresse[]> {
  const payload = await payloadClient()
  const [seiten, arbeitsgruppen, galerien] = await Promise.all([
    payload.find({
      collection: 'seiten',
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
    }),
    payload.find({ collection: 'arbeitsgruppen', pagination: false, depth: 0 }),
    payload.find({
      collection: 'galerien',
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
    }),
  ])
  const adressen = new Map<string, string | undefined>([['', undefined]])
  for (const slug of standardAdressen) adressen.set(slug, undefined)
  for (const s of seiten.docs) if (s.slug) adressen.set(s.slug, s.updatedAt)
  for (const ag of arbeitsgruppen.docs)
    if (ag.slug && hatDetailseite(ag)) adressen.set(`arbeitsgruppen/${ag.slug}`, ag.updatedAt)
  for (const g of galerien.docs) if (g.slug) adressen.set(`archiv/fotos/${g.slug}`, g.updatedAt)
  return [...adressen].map(([pfad, geaendert]) => ({ pfad, geaendert }))
}

const gespeicherteAdressen = zwischenspeichern('adressen', ladeAdressen)

/**
 * Bot-Sperre, zweiter Teil (der erste ist src/proxy.ts): Was nicht in der Sitemap steht, ergibt 404,
 * ohne dass die Datenbank geweckt wird. Vor jeder Datenbankabfrage einer dynamischen Seite aufrufen.
 */
export async function nurBekannteAdressen(pfad: string): Promise<void> {
  const adressen = await gespeicherteAdressen()
  if (!adressen.some((a) => a.pfad === pfad)) notFound()
}
