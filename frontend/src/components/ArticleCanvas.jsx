import { useEffect, useState } from 'react'
import {
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  Expand,
  FileText,
  FolderDown,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react'
import {
  API_BASE_URL,
  cn,
  computeReadStats,
  downloadBlogBundle,
  downloadMarkdownFile,
  extractBlogTitle,
} from '../lib/utils'
import { MarkdownRenderer } from './MarkdownRenderer'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function ArticleCanvas({
  topic,
  tone,
  language,
  style,
  blogContent,
  images,
  hasHeroImage,
  expectedImageCount,
  isLoading,
  generationStage,
}) {
  const [viewMode, setViewMode] = useState('formatted')
  const [copiedType, setCopiedType] = useState('')
  const [isDownloadingBundle, setIsDownloadingBundle] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState('')

  const stats = computeReadStats(blogContent)
  const title = extractBlogTitle(blogContent, topic || 'Untitled Story')
  const heroSrc = hasHeroImage && images.length > 0 ? images[0] : null
  const galleryImages = hasHeroImage && images.length > 0 ? images.slice(1) : images

  useEffect(() => {
    if (!lightboxUrl) return undefined
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setLightboxUrl('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxUrl])

  async function handleCopy() {
    if (!blogContent) return
    try {
      await navigator.clipboard.writeText(blogContent)
      setCopiedType('markdown')
      setTimeout(() => setCopiedType(''), 2000)
    } catch {
      // Clipboard blocked in insecure context
    }
  }

  function handleDownloadMarkdown() {
    downloadMarkdownFile(title, blogContent)
  }

  async function handleDownloadBlogBundle() {
    if (!blogContent || isDownloadingBundle) return
    setIsDownloadingBundle(true)
    try {
      await downloadBlogBundle({
        title,
        content: blogContent,
        images,
        hasHeroImage,
      })
    } finally {
      setIsDownloadingBundle(false)
    }
  }

  const hasAnyOutput =
    Boolean(blogContent) ||
    images.length > 0 ||
    generationStage === 'streaming' ||
    generationStage === 'images'

  if (!hasAnyOutput) {
    return null
  }

  return (
    <section
      id="article-canvas"
      aria-label="Generated article preview"
      className="mt-8 scroll-mt-24"
    >
      <Card className="overflow-hidden">
        {/* Canvas Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-6 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {isLoading ? (
              <Badge variant="brand">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse"
                />
                {generationStage === 'images'
                  ? 'Creating illustrations'
                  : 'Streaming draft'}
              </Badge>
            ) : (
              <Badge variant="success">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Ready to publish
              </Badge>
            )}

            {stats.words > 0 && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {stats.words.toLocaleString()} words · {stats.minutes} min read
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Article view mode"
              className="flex rounded-lg border border-border bg-background p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('formatted')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                  viewMode === 'formatted'
                    ? 'bg-secondary text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Reader
              </button>
              <button
                type="button"
                onClick={() => setViewMode('raw')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                  viewMode === 'raw'
                    ? 'bg-secondary text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Markdown
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!blogContent}
            >
              {copiedType === 'markdown' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy MD
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadMarkdown}
              disabled={!blogContent}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export .md
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleDownloadBlogBundle}
              disabled={!blogContent || isLoading || isDownloadingBundle}
              title={
                images.length > 0
                  ? 'Download blog .md and all generated images as a ZIP archive'
                  : 'Download blog .md file'
              }
            >
              {isDownloadingBundle ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Bundling...
                </>
              ) : (
                <>
                  <FolderDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Download Blog
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Hero Visual Banner or Image Generation Skeleton */}
        {(heroSrc || (generationStage === 'images' && expectedImageCount > 0)) && (
          <div className="border-b border-border bg-muted/20 p-6">
            {heroSrc ? (
              <div className="group relative overflow-hidden rounded-2xl border border-border bg-muted">
                <img
                  src={`${API_BASE_URL}${heroSrc}`}
                  alt={`Hero cover illustration for ${title}`}
                  className="aspect-[21/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                />
                <button
                  type="button"
                  onClick={() => setLightboxUrl(`${API_BASE_URL}${heroSrc}`)}
                  aria-label="Expand hero cover image"
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-opacity hover:bg-black/85"
                >
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 py-14 text-center">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand animate-pulse-soft">
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Generating {expectedImageCount} custom{' '}
                    {expectedImageCount === 1 ? 'visual' : 'visuals'}...
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Art direction: {style}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Article Body */}
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {tone && <Badge variant="outline">{tone}</Badge>}
            {language && <Badge variant="outline">{language}</Badge>}
            {style && (images.length > 0 || expectedImageCount > 0) && (
              <Badge variant="outline">{style}</Badge>
            )}
          </div>

          {!blogContent && generationStage === 'streaming' ? (
            <div className="max-w-[68ch] space-y-4">
              <div className="h-9 w-3/4 rounded-lg bg-muted animate-pulse-soft" />
              <div className="h-4 w-full rounded-md bg-muted animate-pulse-soft" />
              <div className="h-4 w-11/12 rounded-md bg-muted animate-pulse-soft" />
              <div className="h-4 w-4/5 rounded-md bg-muted animate-pulse-soft" />
            </div>
          ) : viewMode === 'raw' ? (
            <pre className="max-w-full overflow-x-auto rounded-xl border border-border bg-muted/50 p-5 font-mono text-xs leading-relaxed text-foreground whitespace-pre-wrap">
              {blogContent}
            </pre>
          ) : (
            <MarkdownRenderer
              content={blogContent}
              isStreaming={generationStage === 'streaming'}
            />
          )}

          {/* Inline Gallery Images */}
          {galleryImages.length > 0 && (
            <div className="mt-10 border-t border-border pt-8">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-xl font-medium text-foreground">
                  Article Illustrations
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {galleryImages.length}{' '}
                  {galleryImages.length === 1 ? 'image' : 'images'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryImages.map((imageUrl, index) => {
                  const fullUrl = `${API_BASE_URL}${imageUrl}`
                  return (
                    <div
                      key={imageUrl}
                      className="group relative overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <img
                        src={fullUrl}
                        alt={`AI-generated illustration ${index + 1} about ${title}`}
                        className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/35 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                        <span className="font-mono text-[11px] font-medium text-white">
                          Figure {index + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(fullUrl)}
                            aria-label={`Preview illustration ${index + 1}`}
                            className="grid h-7 w-7 place-items-center rounded-md bg-white/20 text-white backdrop-blur-xs hover:bg-white/35"
                          >
                            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <a
                            href={fullUrl}
                            download={`illustration-${index + 1}.png`}
                            aria-label={`Download illustration ${index + 1}`}
                            className="grid h-7 w-7 place-items-center rounded-md bg-white/20 text-white backdrop-blur-xs hover:bg-white/35"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl('')}
        >
          <div
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl('')}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <img
              src={lightboxUrl}
              alt="Enlarged AI illustration"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </section>
  )
}
