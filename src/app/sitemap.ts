import type { MetadataRoute } from 'next'

import { ladeAdressen } from '@/lib/adressen'
import { basisUrl } from '@/lib/basisUrl'

/** Alle öffentlichen Seiten. Wird nach jeder Änderung im Admin neu erzeugt (src/hooks/revalidate.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const basis = basisUrl()
  return (await ladeAdressen()).map(({ pfad, geaendert }) => ({
    url: pfad ? `${basis}/${pfad}` : basis,
    ...(geaendert ? { lastModified: geaendert } : {}),
  }))
}
