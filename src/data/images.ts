/**
 * Curated spa imagery. Replace any URL here to refresh the visual story sitewide.
 * Images are sourced from Unsplash CDN with stable IDs and fixed crop params.
 */

const u = (id: string, w = 1600, q = 80) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`

export const images = {
  hero: u('photo-1540555700478-4be289fbecef', 2000, 85),
  heroSecondary: u('photo-1544161515-4ab6ce6db874', 1200),
  about: u('photo-1519823551278-64ac92734fb1', 1400),
  aboutDetail: u('photo-1515377905703-c4788e51af15', 900),
  bookingAccent: u('photo-1600334129128-685c5582fd35', 1200),

  // Service-specific imagery
  massage: u('photo-1600334129128-685c5582fd35', 1200),
  deepTissue: u('photo-1519823551278-64ac92734fb1', 1200),
  aromatherapy: u('photo-1515377905703-c4788e51af15', 1200),
  facial: u('photo-1570172619644-dfd03ed5d881', 1200),
  bodyScrub: u('photo-1583416750470-d9bd9b2da89b', 1200),
  hotStone: u('photo-1544161515-4ab6ce6db874', 1200),
  signature: u('photo-1540555700478-4be289fbecef', 1200),
  couples: u('photo-1591343395082-e120087004b4', 1200),
  default: u('photo-1540555700478-4be289fbecef', 1200),
}

const KEYWORDS: Array<{ test: RegExp; key: keyof typeof images }> = [
  { test: /hot[\s-]?stone|stones?/i, key: 'hotStone' },
  { test: /deep[\s-]?tissue/i, key: 'deepTissue' },
  { test: /aromatherapy|aroma/i, key: 'aromatherapy' },
  { test: /facial|skincare/i, key: 'facial' },
  { test: /scrub|exfoli|body\s*polish/i, key: 'bodyScrub' },
  { test: /couple/i, key: 'couples' },
  { test: /signature/i, key: 'signature' },
  { test: /massage|relax|swedish/i, key: 'massage' },
]

export function imageForService(name: string | null | undefined): string {
  if (!name) return images.default
  for (const k of KEYWORDS) if (k.test.test(name)) return images[k.key]
  return images.default
}
