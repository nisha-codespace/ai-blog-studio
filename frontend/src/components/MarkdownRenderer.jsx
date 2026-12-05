import { Fragment } from 'react'

function renderInline(text) {
  if (!text) return null
  const tokens = []
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let lastIndex = 0
  let match

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={match.index} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={match.index} className="italic">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={match.index}
          className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (linkMatch) {
        const [, label, href] = linkMatch
        const safeHref = /^https?:\/\//i.test(href) ? href : '#'
        tokens.push(
          <a
            key={match.index}
            href={safeHref}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
          >
            {label}
          </a>
        )
      } else {
        tokens.push(token)
      }
    }
    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex))
  }

  return tokens.map((part, idx) => <Fragment key={idx}>{part}</Fragment>)
}

export function MarkdownRenderer({ content, isStreaming = false }) {
  if (!content) return null

  const lines = content.split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-5 overflow-x-auto rounded-xl border border-border bg-muted/70 p-4 font-mono text-xs leading-relaxed text-foreground"
          data-lang={lang || undefined}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      )
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-8 border-border" />)
      i += 1
      continue
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const headingText = headingMatch[2]
      if (level === 1) {
        blocks.push(
          <h1
            key={`h1-${i}`}
            className="mb-5 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl sm:leading-[1.15]"
          >
            {renderInline(headingText)}
          </h1>
        )
      } else if (level === 2) {
        blocks.push(
          <h2
            key={`h2-${i}`}
            className="mt-9 mb-3 font-serif text-2xl font-medium tracking-tight text-foreground"
          >
            {renderInline(headingText)}
          </h2>
        )
      } else if (level === 3) {
        blocks.push(
          <h3
            key={`h3-${i}`}
            className="mt-6 mb-2 text-lg font-bold tracking-tight text-foreground"
          >
            {renderInline(headingText)}
          </h3>
        )
      } else {
        blocks.push(
          <h4
            key={`h4-${i}`}
            className="mt-5 mb-2 text-base font-semibold text-foreground"
          >
            {renderInline(headingText)}
          </h4>
        )
      }
      i += 1
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className="my-6 border-l-2 border-brand/70 pl-4 font-serif text-lg italic leading-relaxed text-muted-foreground"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      )
      continue
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''))
        i += 1
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-4 space-y-2 pl-5 text-[15.5px] leading-7 text-foreground/90 list-disc marker:text-brand"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-4 space-y-2 pl-5 text-[15.5px] leading-7 text-foreground/90 list-decimal marker:font-mono marker:text-xs marker:font-semibold marker:text-brand"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      )
      continue
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s+|```|>|[-*+]\s+|\d+\.\s+|(-{3,}|\*{3,}|_{3,})$)/.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="my-4 text-[15.5px] leading-[1.82] text-foreground/88"
      >
        {renderInline(paraLines.join(' '))}
      </p>
    )
  }

  return (
    <div className="max-w-[68ch]">
      {blocks}
      {isStreaming && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 rounded-xs bg-brand animate-pulse"
        />
      )}
    </div>
  )
}
