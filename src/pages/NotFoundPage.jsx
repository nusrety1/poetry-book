import { Link } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle.jsx'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-28 text-center">
      <span className="font-serif text-7xl font-semibold text-accent">404</span>
      <h1 className="mt-6 font-serif text-3xl font-semibold text-text">
        Bu sayfa defterde yok.
      </h1>
      <p className="mt-3 max-w-md font-serif text-lg italic text-muted">
        Belki bir satır kaybolmuş, belki de hiç yazılmamış.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-full border border-accent/60 px-6 py-2.5 text-sm text-accent transition-colors hover:bg-accent hover:text-bg"
      >
        Deftere dön
      </Link>
      <div className="mt-10">
        <ThemeToggle />
      </div>
    </div>
  )
}
