const TR_MAP = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
}

/** Türkçe karakterleri sadeleştirip URL dostu bir slug üretir. */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[çğıöşü]/g, (char) => TR_MAP[char])
    .replace(/i̇/g, 'i')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
