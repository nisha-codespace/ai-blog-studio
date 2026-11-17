import { useState } from 'react'
import './App.css'

function App() {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('Professional')
  const [language, setLanguage] = useState('English')
  const [length, setLength] = useState('Medium')
  const [imageCount, setImageCount] = useState('3')
  const [heroImage, setHeroImage] = useState(true)
  const [style, setStyle] = useState('Minimal line art')
  const [notice, setNotice] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [generatedBlog, setGeneratedBlog] = useState('')
  const [generatedImages, setGeneratedImages] = useState([])

  async function handleSubmit(event) {
    event.preventDefault()

    if (!topic.trim()) {
      setNotice('Please enter a topic before creating your blog.')
      return
    }

    setIsLoading(true)
    setNotice('')
    setGeneratedBlog('')

    try {
      const response = await fetch(
        'http://localhost:8000/api/blogs/generate-stream',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            topic: topic.trim(),
            tone: tone.toLowerCase(),
            length: length.toLowerCase(),
            language: language,
            imageCount: Number(imageCount),
            heroImage: heroImage,
            style: style,
          }),

        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to generate blog.')
      }

      if (!response.body) {
        throw new Error('No response body received from the server.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let accumulatedText = ''

      while (true) {
        const { value, done } = await reader.read()

        if (done) {
          break
        }

        accumulatedText += decoder.decode(value, { stream: true })
        setGeneratedBlog(accumulatedText)
      }
      console.log('Stream finished successfully')
      accumulatedText += decoder.decode()
      setGeneratedBlog(accumulatedText)

      if (Number(imageCount) > 0 || heroImage) {
        setNotice('Blog generated. Now creating images...')

        try {
          const imageResponse = await fetch(
            'http://localhost:8000/api/blogs/generate-images',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                topic: topic.trim(),
                imageCount: Number(imageCount),
                heroImage: heroImage,
                style: style,
              }),
            }
          )

          if (!imageResponse.ok) {
            throw new Error('Failed to generate images.')
          }

          const imageData = await imageResponse.json()
          setGeneratedImages(imageData.images)

        } catch (imageError) {
          setNotice(
            `Blog generated, but images could not be generated: ${imageError.message}`
          )
        }
      }
    } catch (error) {
      setNotice(error.message || 'Something went wrong while generating the blog.')
    } finally {
      console.log('Finally block executed')
      setIsLoading(false)
    }
  }
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <a className="brand" href="#dashboard">
          <span className="brand-icon">✳</span>
          <span>
            <strong>blogstudio</strong>
            <small>AI CREATIVE WORKSPACE</small>
          </span>
        </a>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          <a className="nav-item active" href="#dashboard">
            <span className="nav-icon">⌂</span>
            Dashboard
          </a>

          <a className="nav-item" href="#new-blog">
            <span className="nav-icon">＋</span>
            Create a blog
          </a>

          <a
            className="nav-item"
            href="#projects"
            onClick={() =>
              setNotice('Your saved blog projects will appear here.')
            }
          >
            <span className="nav-icon">▤</span>
            My projects
          </a>

          <a
            className="nav-item"
            href="#themes"
            onClick={() =>
              setNotice('More theme customization is coming soon.')
            }
          >
            <span className="nav-icon">◈</span>
            Themes
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <h3>Your next great idea starts here.</h3>
            <p>Turn a simple thought into a structured article.</p>
            <a href="#new-blog">Start writing ↗</a>
          </div>

          <div className="profile">
            <div className="avatar">N</div>
            <div className="profile-info">
              <strong>Personal workspace</strong>
              <span>Local development</span>
            </div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot" />
            Development mode
            <div className="top-avatar">N</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-star">✳</span>
                YOUR CREATIVE SPACE
              </div>

              <h1>
                Good ideas deserve
                <br />
                <span>great stories.</span>
              </h1>

              <p className="welcome-description">
                Your next article is just an idea away. Let's make
                something worth reading.
              </p>
            </div>

            <a className="primary-button hero-button" href="#new-blog">
              <span>＋</span> New blog
            </a>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-top">
                <span>YOUR PROJECTS</span>
                <span className="stat-icon purple">▤</span>
              </div>
              <div className="stat-value">0</div>
              <p>Blogs created so far</p>
            </article>

            <article className="stat-card">
              <div className="stat-top">
                <span>IN PROGRESS</span>
                <span className="stat-icon orange">◷</span>
              </div>
              <div className="stat-value">0</div>
              <p>Drafts in progress</p>
            </article>

            <article className="stat-card">
              <div className="stat-top">
                <span>YOUR LIBRARY</span>
                <span className="stat-icon green">▧</span>
              </div>
              <div className="stat-value">0</div>
              <p>Images generated</p>
            </article>
          </section>

          <section className="workspace-grid">
            <article className="creation-card" id="new-blog">
              <div className="card-heading">
                <div>
                  <div className="section-kicker">LET'S GET STARTED</div>
                  <h2>Create something new</h2>
                  <p>Tell us what you want your next blog to be about.</p>
                </div>

                <div className="heading-icon">✎</div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="field-group">
                  <label htmlFor="topic">Blog topic or starting notes</label>

                  <textarea
                    id="topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    placeholder="e.g. How artificial intelligence is changing education..."
                    rows={4}
                    maxLength={100000}
                  />

                  <div className="field-hint">
                    Start with a topic, an outline, or your own notes.
                  </div>
                </div>

                <div className="field-grid">
                  <div className="field-group">
                    <label htmlFor="tone">Writing tone</label>
                    <select
                      id="tone"
                      value={tone}
                      onChange={(event) => setTone(event.target.value)}
                    >
                      <option>Professional</option>
                      <option>Casual</option>
                      <option>Educational</option>
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="language">Language</label>
                    <select
                      id="language"
                      value={language}
                      onChange={(event) => setLanguage(event.target.value)}
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Hinglish</option>
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="length">Article length</label>
                    <select
                      id="length"
                      value={length}
                      onChange={(event) => setLength(event.target.value)}
                    >
                      <option>Short</option>
                      <option>Medium</option>
                      <option>Long</option>
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="imageCount">AI images</label>
                    <select
                      id="imageCount"
                      value={imageCount}
                      onChange={(event) =>
                        setImageCount(event.target.value)
                      }
                    >
                      {Array.from({ length: 9 }, (_, index) => (
                        <option key={index} value={index}>
                          {index} images
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field-group theme-field" id="themes">
                  <label>Visual style</label>

                  <div className="style-options">
                    {[
                      'Minimal line art',
                      'Flat illustration',
                      'Photographic',
                    ].map((option) => (
                      <button
                        className={`style-option ${style === option ? 'selected' : ''
                          }`}
                        type="button"
                        key={option}
                        onClick={() => setStyle(option)}
                      >
                        <span className="style-dot" />
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="toggle-row">
                  <span className="toggle-copy">
                    <strong>Include a hero image</strong>
                    <small>A cover image at the top of your article.</small>
                  </span>

                  <input
                    type="checkbox"
                    checked={heroImage}
                    onChange={(event) =>
                      setHeroImage(event.target.checked)
                    }
                  />

                  <span className="toggle-switch" />
                </label>

                <button
                  className="primary-button submit-button"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Generating...' : 'Generate Blog'}
                  {!isLoading && <span> →</span>}
                </button>

                {notice && (
                  <p className="form-notice" role="status">
                    {notice}
                  </p>
                )}

                <p className="form-footnote">
                  Your ideas stay yours. Generation will be connected next.
                </p>
              </form>

              {generatedImages.length > 0 && (
                <section className="generated-images">
                  <h2>Generated Images</h2>

                  <div className="generated-images-grid">
                    {generatedImages.map((imageUrl, index) => (
                      <img
                        key={imageUrl}
                        src={`http://localhost:8000${imageUrl}`}
                        alt={`AI-generated illustration ${index + 1} about ${topic}`}
                      />
                    ))}
                  </div>
                </section>
              )}
              {generatedBlog && (
                <section className="generated-blog">
                  <h2>Generated Blog</h2>
                  <div className="generated-blog-content">
                    {generatedBlog}
                  </div>
                </section>
              )}
            </article>

            <aside className="right-column">
              <article className="workflow-card">
                <div className="section-kicker">THE PROCESS</div>
                <h2>From idea to article</h2>
                <p className="workflow-intro">
                  A simple workflow for turning your thoughts into
                  something publishable.
                </p>

                <div className="workflow-step">
                  <div className="step-number">01</div>
                  <div>
                    <h3>Share your idea</h3>
                    <p>Choose a topic, tone, and direction.</p>
                  </div>
                </div>

                <div className="step-connector" />

                <div className="workflow-step">
                  <div className="step-number">02</div>
                  <div>
                    <h3>Build the story</h3>
                    <p>Plan the structure and develop your content.</p>
                  </div>
                </div>

                <div className="step-connector" />

                <div className="workflow-step">
                  <div className="step-number">03</div>
                  <div>
                    <h3>Make it yours</h3>
                    <p>Edit, add visuals, and prepare to export.</p>
                  </div>
                </div>

                <div className="workflow-footer">
                  <span className="live-dot" />
                  Your creative workspace is ready
                </div>
              </article>

              <article className="tip-card">
                <div className="tip-decoration">✳</div>
                <div className="section-kicker">A LITTLE INSPIRATION</div>
                <h2>Start messy. Make it meaningful.</h2>
                <p>
                  You don't need a perfect first draft. You just need
                  somewhere to begin.
                </p>
              </article>
            </aside>
          </section>

          <section className="projects-section" id="projects">
            <div className="projects-heading">
              <div>
                <div className="section-kicker">YOUR LIBRARY</div>
                <h2>Recent projects</h2>
              </div>

              <span className="project-count">0 projects</span>
            </div>

            <div className="empty-projects">
              <div className="empty-icon">▤</div>
              <h3>Your story starts here</h3>
              <p>
                Your saved blogs will appear here once we connect the
                project to the backend.
              </p>
              <a href="#new-blog">Create your first blog →</a>
            </div>
          </section>

          <footer className="page-footer">
            <span>AI BLOG STUDIO</span>
            <span>Built for ideas that deserve to be shared.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
