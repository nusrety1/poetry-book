import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const DATA_FILE = fileURLToPath(new URL('./src/data/poems.js', import.meta.url))
const POEMS_MARKER = 'export const poems ='

/** Şiir metnini JS template literal içine güvenle gömer. */
function escapeContent(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${')
}

/** Kayıt listesini poems.js dosya gövdesine dönüştürür. */
function serialize(poems) {
  const entries = poems
    .map(
      (poem) => `  {
    slug: ${JSON.stringify(poem.slug)},
    title: ${JSON.stringify(poem.title)},
    date: ${JSON.stringify(poem.date)},
    content: \`${escapeContent(poem.content)}\`,
  },`,
    )
    .join('\n')

  return `${POEMS_MARKER} [\n${entries}\n]\n`
}

/** Gelen veriyi doğrular, sorun varsa hata mesajı döndürür. */
function validate(poems) {
  if (!Array.isArray(poems)) return 'Gönderilen veri bir dizi olmalı.'

  const seen = new Set()
  for (const [index, poem] of poems.entries()) {
    for (const field of ['slug', 'title', 'date', 'content']) {
      if (typeof poem?.[field] !== 'string' || !poem[field].trim()) {
        return `${index + 1}. şiirde "${field}" alanı boş bırakılamaz.`
      }
    }
    if (seen.has(poem.slug)) {
      return `"${poem.slug}" adresi (slug) birden fazla şiirde kullanılmış.`
    }
    seen.add(poem.slug)
  }

  return null
}

/** Mevcut poems.js içeriğini okuyup şiir listesini döndürür. */
function readPoems() {
  const source = readFileSync(DATA_FILE, 'utf8')
  const start = source.indexOf(POEMS_MARKER)
  if (start === -1) throw new Error('poems.js içinde "export const poems" bulunamadı.')

  const body = source.slice(start).replace(POEMS_MARKER, 'return')
  return new Function(body)()
}

/** Şiir listesini, dosyanın başındaki yorumları koruyarak yeniden yazar. */
function writePoems(poems) {
  const source = readFileSync(DATA_FILE, 'utf8')
  const start = source.indexOf(POEMS_MARKER)
  const prefix = start === -1 ? '' : source.slice(0, start)
  writeFileSync(DATA_FILE, prefix + serialize(poems), 'utf8')
}

function send(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/**
 * Yalnızca `vite dev` sırasında çalışan şiir editörü uç noktası.
 *   GET  /__poems -> mevcut şiirleri döndürür
 *   POST /__poems -> gönderilen listeyi src/data/poems.js dosyasına yazar
 * Üretim build'inde (apply: 'serve') devre dışıdır.
 */
export default function poemsEditor() {
  return {
    name: 'poems-editor',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__poems', async (req, res) => {
        const method = (req.method || 'GET').toUpperCase()

        if (method === 'GET') {
          try {
            send(res, 200, { poems: readPoems() })
          } catch (error) {
            send(res, 500, { error: String(error?.message ?? error) })
          }
          return
        }

        if (method === 'POST') {
          try {
            const poems = JSON.parse(await readBody(req))
            const problem = validate(poems)
            if (problem) {
              send(res, 400, { error: problem })
              return
            }
            writePoems(poems)
            send(res, 200, { ok: true, count: poems.length })
          } catch (error) {
            send(res, 400, { error: String(error?.message ?? error) })
          }
          return
        }

        send(res, 405, { error: 'Desteklenmeyen metot.' })
      })
    },
  }
}
