import { poems } from '../data/poems.js'

const trDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** Tarihe göre yeniden eskiye sıralanmış tüm şiirler (eşit tarihte ekleme sırası korunur). */
export function getAllPoems() {
  return [...poems].sort((a, b) => {
    if (a.date < b.date) return 1
    if (a.date > b.date) return -1
    return 0
  })
}

/** Şiir metninden önizleme satırı üretir. */
export function getExcerpt(content, maxLines = 2) {
  const lines = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  return lines.slice(0, maxLines).join(' · ')
}

export function formatDate(date) {
  return trDateFormatter.format(new Date(date))
}

/** Metin aramasını uygular (başlık ve içerik). */
export function filterPoems(query) {
  const normalized = query.trim().toLocaleLowerCase('tr')
  if (!normalized) return getAllPoems()

  return getAllPoems().filter((poem) => {
    const haystack = `${poem.title} ${poem.content}`.toLocaleLowerCase('tr')
    return haystack.includes(normalized)
  })
}

/** Slug'a göre şiiri, sıralı listedeki komşularıyla birlikte döndürür. */
export function getPoemBySlug(slug) {
  const ordered = getAllPoems()
  const index = ordered.findIndex((poem) => poem.slug === slug)
  if (index === -1) return null

  return {
    poem: ordered[index],
    previous: index > 0 ? ordered[index - 1] : null,
    next: index < ordered.length - 1 ? ordered[index + 1] : null,
  }
}
