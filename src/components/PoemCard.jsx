import { Link } from 'react-router-dom'
import { formatDate, getExcerpt } from '../lib/poems.js'

export default function PoemCard({ poem, index = 0 }) {
  return (
    <Link
      to={`/poem/${poem.slug}`}
      className="animate-rise group flex flex-col rounded-2xl border border-border/70 bg-surface/70 p-6 shadow-[var(--shadow)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <time className="text-xs text-muted">{formatDate(poem.date)}</time>

      <h2 className="mt-4 font-serif text-2xl font-semibold text-text transition-colors group-hover:text-accent">
        {poem.title}
      </h2>

      <p className="mt-3 font-serif text-lg leading-relaxed text-muted">
        {getExcerpt(poem.content)}
      </p>

      <span className="mt-auto pt-5 text-sm text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        Şiiri oku →
      </span>
    </Link>
  )
}
