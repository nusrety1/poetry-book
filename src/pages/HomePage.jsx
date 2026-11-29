import { useMemo, useState } from 'react'
import PoemCard from '../components/PoemCard.jsx'
import { filterPoems } from '../lib/poems.js'

export default function HomePage() {
  const [query, setQuery] = useState('')

  const results = useMemo(() => filterPoems(query), [query])

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-14 sm:py-20">
      <section className="text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">
          Hoş Geldin, Sen Işığıyla Aydınlanmış Mısralara
        </p>
        <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight text-text sm:text-6xl">
          En Gözdem'e Şiirler
        </h1>
        <p className="mx-auto mt-5 max-w-xl font-serif text-xl italic leading-relaxed text-muted">
          Kelimelerin ardına saklanmış, sen kokan satırlar...
        </p>
      </section>

      <section className="mt-12 flex flex-col gap-5">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.2-3.2" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Başlıkta veya dizelerde ara…"
            className="w-full rounded-full border border-border/70 bg-surface/70 py-3.5 pl-12 pr-5 text-text placeholder:text-muted/70 shadow-[var(--shadow)] backdrop-blur-sm transition-colors focus:border-accent/60 focus:outline-none"
          />
        </div>
      </section>

      <section className="mt-10">
        <p className="mb-5 text-sm text-muted">{results.length} şiir</p>

        {results.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {results.map((poem, index) => (
              <PoemCard key={poem.slug} poem={poem} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 py-16 text-center">
            <p className="font-serif text-xl text-muted">
              Aradığın şiir bu defterde yok.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 text-sm text-accent underline-offset-4 hover:underline"
            >
              Aramayı temizle
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
