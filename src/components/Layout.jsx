import { Link, Outlet } from 'react-router-dom'
import Background from './Background.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Layout() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <Background />

      <header className="sticky top-0 z-30 border-b border-border/50 bg-bg/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-3.5">
          <Link
            to="/"
            className="group flex items-baseline gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span className="font-serif text-2xl font-semibold tracking-wide text-text">
              En Gözde'm
            </span>

          </Link>
          <div className="flex items-center gap-3">
            {import.meta.env.DEV && (
              <Link
                to="/editor"
                className="rounded-full border border-border/70 px-3 py-1 text-xs text-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                Düzenle
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/50">
        <div className="mx-auto w-full max-w-4xl px-5 py-8 text-center text-xs tracking-wide text-muted">
          <p className="font-serif text-sm italic">
            “Şiirlerim, sen güzelliğinin, içimdeki sen sevgisinin naçizane kelimelere dökülmüş halidir.”
          </p>
          <p className="mt-2">© {new Date().getFullYear()} · Şiir Defteri</p>
        </div>
      </footer>
    </div>
  )
}
