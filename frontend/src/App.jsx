import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  BookOpen,
  CheckCircle2,
  Feather,
  Image as ImageIcon,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react'
import { ArticleCanvas } from './components/ArticleCanvas'
import { BriefForm } from './components/BriefForm'
import { ProjectsLibrary } from './components/ProjectsLibrary'
import { StudioSidebar } from './components/StudioSidebar'
import { Badge } from './components/ui/Badge'
import { Button } from './components/ui/Button'
import { Card, CardContent } from './components/ui/Card'
import {
  API_BASE_URL,
  cn,
  computeReadStats,
  extractBlogTitle,
} from './lib/utils'

const STORAGE_PROJECTS_KEY = 'ai-blog-studio:projects:v1'
const STORAGE_THEME_KEY = 'ai-blog-studio:theme'

function loadStoredProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }
  return 'light'
}

export function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('studio')

  // Composer form state
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('Professional')
  const [language, setLanguage] = useState('English')
  const [length, setLength] = useState('Medium')
  const [imageCount, setImageCount] = useState('3')
  const [heroImage, setHeroImage] = useState(true)
  const [style, setStyle] = useState('Minimal line art')

  // Generation state
  const [notice, setNotice] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [generationStage, setGenerationStage] = useState('idle') // idle | streaming | images | done
  const [generatedBlog, setGeneratedBlog] = useState('')
  const [generatedImages, setGeneratedImages] = useState([])
  const [activeMeta, setActiveMeta] = useState({
    topic: '',
    tone: 'Professional',
    language: 'English',
    style: 'Minimal line art',
    heroImage: true,
    expectedImageCount: 0,
  })

  // Saved library state
  const [projects, setProjects] = useState(loadStoredProjects)

  const abortControllerRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme)
    } catch {
      // Ignore storage failures
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects))
    } catch {
      // Ignore storage quota issues
    }
  }, [projects])

  function handleNavigate(sectionId, hash) {
    setActiveSection(sectionId)
    const target = document.querySelector(hash)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function handleResetForNew() {
    setTopic('')
    setNotice(null)
    handleNavigate('composer', '#new-blog')
    setTimeout(() => {
      document.getElementById('topic')?.focus()
    }, 250)
  }

  function handleStopGeneration() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
    setGenerationStage('idle')
    setNotice({
      tone: 'info',
      message: 'Generation stopped. Any text streamed so far remains below.',
    })
  }

  function saveProjectSnapshot(content, images, meta) {
    const cleaned = (content || '').trim()
    if (!cleaned) return
    const stats = computeReadStats(cleaned)
    const projectRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: extractBlogTitle(cleaned, meta.topic),
      topic: meta.topic,
      tone: meta.tone,
      length: meta.length,
      language: meta.language,
      style: meta.style,
      content: cleaned,
      images: images || [],
      words: stats.words,
      createdAt: new Date().toISOString(),
    }
    setProjects((prev) => [projectRecord, ...prev].slice(0, 30))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const trimmedTopic = topic.trim()
    if (trimmedTopic.length < 3) {
      setNotice({
        tone: 'error',
        message: 'Please enter at least 3 characters for your blog topic.',
      })
      document.getElementById('topic')?.focus()
      return
    }

    if (trimmedTopic.length > 200) {
      setNotice({
        tone: 'error',
        message: 'Topic must be 200 characters or fewer.',
      })
      document.getElementById('topic')?.focus()
      return
    }

    const totalExpectedImages = Number(imageCount) + (heroImage ? 1 : 0)
    const runMeta = {
      topic: trimmedTopic,
      tone,
      length,
      language,
      style,
      heroImage,
      expectedImageCount: totalExpectedImages,
    }

    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsLoading(true)
    setGenerationStage('streaming')
    setNotice(null)
    setGeneratedBlog('')
    setGeneratedImages([])
    setActiveMeta(runMeta)

    setTimeout(() => {
      document
        .getElementById('article-canvas')
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 120)

    let accumulatedText = ''
    let finalImages = []

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/blogs/generate-stream`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            topic: trimmedTopic,
            tone: tone.toLowerCase(),
            length: length.toLowerCase(),
            language,
            imageCount: Number(imageCount),
            heroImage,
            style,
          }),
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to generate blog.')
      }

      if (!response.body) {
        throw new Error('No response stream received from the server.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        accumulatedText += decoder.decode(value, { stream: true })
        setGeneratedBlog(accumulatedText)
      }

      accumulatedText += decoder.decode()
      setGeneratedBlog(accumulatedText)

      if (totalExpectedImages > 0) {
        setGenerationStage('images')
        setNotice({
          tone: 'info',
          message: `Article draft complete. Creating ${totalExpectedImages} ${
            totalExpectedImages === 1 ? 'visual' : 'visuals'
          }...`,
        })

        try {
          const imageResponse = await fetch(
            `${API_BASE_URL}/api/blogs/generate-images`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              signal: controller.signal,
              body: JSON.stringify({
                topic: trimmedTopic,
                imageCount: Number(imageCount),
                heroImage,
                style,
              }),
            }
          )

          if (!imageResponse.ok) {
            throw new Error('Image service returned an error.')
          }

          const imageData = await imageResponse.json()
          finalImages = Array.isArray(imageData.images) ? imageData.images : []
          setGeneratedImages(finalImages)
          setNotice({
            tone: 'success',
            message: 'Story and illustrations are ready and saved to your library.',
          })
        } catch (imageError) {
          if (imageError.name === 'AbortError') return
          setNotice({
            tone: 'error',
            message: `Article generated, but visuals could not be created: ${imageError.message}`,
          })
        }
      } else {
        setNotice({
          tone: 'success',
          message: 'Story generated and saved to your library.',
        })
      }

      setGenerationStage('done')
      saveProjectSnapshot(accumulatedText, finalImages, runMeta)
    } catch (error) {
      if (error.name === 'AbortError') return
      setGenerationStage('idle')
      setNotice({
        tone: 'error',
        message:
          error.message || 'Unable to reach the AI Blog Studio backend.',
      })
    } finally {
      abortControllerRef.current = null
      setIsLoading(false)
    }
  }

  function handleOpenProject(project) {
    setGeneratedBlog(project.content)
    setGeneratedImages(project.images || [])
    setActiveMeta({
      topic: project.topic,
      tone: project.tone,
      language: project.language,
      style: project.style || 'Minimal line art',
      heroImage: (project.images || []).length > 0,
      expectedImageCount: (project.images || []).length,
    })
    setGenerationStage('done')
    setTimeout(() => {
      document
        .getElementById('article-canvas')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
  }

  function handleDeleteProject(projectId) {
    setProjects((prev) => prev.filter((item) => item.id !== projectId))
  }

  // Live aggregated metrics
  const totalSavedWords = projects.reduce((sum, p) => sum + (p.words || 0), 0)
  const activeDraftWords =
    generationStage === 'streaming' || generationStage === 'images'
      ? computeReadStats(generatedBlog).words
      : 0
  const totalWords = totalSavedWords + activeDraftWords
  const totalImages =
    projects.reduce((sum, p) => sum + (p.images?.length || 0), 0) +
    (generationStage === 'images' ? generatedImages.length : 0)

  const workflowSteps = [
    {
      num: '01',
      title: 'Frame your brief',
      desc: 'Define the topic, voice, language, and illustration style.',
      active: generationStage === 'idle',
      completed: generationStage !== 'idle' && Boolean(topic.trim()),
    },
    {
      num: '02',
      title: 'Stream the story',
      desc: 'Structured headings, narrative flow, and clean Markdown.',
      active: generationStage === 'streaming',
      completed: generationStage === 'images' || generationStage === 'done',
    },
    {
      num: '03',
      title: 'Render visuals & export',
      desc: 'Custom cover art, inline figures, and one-click .md export.',
      active: generationStage === 'images',
      completed: generationStage === 'done',
    },
  ]

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <StudioSidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        projectCount={projects.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card text-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Workspace</span>
              <span className="text-muted-foreground/50">/</span>
              <span className="font-semibold text-foreground capitalize">
                {activeSection}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 rounded-full',
                  isLoading
                    ? 'bg-brand animate-pulse'
                    : 'bg-success'
                )}
              />
              <span>
                {isLoading
                  ? generationStage === 'images'
                    ? 'Rendering visuals'
                    : 'Streaming text'
                  : 'Studio ready'}
              </span>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>

            <Button variant="primary" size="sm" onClick={handleResetForNew}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New Story</span>
            </Button>
          </div>
        </header>

        {/* Main Studio Content */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-8 sm:px-8 lg:py-10">
          {/* Editorial Hero Header */}
          <section
            id="studio"
            className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-card px-6 py-8 shadow-xs sm:px-10 sm:py-10"
          >
            <div
              aria-hidden="true"
              className="editorial-grid-bg pointer-events-none absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_75%)]"
            />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <Badge variant="brand" className="mb-4">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Editorial AI Workspace
                </Badge>

                <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
                  Good ideas deserve{' '}
                  <span className="italic text-brand">great stories.</span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  Turn a rough note into a structured, illustrated article.
                  Stream clean Markdown in real time and pair it with bespoke
                  editorial visuals.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => handleNavigate('composer', '#new-blog')}
                >
                  Start composing
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </section>

          {/* Metrics Strip */}
          <section
            aria-label="Workspace statistics"
            className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <Card className="p-5 transition-transform duration-150 hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Saved Stories
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 font-serif text-3xl font-medium tracking-tight text-foreground">
                {projects.length}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Articles archived in your library
              </p>
            </Card>

            <Card className="p-5 transition-transform duration-150 hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Words Drafted
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent-soft-foreground">
                  <Feather className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 font-serif text-3xl font-medium tracking-tight text-foreground">
                {totalWords.toLocaleString()}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Across saved and active drafts
              </p>
            </Card>

            <Card className="p-5 transition-transform duration-150 hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Visuals Created
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-success-soft text-success">
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 font-serif text-3xl font-medium tracking-tight text-foreground">
                {totalImages}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Hero covers &amp; inline illustrations
              </p>
            </Card>
          </section>

          {/* Main Composer + Editorial Process Sidebar */}
          <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_350px]">
            <BriefForm
              topic={topic}
              onTopicChange={setTopic}
              tone={tone}
              onToneChange={setTone}
              language={language}
              onLanguageChange={setLanguage}
              length={length}
              onLengthChange={setLength}
              imageCount={imageCount}
              onImageCountChange={setImageCount}
              heroImage={heroImage}
              onHeroImageChange={setHeroImage}
              style={style}
              onStyleChange={setStyle}
              isLoading={isLoading}
              generationStage={generationStage}
              notice={notice}
              onSubmit={handleSubmit}
              onStop={handleStopGeneration}
            />

            <aside className="flex flex-col gap-5 xl:sticky xl:top-24">
              <Card>
                <CardContent className="p-6">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
                    The Process
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-medium text-foreground">
                    From spark to publication
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Live progress updates here as your story takes shape.
                  </p>

                  <ol className="mt-6 space-y-5">
                    {workflowSteps.map((step, index) => (
                      <li key={step.num} className="relative flex gap-3.5">
                        {index < workflowSteps.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="absolute top-9 left-4 h-6 w-px bg-border"
                          />
                        )}
                        <div
                          className={cn(
                            'grid h-8 w-8 shrink-0 place-items-center rounded-xl border font-mono text-[11px] font-bold transition-colors',
                            step.completed
                              ? 'border-success/40 bg-success-soft text-success'
                              : step.active
                                ? 'border-brand/50 bg-brand-soft text-brand'
                                : 'border-border bg-muted/50 text-muted-foreground'
                          )}
                        >
                          {step.completed ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            step.num
                          )}
                        </div>
                        <div className="pt-0.5">
                          <h3 className="text-xs font-bold text-foreground">
                            {step.title}
                          </h3>
                          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                            {step.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <div className="relative overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-brand/30 blur-2xl"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">
                  Editorial Principle
                </span>
                <h3 className="mt-2 font-serif text-2xl font-medium leading-snug">
                  Start messy.{' '}
                  <span className="italic text-primary-foreground/80">
                    Shape clarity.
                  </span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-primary-foreground/75">
                  A specific angle beats a broad prompt. Try naming who the
                  reader is or the single takeaway you want them to remember.
                </p>
              </div>
            </aside>
          </section>

          {/* Live Article & Visuals Canvas */}
          <ArticleCanvas
            topic={activeMeta.topic}
            tone={activeMeta.tone}
            language={activeMeta.language}
            style={activeMeta.style}
            blogContent={generatedBlog}
            images={generatedImages}
            hasHeroImage={activeMeta.heroImage}
            expectedImageCount={activeMeta.expectedImageCount}
            isLoading={isLoading}
            generationStage={generationStage}
          />

          {/* Saved Stories Library */}
          <ProjectsLibrary
            projects={projects}
            onOpenProject={handleOpenProject}
            onDeleteProject={handleDeleteProject}
            onStartNew={handleResetForNew}
          />

          <footer className="mt-14 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">
              AI Blog Studio
            </span>
            <span>Crafted for ideas worth reading.</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
