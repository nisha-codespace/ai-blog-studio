# AI Blog Studio

**AI Blog Studio** is a full-stack creative workspace for turning a short topic or rough idea into a structured, illustrated blog post. It streams clean Markdown articles in real time using Google Gemini, generates matching hero covers and inline illustrations with Cloudflare Workers AI (`flux-1-schnell`), and lets you read, archive, and export complete blog bundles (`.md` + images) directly from the browser.

---

## Key Features

- **Real-Time Streaming Drafts**: Streams structured Markdown articles (title, introduction, 3–5 sections, conclusion) word by word from FastAPI to the React reader.
- **Customizable Editorial Brief**: Configure topic (3–200 chars), writing tone (`Professional`, `Casual`, `Educational`), length (`Short`, `Medium`, `Long`), language (`English`, `Hindi`, `Hinglish`), and visual art direction (`Minimal line art`, `Flat illustration`, `Photographic`).
- **AI Visuals & Hero Cover**: Generates 0–8 inline illustrations plus an optional wide hero banner saved locally and served via FastAPI static files.
- **Editorial Reader & Markdown Toggle**: Live word count and reading-time estimate, formatted reader view, raw Markdown view, and an Escape-accessible image lightbox.
- **One-Click Bundle Download**: Export just the `.md` file or click **Download Blog** to package `<slug>.md` (with relative `./images/...` links) and all generated PNGs into a single `.zip` archive.
- **Local Stories Library & Theme Support**: Automatically saves generated articles in `localStorage` with search, quick reopen, copy, download, and light/dark mode support.

---

## Technical Architecture

```mermaid
flowchart TD
    User["User Browser (React + Vite)"]

    subgraph Frontend["Frontend - localhost:5173"]
        direction TB
        UI["BriefForm / ArticleCanvas / Library"]
        Store["localStorage (Saved Stories & Theme)"]
        Zip["JSZip Bundler (.zip / .md)"]
        UI <--> Store
        UI --> Zip
    end

    subgraph Backend["Backend - FastAPI (localhost:8000)"]
        direction TB
        API["/api/blogs Router"]
        BlogSvc["blog_service.py"]
        ImgSvc["image_service.py"]
        Static["/static/generated_images (PNGs)"]
        API --> BlogSvc
        API --> ImgSvc
        ImgSvc -- "Writes UUID.png" --> Static
    end

    subgraph External["External AI Services"]
        direction TB
        Gemini["Google Gemini API (gemini-3.5-flash-lite)"]
        CF["Cloudflare Workers AI (@cf/black-forest-labs/flux-1-schnell)"]
    end

    User --> UI
    UI -- "POST /api/blogs/generate-stream" --> API
    UI -- "POST /api/blogs/generate-images" --> API
    UI <-- "GET /static/generated_images/*.png" --- Static
    BlogSvc -- "Stream text chunks" --> Gemini
    ImgSvc -- "HTTPS POST (Base64 PNG)" --> CF
```

### API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/blogs/generate-stream` | Streams plain-text/Markdown blog content chunks for a given brief. |
| `POST` | `/api/blogs/generate-images` | Generates `imageCount + (1 if heroImage else 0)` PNGs via Cloudflare Workers AI and returns their `/static/generated_images/*.png` paths. |
| `GET` | `/static/generated_images/{file}` | Serves generated PNG files statically. |

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, JSZip, `clsx`, `tailwind-merge`
- **Backend**: Python, FastAPI, Uvicorn, `google-genai`, `httpx`, `python-dotenv`

---

## Project Structure

```text
ai-blog-studio/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── blogs.py            # /api/blogs/generate-stream & /generate-images
│   │   ├── services/
│   │   │   ├── blog_service.py     # Google Gemini streaming client
│   │   │   └── image_service.py    # Cloudflare Workers AI image client
│   │   ├── static/
│   │   │   └── generated_images/   # Saved PNG illustrations
│   │   └── main.py                 # FastAPI app, CORS, StaticFiles mount
│   ├── .env                        # API keys (not committed)
│   └── requirements.txt
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   │   ├── ui/                 # Button, Card, Badge, Switch
    │   │   ├── ArticleCanvas.jsx   # Reader, Markdown toggle, lightbox, bundle download
    │   │   ├── BriefForm.jsx       # Topic, tone, length, style & hero controls
    │   │   ├── MarkdownRenderer.jsx
    │   │   ├── ProjectsLibrary.jsx # Saved stories archive
    │   │   └── StudioSidebar.jsx
    │   ├── lib/
    │   │   └── utils.js            # cn(), read stats, JSZip bundle helper
    │   ├── App.jsx
    │   └── index.css               # Tailwind v4 + light/dark design tokens
    └── package.json
```

---

## Setup Guide

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+

### 1. Get Your API Keys

#### Google Gemini API Key (for blog text generation)
1. Open [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account and click **Get API key** -> **Create API key**.
3. Copy the key for `GEMINI_API_KEY`.

#### Cloudflare Workers AI Credentials (for image generation)
No Workers, Pages, or R2 setup is needed—the backend calls Cloudflare's hosted REST API directly.
1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Copy your **Account ID** from the dashboard URL (`https://dash.cloudflare.com/<ACCOUNT_ID>/...`) or the **Workers & Pages > Overview** sidebar (`CLOUDFLARE_ACCOUNT_ID`).
3. Go to **My Profile > API Tokens** (`https://dash.cloudflare.com/profile/api-tokens`) -> **Create Token** -> **Create Custom Token**.
4. Add permission: **Account** | **Workers AI** | **Edit**, select your account under **Account Resources**, and create the token (`CLOUDFLARE_API_TOKEN`).

### 2. Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and fill in your keys:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY=your_gemini_api_key_here
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id_here
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token_here
```

Start the FastAPI server from the `backend/` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000` (interactive docs at `http://localhost:8000/docs`).

### 3. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

*(Optional)* If your backend runs on a different host or port, set `VITE_API_URL` in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

---

## Useful Frontend Scripts

Run from `frontend/`:

- `npm run dev` — Start Vite development server
- `npm run lint` — Run `oxlint` across frontend source files
- `npm run build` — Build production bundle into `frontend/dist`
- `npm run preview` — Preview the production build locally

---

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
