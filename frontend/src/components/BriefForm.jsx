import {
  AlertCircle,
  ArrowRight,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  PenLine,
  Square,
  Sparkles,
} from 'lucide-react'
import { cn } from '../lib/utils'
import { Button } from './ui/Button'
import { Card, CardContent } from './ui/Card'
import { Switch } from './ui/Switch'

const TONE_OPTIONS = [
  { value: 'Professional', desc: 'Clear & authoritative' },
  { value: 'Casual', desc: 'Warm & conversational' },
  { value: 'Educational', desc: 'Structured & insightful' },
]

const LENGTH_OPTIONS = [
  { value: 'Short', hint: '~400 words' },
  { value: 'Medium', hint: '~750 words' },
  { value: 'Long', hint: '~1250 words' },
]

const STYLE_OPTIONS = [
  {
    value: 'Minimal line art',
    subtitle: 'Crisp editorial ink',
    preview: (
      <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
        <rect width="64" height="40" rx="6" className="fill-muted/70" />
        <path
          d="M12 28C18 16 26 12 33 20C39 27 46 23 52 13"
          className="stroke-foreground"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="44" cy="12" r="3.5" className="stroke-brand" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    value: 'Flat illustration',
    subtitle: 'Bold geometric shapes',
    preview: (
      <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
        <rect width="64" height="40" rx="6" className="fill-brand-soft" />
        <circle cx="22" cy="20" r="9" className="fill-brand/80" />
        <rect x="33" y="11" width="18" height="18" rx="4" className="fill-accent/80" />
      </svg>
    ),
  },
  {
    value: 'Photographic',
    subtitle: 'Natural lens depth',
    preview: (
      <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="photoGrad" x1="0" y1="0" x2="64" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#334155" />
            <stop offset="1" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect width="64" height="40" rx="6" fill="url(#photoGrad)" />
        <path d="M8 34L24 19L36 28L46 16L56 34H8Z" fill="#64748b" fillOpacity="0.65" />
        <circle cx="44" cy="12" r="4" fill="#fde68a" fillOpacity="0.9" />
      </svg>
    ),
  },
]

const PROMPT_SUGGESTIONS = [
  'How design systems help small teams ship twice as fast',
  'The quiet craft of writing clear technical documentation',
  'Why slow software feels better than feature-bloated apps',
]

export function BriefForm({
  topic,
  onTopicChange,
  tone,
  onToneChange,
  language,
  onLanguageChange,
  length,
  onLengthChange,
  imageCount,
  onImageCountChange,
  heroImage,
  onHeroImageChange,
  style,
  onStyleChange,
  isLoading,
  generationStage,
  notice,
  onSubmit,
  onStop,
}) {
  const trimmedLen = topic.trim().length
  const isOverLimit = topic.length > 200
  const isTooShort = trimmedLen > 0 && trimmedLen < 3

  return (
    <Card id="new-blog" className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-border bg-muted/25 px-6 py-5">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
            Editorial Brief
          </span>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-foreground">
            Compose a new story
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Set your angle, voice, and visual direction—your draft streams live.
          </p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-brand shadow-xs">
          <PenLine className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      </div>

      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
          {/* Topic input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="topic"
                className="text-xs font-bold uppercase tracking-wider text-foreground"
              >
                Topic or headline angle
              </label>
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  isOverLimit
                    ? 'font-semibold text-destructive'
                    : 'text-muted-foreground'
                )}
              >
                {topic.length} / 200
              </span>
            </div>

            <textarea
              id="topic"
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              placeholder="e.g. How artificial intelligence is changing personalized education..."
              rows={3}
              maxLength={220}
              aria-describedby="topic-hint"
              aria-invalid={isOverLimit || isTooShort ? 'true' : undefined}
              className={cn(
                'w-full resize-y rounded-xl border bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 transition-colors focus:outline-none focus:ring-2 focus:ring-brand/25',
                isOverLimit || isTooShort
                  ? 'border-destructive focus:border-destructive'
                  : 'border-input focus:border-brand'
              )}
            />

            <div
              id="topic-hint"
              className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted-foreground"
            >
              <span>
                {isOverLimit
                  ? 'Keep topic within 200 characters for the generator.'
                  : isTooShort
                    ? 'Enter at least 3 characters to start.'
                    : 'Try a clear topic or pick a starter below:'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {PROMPT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onTopicChange(suggestion)}
                  className="rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:bg-brand-soft/60 hover:text-foreground"
                >
                  + {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Tone & Length segmented controls */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                Writing tone
              </span>
              <div
                role="radiogroup"
                aria-label="Writing tone"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-muted/40 p-1"
              >
                {TONE_OPTIONS.map((option) => {
                  const selected = tone === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onToneChange(option.value)}
                      title={option.desc}
                      className={cn(
                        'rounded-lg px-2 py-2 text-xs font-semibold transition-all',
                        selected
                          ? 'bg-card text-foreground shadow-xs ring-1 ring-border'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {option.value}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                Article length
              </span>
              <div
                role="radiogroup"
                aria-label="Article length"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-muted/40 p-1"
              >
                {LENGTH_OPTIONS.map((option) => {
                  const selected = length === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onLengthChange(option.value)}
                      className={cn(
                        'flex flex-col items-center rounded-lg px-2 py-1.5 transition-all',
                        selected
                          ? 'bg-card text-foreground shadow-xs ring-1 ring-border'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <span className="text-xs font-semibold leading-tight">
                        {option.value}
                      </span>
                      <span className="font-mono text-[9.5px] text-muted-foreground">
                        {option.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Language & Image Count */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="language"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground"
              >
                <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                Language
              </label>
              <select
                id="language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="imageCount"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground"
              >
                <Layers className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                Inline AI visuals
              </label>
              <select
                id="imageCount"
                value={imageCount}
                onChange={(e) => onImageCountChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              >
                {Array.from({ length: 9 }, (_, index) => (
                  <option key={index} value={String(index)}>
                    {index === 0
                      ? '0 visuals (text only)'
                      : index === 1
                        ? '1 illustration'
                        : `${index} illustrations`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Visual Style Picker */}
          <div id="visual-styles" className="flex flex-col gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Visual art direction
            </span>
            <div
              role="radiogroup"
              aria-label="Visual art direction"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
            >
              {STYLE_OPTIONS.map((option) => {
                const selected = style === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onStyleChange(option.value)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all',
                      selected
                        ? 'border-brand bg-brand-soft/60 ring-1 ring-brand/40'
                        : 'border-border bg-background hover:border-brand/40 hover:bg-muted/40'
                    )}
                  >
                    {option.preview}
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-foreground">
                        {option.value}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {option.subtitle}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Hero Image Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/35 px-4 py-3.5">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-card border border-border text-brand">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <label
                  htmlFor="hero-image-switch"
                  id="hero-image-label"
                  className="block text-xs font-bold text-foreground cursor-pointer"
                >
                  Include a hero cover image
                </label>
                <p className="text-[11.5px] text-muted-foreground">
                  Generates a wide banner illustration at the top of your post.
                </p>
              </div>
            </div>
            <Switch
              id="hero-image-switch"
              checked={heroImage}
              onCheckedChange={onHeroImageChange}
              aria-labelledby="hero-image-label"
            />
          </div>

          {/* Submit / Stop controls */}
          <div className="flex flex-col gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <Button
                type="submit"
                size="lg"
                variant="primary"
                disabled={isLoading || isOverLimit}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>
                      {generationStage === 'images'
                        ? 'Illustrating visuals...'
                        : 'Streaming article...'}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Generate Blog</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>

              {isLoading && (
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={onStop}
                  aria-label="Stop generation"
                >
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </Button>
              )}
            </div>

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className={cn(
                  'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed',
                  notice.tone === 'error'
                    ? 'border-destructive/30 bg-destructive/10 text-destructive'
                    : notice.tone === 'success'
                      ? 'border-success/30 bg-success-soft text-success'
                      : 'border-brand/25 bg-brand-soft/60 text-brand-soft-foreground'
                )}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice.message}</span>
              </div>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
