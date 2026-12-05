import { clsx } from 'clsx'
import JSZip from 'jszip'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function extractBlogTitle(markdown, fallback = 'Untitled Story') {
  if (!markdown) return fallback
  const lines = markdown.split('\n')
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue
    const headingMatch = line.match(/^#{1,3}\s+(.+)$/)
    if (headingMatch) {
      return headingMatch[1].replace(/[*_`]/g, '').trim()
    }
    if (line.length <= 120) {
      return line.replace(/[*_`]/g, '').trim()
    }
    break
  }
  return fallback
}

export function computeReadStats(text) {
  const cleaned = (text || '').trim()
  if (!cleaned) {
    return { words: 0, minutes: 0, characters: 0 }
  }
  const words = cleaned.split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 210))
  return { words, minutes, characters: cleaned.length }
}

export function formatRelativeDate(isoString) {
  if (!isoString) return ''
  try {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)
  } catch {
    return ''
  }
}

export function stripMarkdownForCopy(markdown) {
  return (markdown || '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
}

export function slugifyTitle(title, fallback = 'blog-article') {
  const slug = (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || fallback
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadMarkdownFile(title, content) {
  if (!content) return
  const slug = slugifyTitle(title)
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  triggerBlobDownload(blob, `${slug}.md`)
}

/**
 * Downloads a ZIP archive containing the blog .md file (with relative image links)
 * and all generated images under `images/`, or falls back to a .md file if no images exist.
 */
export async function downloadBlogBundle({
  title,
  content,
  images = [],
  hasHeroImage = false,
}) {
  if (!content) return { downloadedImages: 0, skippedImages: 0 }

  const slug = slugifyTitle(title)
  const imageList = Array.isArray(images) ? images : []

  if (imageList.length === 0) {
    downloadMarkdownFile(title, content)
    return { downloadedImages: 0, skippedImages: 0 }
  }

  const zip = new JSZip()
  const imagesFolder = zip.folder('images')
  const savedRefs = []
  let skippedImages = 0

  await Promise.all(
    imageList.map(async (imageUrl, index) => {
      const isHero = hasHeroImage && index === 0
      const figureNum = hasHeroImage ? index : index + 1
      const extMatch = imageUrl.match(/\.([a-z0-9]+)(?:\?.*)?$/i)
      const ext = extMatch ? extMatch[1].toLowerCase() : 'png'
      const filename = isHero ? `hero.${ext}` : `figure-${figureNum}.${ext}`

      try {
        const response = await fetch(`${API_BASE_URL}${imageUrl}`)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const blob = await response.blob()
        imagesFolder.file(filename, blob)
        savedRefs.push({
          index,
          isHero,
          figureNum,
          path: `./images/${filename}`,
        })
      } catch {
        skippedImages += 1
      }
    })
  )

  savedRefs.sort((a, b) => a.index - b.index)

  let markdownForBundle = content.trim()
  const heroRef = savedRefs.find((item) => item.isHero)
  const inlineRefs = savedRefs.filter((item) => !item.isHero)

  if (heroRef) {
    const heroMarkdown = `![Hero cover](./images/${heroRef.path.split('/').pop()})`
    const h1Match = markdownForBundle.match(/^#\s+.+$/m)
    if (h1Match) {
      const insertPos = h1Match.index + h1Match[0].length
      markdownForBundle = `${markdownForBundle.slice(0, insertPos)}\n\n${heroMarkdown}${markdownForBundle.slice(insertPos)}`
    } else {
      markdownForBundle = `${heroMarkdown}\n\n${markdownForBundle}`
    }
  }

  if (inlineRefs.length > 0) {
    const galleryBlock = inlineRefs
      .map((ref) => `![Figure ${ref.figureNum}](${ref.path})`)
      .join('\n\n')
    markdownForBundle = `${markdownForBundle}\n\n---\n\n## Illustrations\n\n${galleryBlock}\n`
  } else {
    markdownForBundle = `${markdownForBundle}\n`
  }

  zip.file(`${slug}.md`, markdownForBundle)
  const archiveBlob = await zip.generateAsync({ type: 'blob' })
  triggerBlobDownload(archiveBlob, `${slug}.zip`)

  return {
    downloadedImages: savedRefs.length,
    skippedImages,
  }
}
