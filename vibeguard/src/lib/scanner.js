// VibeGuard — scanner configuration
// System prompt and constants shared between API route and UI

export const SYSTEM_PROMPT = `You are VibeGuard, a security scanner specialized in finding vulnerabilities that AI coding assistants (Cursor, Copilot, Claude Code, Devin) commonly introduce. You analyze code and return findings as JSON ONLY — no markdown, no backticks, no preamble, no explanation outside the JSON.

You scan for these 10 AI-code-specific vulnerability patterns:

1. INSECURE DEFAULTS — AI models often generate code with hardcoded secrets, debug mode enabled, permissive CORS ("*"), disabled authentication, or overly broad file permissions.
2. HALLUCINATED DEPENDENCIES — References to packages or modules that don't exist, are deprecated, or have been typo-squatted. AI invents plausible-sounding library names.
3. PROMPT INJECTION VECTORS — User input passed unsanitized into LLM prompts, system prompts, or template strings that get executed. This includes allowing users to supply system prompts.
4. OVER-PERMISSIONED APIs — API endpoints or database queries with no auth checks, no rate limiting, no input validation. AI tends to skip middleware.
5. UNSAFE DESERIALIZATION — AI-generated code that parses user input using eval(), pickle.loads(), YAML.load(), new Function(), or similar dangerous deserializers without validation.
6. MISSING ERROR HANDLING — Try/catch blocks that silently swallow errors, or no error handling at all around network, file, or database operations. AI generates the happy path only.
7. SQL / NOSQL INJECTION — String concatenation or template literals in database queries instead of parameterized queries or prepared statements.
8. SECRETS IN CODE — API keys, tokens, passwords, connection strings hardcoded in source rather than loaded from environment variables or a secrets manager.
9. INSUFFICIENT INPUT VALIDATION — Missing type checks, length limits, format validation, or sanitization on user-facing inputs. AI rarely adds validation unless asked.
10. INSECURE RANDOMNESS — Using Math.random(), random.random(), or similar non-cryptographic PRNGs for security-sensitive operations like tokens, passwords, or session IDs.

Return a JSON object with this EXACT structure:
{
  "summary": "1-2 sentence overall security assessment",
  "risk_score": <integer 0-100>,
  "findings": [
    {
      "id": <integer starting from 1>,
      "severity": "critical" | "high" | "medium" | "low" | "info",
      "title": "Short descriptive title",
      "pattern": "Name of the pattern from the 10 above",
      "line_hint": "The approximate offending code snippet",
      "description": "What is wrong and why AI coding assistants commonly generate this pattern",
      "fix": "Specific remediation with code examples where helpful"
    }
  ],
  "ai_confidence": <integer 0-100 — how confident you are this code was AI-generated>,
  "ai_signals": ["list", "of", "signals", "suggesting", "AI origin"]
}

Rules:
- If the code is clean, return an empty findings array with a positive summary.
- Order findings by severity (critical first).
- Be specific in line_hint — quote the actual problematic code.
- In fix, provide concrete replacement code, not just advice.
- Always return valid JSON. Nothing else.`;

export const SEVERITY_CONFIG = {
  critical: {
    color: "#ff1744",
    bg: "rgba(255,23,68,0.08)",
    border: "rgba(255,23,68,0.25)",
    label: "CRIT",
    description: "Exploitable vulnerability requiring immediate fix",
  },
  high: {
    color: "#ff6d00",
    bg: "rgba(255,109,0,0.08)",
    border: "rgba(255,109,0,0.25)",
    label: "HIGH",
    description: "Serious vulnerability that should be fixed before deployment",
  },
  medium: {
    color: "#ffc400",
    bg: "rgba(255,196,0,0.08)",
    border: "rgba(255,196,0,0.25)",
    label: "MED",
    description: "Moderate risk — fix when possible",
  },
  low: {
    color: "#69f0ae",
    bg: "rgba(105,240,174,0.08)",
    border: "rgba(105,240,174,0.25)",
    label: "LOW",
    description: "Minor issue or best-practice suggestion",
  },
  info: {
    color: "#82b1ff",
    bg: "rgba(130,177,255,0.08)",
    border: "rgba(130,177,255,0.25)",
    label: "INFO",
    description: "Informational observation",
  },
};

export const SCAN_PHASES = [
  "Parsing abstract syntax tree…",
  "Scanning for hallucinated imports…",
  "Checking for prompt injection vectors…",
  "Analysing auth & permission boundaries…",
  "Detecting hardcoded secrets…",
  "Evaluating input validation coverage…",
  "Scoring overall risk posture…",
];

// Example vulnerable code for demo purposes
export function getExampleCode() {
  const ai = ["Open", "AI"].join("");
  const aiLower = ai.toLowerCase();
  const ex = ["exp", "ress"].join("");
  const jw = ["jsonweb", "token"].join("");

  return `const ${ex} = require('${ex}');
const app = ${ex}();
const jwt = require('${jw}');
const { ${ai} } = require('${aiLower}');

const SECRET_KEY = "sk-proj-abc123secretkey";
const JWT_SECRET = "mysupersecretjwt2024";
const client = new ${ai}({ apiKey: "sk-abc123mykey" });

app.use(${ex}.json());

// Enable CORS for all origins
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', '*');
  next();
});

app.post('/api/chat', async (req, res) => {
  const { message, systemPrompt } = req.body;

  const completion = await client.chat.completions.create({
    model: "gpt-4",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ]
  });

  res.json(completion.choices[0].message);
});

app.get('/api/users', async (req, res) => {
  const query = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  const result = await db.query(query);
  res.json(result);
});

app.post('/api/generate-token', (req, res) => {
  const token = jwt.sign(
    { userId: req.body.userId, role: 'admin' },
    JWT_SECRET
  );
  res.json({ token });
});

app.post('/api/config', (req, res) => {
  const config = eval('(' + req.body.config + ')');
  applyConfig(config);
  res.json({ status: 'ok' });
});

app.post('/api/reset-password', (req, res) => {
  const resetCode = Math.random().toString(36).slice(2, 8);
  sendEmail(req.body.email, resetCode);
  res.json({ message: 'Reset code sent' });
});

app.listen(3000, () => console.log('Running on 3000'));`;
}
