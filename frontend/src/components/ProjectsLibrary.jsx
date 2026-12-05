import { useState } from 'react'
import {
  ArrowUpRight,
  BookMarked,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react'
import { API_BASE_URL, downloadBlogBundle, formatRelativeDate } from '../lib/utils'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function ProjectsLibrary({
  projects,
  onOpenProject,
  onDeleteProject,
  onStartNew,
}) {
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const [downloadingId, setDownloadingId] = useState('')

  const filtered = projects.filter((item) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      item.title.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.tone.toLowerCase().includes(q)
    )
  })

  async function handleCopyProject(project) {
    try {
      await navigator.clipboard.writeText(project.content)
      setCopiedId(project.id)
      setTimeout(() => setCopiedId(''), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleDownloadProject(project) {
    if (downloadingId) return
    setDownloadingId(project.id)
    try {
      await downloadBlogBundle({
        title: project.title,
        content: project.content,
        images: project.images || [],
        hasHeroImage: (project.images || []).length > 0,
      })
    } finally {
      setDownloadingId('')
    }
  }

  return (
    <section id="projects" className="mt-12 scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
            Your Library
          </span>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            Saved stories &amp; drafts
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {projects.length > 0 && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saved blogs..."
                aria-label="Search saved blogs"
                className="h-9 w-52 rounded-xl border border-input bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
          )}
          <span className="font-mono text-xs text-muted-foreground">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </span>
        </div>
      </div>

      {projects.length === 0 ? (
        <Card className="border-dashed bg-card/60 p-10 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <BookMarked className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="font-serif text-xl font-medium text-foreground">
            Your archive is ready for its first story
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
            Every article and visual set you generate is automatically saved in
            your browser so you can revisit, copy, or export anytime.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onStartNew}
            className="mt-5"
          >
            Create your first blog
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            No saved blogs match &ldquo;{query}&rdquo;.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setQuery('')}
            className="mt-2"
          >
            Clear search
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => {
            const cover = project.images?.[0]
            return (
              <Card
                key={project.id}
                className="group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40"
              >
                {cover ? (
                  <div className="aspect-[16/8] w-full overflow-hidden border-b border-border bg-muted">
                    <img
                      src={`${API_BASE_URL}${cover}`}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="flex h-20 items-center justify-between border-b border-border bg-muted/35 px-5">
                    <FileText className="h-5 w-5 text-brand/70" aria-hidden="true" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Text edition
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    <Badge variant="brand">{project.tone}</Badge>
                    <Badge variant="outline">{project.length}</Badge>
                    {project.images?.length > 0 && (
                      <Badge variant="outline">
                        {project.images.length} img
                      </Badge>
                    )}
                  </div>

                  <h3 className="line-clamp-2 font-serif text-lg font-medium leading-snug text-foreground">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {project.topic}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {project.words.toLocaleString()}w ·{' '}
                      {formatRelativeDate(project.createdAt)}
                    </span>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenProject(project)}
                        className="h-8 px-2.5 text-xs"
                      >
                        Open
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownloadProject(project)}
                        disabled={downloadingId === project.id}
                        aria-label={`Download ${project.title}`}
                        title="Download blog .md and images"
                        className="h-8 w-8"
                      >
                        {downloadingId === project.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopyProject(project)}
                        aria-label={`Copy ${project.title}`}
                        className="h-8 w-8"
                      >
                        {copiedId === project.id ? (
                          <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label={`Delete ${project.title}`}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
