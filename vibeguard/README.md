# ⛨ VibeGuard

**AI security scanner for vibe-coded and AI-generated code.**

VibeGuard scans for the 10 vulnerability patterns that Cursor, Copilot, Claude Code, and Devin consistently introduce — the ones traditional SAST tools weren't built to catch.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Claude](https://img.shields.io/badge/Powered%20by-Claude-blueviolet)
![License](https://img.shields.io/badge/License-MIT-green)

---

## What It Scans For

| # | Pattern | Why AI Generates It |
|---|---------|-------------------|
| 1 | **Hardcoded Secrets** | AI produces working code, complete with real-looking API keys |
| 2 | **Hallucinated Dependencies** | AI invents plausible-sounding library names |
| 3 | **Prompt Injection Vectors** | AI passes user input directly into LLM prompts |
| 4 | **Missing Auth / Over-Permissioned APIs** | AI skips middleware and access control |
| 5 | **Unsafe Deserialization** | AI uses eval(), pickle, YAML.load on user data |
| 6 | **Silent Error Handling** | AI writes the happy path and swallows exceptions |
| 7 | **SQL / NoSQL Injection** | AI concatenates strings into queries |
| 8 | **Secrets in Code** | AI puts connection strings inline |
| 9 | **No Input Validation** | AI rarely adds validation unless explicitly asked |
| 10 | **Insecure Randomness** | AI uses Math.random() for tokens and passwords |

---

## Quick Start

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Local Development

```bash
# Clone the repo
git clone https://github.com/yourusername/vibeguard.git
cd vibeguard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploy to Vercel (Recommended)

The fastest path to production:

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Add the environment variable:
   - `ANTHROPIC_API_KEY` = your Anthropic API key
4. Click **Deploy**

That's it. Vercel auto-detects Next.js and handles everything.

### Other Platforms

**Railway:**
```bash
railway init
railway add
railway variables set ANTHROPIC_API_KEY=sk-ant-xxx
railway up
```

**Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Architecture

```
vibeguard/
├── src/
│   ├── app/
│   │   ├── layout.js           # Root layout + metadata
│   │   ├── page.js             # Landing page
│   │   ├── globals.css         # Tailwind + custom styles
│   │   ├── scan/
│   │   │   └── page.js         # Scanner UI (client component)
│   │   └── api/
│   │       └── scan/
│   │           └── route.js    # POST /api/scan — proxies to Claude
│   ├── components/
│   │   ├── FindingCard.js      # Expandable vulnerability card
│   │   └── RiskGauge.js        # Circular risk score SVG
│   └── lib/
│       └── scanner.js          # System prompt, constants, example code
├── .env.example
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json
├── package.json
└── README.md
```

### Data Flow

```
Browser                    Server                     Anthropic
  │                          │                            │
  │ POST /api/scan {code}    │                            │
  │ ─────────────────────>   │                            │
  │                          │ Claude API (system prompt   │
  │                          │ + user code)                │
  │                          │ ──────────────────────────> │
  │                          │                            │
  │                          │ <── JSON findings ───────  │
  │                          │                            │
  │ <── { results, usage }   │                            │
  │                          │                            │
```

**Key design decisions:**
- API key stays **server-side** — never exposed to the browser
- Rate limiting (10 req/min per IP) to prevent abuse
- Code input capped at 50,000 characters
- Errors are sanitised before reaching the client

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | — | Your Anthropic API key |
| `RATE_LIMIT_RPM` | ❌ | `10` | Max scan requests per minute per IP |

---

## Extending VibeGuard

### Add new vulnerability patterns

Edit `src/lib/scanner.js` — add patterns to the `SYSTEM_PROMPT`. The model will scan for them automatically.

### Add a CI/CD integration

The `/api/scan` endpoint accepts any POST with a `{ code }` body. Wire it into a GitHub Action:

```yaml
# .github/workflows/vibeguard.yml
name: VibeGuard Scan
on: [pull_request]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Scan changed files
        run: |
          for file in $(git diff --name-only HEAD~1 -- '*.js' '*.ts' '*.py'); do
            curl -s -X POST https://your-vibeguard.vercel.app/api/scan \
              -H "Content-Type: application/json" \
              -d "{\"code\": $(jq -Rs . < $file)}" | jq .
          done
```

### Add a VS Code extension

The API is stateless and simple — a VS Code extension would call `/api/scan` with the active file contents and render findings as diagnostics. See the [VS Code Extension API](https://code.visualstudio.com/api) to get started.

---

## Roadmap

- [ ] VS Code extension
- [ ] GitHub Action (auto-scan PRs)
- [ ] CLI tool (`npx vibeguard scan ./src`)
- [ ] Multi-file scanning
- [ ] Historical scan dashboard
- [ ] Team accounts & API keys
- [ ] Custom rule definitions
- [ ] SARIF output for integration with GitHub Security tab

---

## License

MIT — use it, fork it, ship it.
