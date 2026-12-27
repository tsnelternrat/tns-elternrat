/**
 * Cache-Tag für Adressliste und Navigation. Eigene Datei, weil adressen.ts die Payload-Config lädt
 * und die Hooks (src/hooks/revalidate.ts) selbst Teil dieser Config sind.
 */
export const WEBSITE_TAG = 'website'
