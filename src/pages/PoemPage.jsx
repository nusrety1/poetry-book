import { useCallback, useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { formatDate, getPoemBySlug } from '../lib/poems.js'

function ArrowLeft() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  )
}

function ExpandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="h-5 w-5"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default function PoemPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const data = getPoemBySlug(slug)
  const isReading = searchParams.get('read') === '1'

  const closeReading = useCallback(() => {
    const next = new URLSearchParams(searchParams)
    next.delete('read')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (!data) return
    document.title = `${data.poem.title} · Şiir Defteri`
    return () => {
      document.title = 'Şiir Defteri'
    }
  }, [data])

  useEffect(() => {
    if (!isReading) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeReading()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isReading, closeReading])

  if (!data) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-28 text-center">
        <span className="font-serif text-7xl font-semibold text-accent">?</span>
        <h1 className="mt-6 font-serif text-3xl font-semibold text-text">
          Bu şiir bulunamadı.
        </h1>
        <p className="mt-3 max-w-md font-serif text-lg italic text-muted">
          Aradığın dize bu defterde yazılı değil.
        </p>
        <Link
          to="/"
          className="mt-8 rounded-full border border-accent/60 px-6 py-2.5 text-sm text-accent transition-colors hover:bg-accent hover:text-bg"
        >
          Deftere dön
        </Link>
      </div>
    )
  }

  const { poem, previous, next } = data

  return (
    <article className="mx-auto w-full max-w-2xl px-5 py-12 sm:py-16">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft /> Geri
        </button>
        <button
          type="button"
          onClick={() => setSearchParams({ read: '1' })}
          className="inline-flex items-center gap-2 rounded-full border border-border/70 px-4 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-accent"
        >
          <ExpandIcon /> Okuma modu
        </button>
      </div>

      <div className="poem-sheet mt-8">
        <header className="text-left">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-text sm:text-4xl">
            {poem.title}
          </h1>
          <time className="mt-3 block text-xs tracking-wide text-muted">
            {formatDate(poem.date)}
          </time>
          <div className="mt-6 h-px w-16 bg-accent/40" />
        </header>

        <div className="poem-ruled mt-6 whitespace-pre-line text-left text-text">
          {poem.content}
        </div>
      </div>

      <nav className="mt-16 grid gap-4 border-t border-border/60 pt-8 sm:grid-cols-2">
        {previous ? (
          <Link
            to={`/poem/${previous.slug}`}
            className="group rounded-xl border border-border/60 p-4 text-left transition-colors hover:border-accent/50"
          >
            <span className="text-xs text-muted">← Önceki</span>
            <p className="mt-1 font-serif text-lg text-text group-hover:text-accent">
              {previous.title}
            </p>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/poem/${next.slug}`}
            className="group rounded-xl border border-border/60 p-4 text-right transition-colors hover:border-accent/50"
          >
            <span className="text-xs text-muted">Sonraki →</span>
            <p className="mt-1 font-serif text-lg text-text group-hover:text-accent">
              {next.title}
            </p>
          </Link>
        )}
      </nav>

      <div className="mt-10 text-center">
        <Link
          to="/"
          className="text-sm text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
        >
          Tüm şiirlere dön
        </Link>
      </div>

      {isReading && (
        <ReadingMode
          poem={poem}
          previous={previous}
          next={next}
          onClose={closeReading}
        />
      )}
    </article>
  )
}

function ReadingMode({ poem, previous, next, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="text-xs uppercase tracking-[0.3em] text-muted">
          {formatDate(poem.date)}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Okuma modundan çık"
          title="Çık (Esc)"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 text-muted transition-colors hover:border-accent/50 hover:text-accent"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-6 py-10">
          <div className="poem-sheet">
            <h1 className="font-serif text-3xl font-semibold text-text sm:text-4xl">
              {poem.title}
            </h1>
            <time className="mt-3 block text-xs tracking-wide text-muted">
              {formatDate(poem.date)}
            </time>
            <div className="mt-6 h-px w-16 bg-accent/40" />
            <div className="poem-ruled mt-6 whitespace-pre-line text-left text-text">
              {poem.content}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border/50 px-5 py-4 sm:px-8">
        {previous ? (
          <Link
            to={`/poem/${previous.slug}`}
            className="max-w-[40%] truncate text-sm text-muted transition-colors hover:text-accent"
          >
            ← {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/poem/${next.slug}`}
            className="max-w-[40%] truncate text-sm text-muted transition-colors hover:text-accent"
          >
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  )
}
