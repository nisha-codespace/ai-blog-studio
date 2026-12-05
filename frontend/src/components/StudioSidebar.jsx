import {
  BookOpen,
  Feather,
  FolderKanban,
  Palette,
  Sparkles,
  X,
} from 'lucide-react'
import { cn } from '../lib/utils'

const NAV_ITEMS = [
  { id: 'studio', label: 'Studio', href: '#studio', icon: Feather },
  { id: 'composer', label: 'New Article', href: '#new-blog', icon: Sparkles },
  { id: 'styles', label: 'Visual Styles', href: '#visual-styles', icon: Palette },
  { id: 'projects', label: 'Library', href: '#projects', icon: FolderKanban },
]

export function StudioSidebar({
  activeSection,
  onNavigate,
  projectCount,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Workspace navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[264px] shrink-0 flex-col border-r border-border bg-card/95 backdrop-blur-md transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 pt-6 pb-5">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('studio', '#studio')
            }}
            className="flex items-center gap-3 group"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4.5 19.5L6.8 11.6L16.5 2.5C17.5 1.6 19 1.6 20 2.5L21.5 4C22.4 5 22.4 6.5 21.5 7.5L12.4 17.2L4.5 19.5Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14.5 4.5L19.5 9.5"
                  stroke="var(--accent)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="text-[17px] font-extrabold tracking-tight text-foreground leading-none">
                blogstudio
              </span>
              <span className="mt-1.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Editorial AI
              </span>
            </span>
          </a>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pt-2 pb-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Workspace
          </span>
        </div>

        <nav className="flex flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(item.id, item.href)
                  onCloseMobile()
                }}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-all duration-150',
                  isActive
                    ? 'bg-brand-soft text-brand-soft-foreground'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-brand' : 'text-muted-foreground'
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'projects' && projectCount > 0 && (
                  <span className="rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground border border-border">
                    {projectCount}
                  </span>
                )}
              </a>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 p-4">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-muted/50 p-4">
            <div className="mb-2.5 flex items-center gap-2 text-brand">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                Craft Note
              </span>
            </div>
            <h3 className="font-serif text-[16px] font-medium leading-snug text-foreground">
              Great essays begin with a sharp angle.
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Pair a focused topic with custom AI visuals to publish complete
              stories in seconds.
            </p>
            <a
              href="#new-blog"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('composer', '#new-blog')
                onCloseMobile()
              }}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Start writing →
            </a>
          </div>

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft font-mono text-xs font-bold text-brand-soft-foreground">
              AB
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                Personal Studio
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                Local Creative Desk
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
