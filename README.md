<!-- Implementation: repository overview, archived status notice, tool summaries, layout, and local setup instructions for AiTools. -->
# AiTools

> [!WARNING]
> **ARCHIVED — NO LONGER MAINTAINED**
>
> These were early experiments—small API wrappers and quick prototypes from when I was first tinkering with LLM integrations. This repository is permanently frozen and will not receive further updates. I have moved on to engineering far more complex, deeper systems that completely outclass everything here; this stays up strictly as an artifact of the early days.
>
> You can check my latest projects on [GitHub](https://github.com/its-sorakun?tab=repositories) — might be related to AI, might not.

A collection of five small AI web tools built as early experiments around OpenAI, Google Gemini, AssemblyAI, and Flask.

## Tools

| Tool | Stack | Model(s) | Entry Point | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **FoodScanner** | Flask, Flask-RESTX, BeautifulSoup, ZXing | `gpt-4o-mini` | `foodscanner/foodscan.py` | Port `5000`; serves UI at `/` and Swagger at `/api/docs` |
| **WebSummary** | Flask, Flask-RESTX, BeautifulSoup | `gpt-4o` | `WebSummary/websummary.py` | Port `5001`; API + Swagger at `/api/docs`, static UI in `WebSummary/templates/` |
| **VideoSum** | Flask, Flask-RESTX, `yt-dlp`, `moviepy`, AssemblyAI | AssemblyAI + `gpt-4o` | `videosum/vdsum.py` | Port `5100`; API + Swagger at `/api/docs`, static UI in `videosum/templates/` |
| **AIWeather** | Client-side HTML/CSS/JS | `gemini-2.0-flash` | `AiWeather/javascript/AiWeather.html` | Uses OpenWeatherMap + AQICN + Gemini |
| **AI Journal** | Client-side HTML/CSS/JS, `localStorage` | `gemini-2.0-flash` | `todolist/list.html` | Stores notes locally and summarizes drafts with Gemini |
| **Index Hub** | Static HTML/CSS/JS | — | `index/other-links.html` | Launcher linking to all five apps |

## How Each Tool Works

- **FoodScanner (`foodscanner/`)**: Scans barcodes from the browser camera via `@zxing/library`, scrapes product details from OpenFoodFacts, and sends them to `gpt-4o-mini` for a nutritional breakdown (`POST /api/scan` or `POST /scan`). Includes `foodscanner.bat` and `ngrok.exe` for HTTPS camera testing on mobile.
- **WebSummary (`WebSummary/`)**: Fetches a target webpage, extracts `<p>` text with BeautifulSoup, and summarizes it with `gpt-4o` (`GET`/`POST /api/summary` or `GET /submit/?query=...`).
- **VideoSum (`videosum/`)**: Downloads a YouTube video via `yt-dlp`, extracts `.wav` audio with `moviepy`, transcribes it with AssemblyAI, summarizes the transcript with `gpt-4o`, and appends the output to `videosum/output.txt` (`GET`/`POST /api/video` or `GET /submit/?query=...`). Use `videosum/del.bat` to clear downloaded media in `videosum/videos/`.
- **AIWeather (`AiWeather/javascript/`)**: Looks up weather (OpenWeatherMap) and AQI (AQICN) by city name or browser geolocation, then passes the snapshot into `gemini-2.0-flash` to answer questions.
- **AI Journal (`todolist/`)**: Saves titled journal entries in `localStorage` (`journalEntries`) and uses `gemini-2.0-flash` to condense draft text into note lines.

## Repository Structure

```text
AiTools/
├── AiWeather/javascript/   # Static weather + AQI + Gemini frontend
├── WebSummary/             # Flask API (port 5001) + static frontend templates
├── foodscanner/            # Flask app + UI (port 5000) + ngrok helper
├── index/                  # Launcher page linking all tools
├── todolist/               # Static AI journal frontend
├── videosum/               # Flask API (port 5100) + static frontend templates
├── requirements.txt        # Python dependencies
├── .env                    # Backend API keys (gitignored)
└── env-config.js           # Client-side API keys on window.ENV (gitignored)
```

## Setup

### 1. Python dependencies
```bash
git clone https://github.com/its-sorakun/AiTools.git
cd AiTools
pip install -r requirements.txt
```

`VideoSum` also requires `ffmpeg` on `PATH` for `yt-dlp` / `moviepy` audio handling.

### 2. Environment configuration

Create `.env` in the repository root for the Python backends:

```env
OPENAI_API_KEY=your_openai_api_key
ASSEMBLYAI_API_KEY=your_assemblyai_api_key
```

Create `env-config.js` in the repository root for the browser-only apps (`AIWeather` and `AI Journal`):

```js
window.ENV = {
  OPENWEATHER_API_KEY: "your_openweather_api_key",
  AQICN_API_KEY: "your_aqicn_api_key",
  GEMINI_API_KEY: "your_gemini_api_key"
};
```

### 3. Running locally

Start any Flask backend you need:

```bash
python foodscanner/foodscan.py    # http://127.0.0.1:5000
python WebSummary/websummary.py   # http://127.0.0.1:5001
python videosum/vdsum.py          # http://127.0.0.1:5100
```

Serve the repository root over HTTP for the static frontends (`index/`, `AIWeather`, `todolist`, and the `WebSummary`/`VideoSum` HTML pages), since browsers block ES module imports over `file://`:

```bash
python -m http.server 5500
```

Then open `http://127.0.0.1:5500/index/other-links.html`.
