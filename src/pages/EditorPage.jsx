import { useCallback, useEffect, useState } from 'react'
import { formatDate } from '../lib/poems.js'
import { slugify } from '../lib/slugify.js'

const todayISO = () => new Date().toISOString().slice(0, 10)
const createEmpty = () => ({ slug: '', title: '', date: todayISO(), content: '' })
const isValidDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value)

/**
 * Şiir editörü — YALNIZCA yerel geliştirmede (npm run dev) çalışır.
 * Değişiklikler "Kaydet" ile doğrudan src/data/poems.js dosyasına yazılır.
 * Üretim build'inde bu sayfa ve yazma uç noktası bulunmaz.
 */
export default function EditorPage() {
  const [list, setList] = useState([])
  const [selected, setSelected] = useState(-1)
  const [dirty, setDirty] = useState(false)
  const [state, setState] = useState({ status: 'loading', message: '' })

  const current = list[selected] ?? null

  const load = useCallback(async () => {
    setState({ status: 'loading', message: '' })
    try {
      const response = await fetch('/__poems')
      const data = await response.json()
      if (!response.ok || data.error) throw new Error(data.error || 'Şiirler okunamadı.')
      setList(data.poems)
      setSelected(data.poems.length > 0 ? 0 : -1)
      setDirty(false)
      setState({ status: 'idle', message: '' })
    } catch (error) {
      setState({
        status: 'error',
        message: `Şiirler yüklenemedi: ${error.message}. Bu sayfa yalnızca "npm run dev" ile çalışır.`,
      })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = (patch) => {
    setList((prev) =>
      prev.map((poem, index) => (index === selected ? { ...poem, ...patch } : poem)),
    )
    setDirty(true)
    setState((prev) => (prev.status === 'error' || prev.status === 'saved' ? { status: 'idle', message: '' } : prev))
  }

  const addPoem = () => {
    const next = [...list, createEmpty()]
    setList(next)
    setSelected(next.length - 1)
    setDirty(true)
    setState({ status: 'idle', message: '' })
  }

  const removePoem = () => {
    if (selected < 0 || !current) return
    if (!window.confirm(`"${current.title || 'Başlıksız'}" listeden kaldırılsın mı?`)) return

    const next = list.filter((_, index) => index !== selected)
    setList(next)
    setSelected(next.length > 0 ? Math.min(selected, next.length - 1) : -1)
    setDirty(true)
    setState({ status: 'idle', message: '' })
  }

  const save = async () => {
    setState({ status: 'saving', message: '' })
    try {
      const response = await fetch('/__poems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(list),
      })
      const data = await response.json()
      if (!response.ok || data.error) throw new Error(data.error || 'Kaydedilemedi.')
      setDirty(false)
      setState({ status: 'saved', message: `poems.js güncellendi · ${data.count} şiir` })
    } catch (error) {
      setState({ status: 'error', message: `Kaydedilemedi: ${error.message}` })
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-text">Şiir Editörü</h1>
          <p className="mt-1 text-xs text-muted">
            Yalnızca yerel geliştirmede çalışır · kaydettiğinde src/data/poems.js güncellenir
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="rounded-full border border-border/70 px-4 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-accent"
          >
            Yeniden yükle
          </button>
          <button
            type="button"
            onClick={addPoem}
            className="rounded-full border border-border/70 px-4 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-accent"
          >
            + Yeni şiir
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!dirty || state.status === 'saving'}
            className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-bg transition-opacity enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {state.status === 'saving' ? 'Kaydediliyor…' : dirty ? 'Kaydet' : 'Kaydedildi'}
          </button>
        </div>
      </div>

      {state.message && (
        <p
          className={`mt-5 rounded-lg border px-4 py-2.5 text-sm ${
            state.status === 'error'
              ? 'border-red-400/40 bg-red-400/10 text-red-500'
              : 'border-accent/40 bg-accent/10 text-accent'
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:max-h-[75vh] lg:overflow-y-auto">
          <ul className="flex flex-col gap-1.5">
            {list.map((poem, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                    index === selected
                      ? 'border-accent/50 bg-accent/10'
                      : 'border-border/60 hover:border-accent/40'
                  }`}
                >
                  <span className="block truncate font-serif text-sm text-text">
                    {poem.title || 'Başlıksız'}
                  </span>
                  <span className="mt-0.5 block truncate text-[0.7rem] text-muted">
                    {isValidDate(poem.date) ? formatDate(poem.date) : '—'} · /{poem.slug || '—'}
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && state.status !== 'loading' && (
              <li className="rounded-lg border border-dashed border-border/60 px-3 py-6 text-center text-xs text-muted">
                Şiir yok. “+ Yeni şiir” ile ekle.
              </li>
            )}
          </ul>
        </aside>

        <div className="flex flex-col gap-6">
          {current ? (
            <>
              <div className="rounded-xl border border-border/70 bg-surface/60 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium tracking-wide text-muted">Başlık</span>
                    <input
                      value={current.title}
                      onChange={(event) => update({ title: event.target.value })}
                      className="rounded-lg border border-border/70 bg-bg/60 px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium tracking-wide text-muted">Tarih</span>
                    <input
                      type="date"
                      value={current.date}
                      onChange={(event) => update({ date: event.target.value })}
                      className="rounded-lg border border-border/70 bg-bg/60 px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="flex items-center justify-between gap-3 text-xs font-medium tracking-wide text-muted">
                      Adres (slug)
                      <button
                        type="button"
                        onClick={() => update({ slug: slugify(current.title) })}
                        className="text-[0.7rem] text-accent hover:underline"
                      >
                        başlıktan üret
                      </button>
                    </span>
                    <input
                      value={current.slug}
                      onChange={(event) => update({ slug: slugify(event.target.value) })}
                      placeholder="ornek-siir-adresi"
                      className="rounded-lg border border-border/70 bg-bg/60 px-3 py-2 font-mono text-sm text-text outline-none focus:border-accent/60"
                    />
                  </label>
                </div>

                <label className="mt-4 flex flex-col gap-1.5">
                  <span className="text-xs font-medium tracking-wide text-muted">Şiir metni</span>
                  <textarea
                    value={current.content}
                    onChange={(event) => update({ content: event.target.value })}
                    rows={14}
                    spellCheck={false}
                    placeholder="Dizeleri buraya yaz…"
                    className="w-full resize-y rounded-lg border border-border/70 bg-bg/60 px-3 py-2 font-serif text-base leading-relaxed text-text outline-none focus:border-accent/60"
                  />
                </label>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[0.7rem] text-muted">
                    {current.content ? `${current.content.split('\n').length} satır` : 'boş'}
                  </span>
                  <button
                    type="button"
                    onClick={removePoem}
                    className="text-xs text-red-500/80 transition-colors hover:text-red-500"
                  >
                    Bu şiiri sil
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-muted">
                  Önizleme
                </p>
                <div className="poem-sheet">
                  <h2 className="font-serif text-3xl font-semibold text-text">
                    {current.title || 'Başlıksız'}
                  </h2>
                  <time className="mt-3 block text-xs tracking-wide text-muted">
                    {isValidDate(current.date) ? formatDate(current.date) : '—'}
                  </time>
                  <div className="mt-6 h-px w-16 bg-accent/40" />
                  <div className="poem-ruled mt-6 whitespace-pre-line text-left text-text">
                    {current.content || '…'}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border/60 px-6 py-16 text-center text-sm text-muted">
              {state.status === 'loading' ? 'Yükleniyor…' : 'Düzenlemek için soldan bir şiir seç.'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
