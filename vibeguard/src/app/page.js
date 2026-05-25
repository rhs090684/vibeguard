import Link from "next/link";

const PATTERNS = [
  { icon: "🔑", title: "Hardcoded Secrets", desc: "API keys and tokens left in source code" },
  { icon: "👻", title: "Hallucinated Imports", desc: "Libraries that don't exist or are typo-squatted" },
  { icon: "💉", title: "Prompt Injection", desc: "Unsanitized user input in LLM prompts" },
  { icon: "🔓", title: "Missing Auth", desc: "API endpoints with no access control" },
  { icon: "⚗️", title: "Unsafe Eval/Deserialize", desc: "eval(), pickle, YAML.load on user data" },
  { icon: "🎲", title: "Insecure Randomness", desc: "Math.random() for tokens and passwords" },
  { icon: "💾", title: "SQL Injection", desc: "String concatenation in database queries" },
  { icon: "🫣", title: "Silent Errors", desc: "Swallowed exceptions hiding failures" },
  { icon: "📭", title: "No Input Validation", desc: "Missing type checks and length limits" },
  { icon: "🌐", title: "Permissive CORS", desc: 'Access-Control-Allow-Origin: "*" by default' },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-white/[0.06] px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-black font-bold text-sm">
          V
        </div>
        <span className="font-sans font-bold text-white tracking-tight">
          VibeGuard
        </span>
        <div className="flex-1" />
        <Link
          href="/scan"
          className="text-xs text-accent/70 hover:text-accent transition-colors"
        >
          Open Scanner →
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-block mb-6 px-3 py-1 rounded-full border border-accent/20 bg-accent/[0.05] text-accent text-[11px] tracking-widest uppercase">
          AI-Code Security Scanner
        </div>

        <h1 className="font-sans text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight mb-6">
          Find what Copilot
          <br />
          <span className="text-accent">left behind.</span>
        </h1>

        <p className="text-base text-white/50 max-w-lg mx-auto mb-10 leading-relaxed font-sans">
          AI coding assistants write fast but skip security. VibeGuard scans for
          the 10 vulnerability patterns that Cursor, Copilot, and Claude Code
          consistently introduce — the ones traditional SAST tools weren't built
          to catch.
        </p>

        <Link
          href="/scan"
          className="inline-block px-8 py-3.5 rounded-lg bg-gradient-to-r from-accent to-accent-dark text-bg font-sans font-bold text-sm tracking-wide hover:opacity-90 transition-opacity"
        >
          Scan Your Code Free
        </Link>
      </section>

      {/* Patterns Grid */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <h2 className="text-center text-[11px] text-white/30 tracking-[3px] uppercase mb-10">
          10 AI-Code Vulnerability Patterns
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {PATTERNS.map((p) => (
            <div
              key={p.title}
              className="group border border-white/[0.06] rounded-lg p-4 hover:border-accent/20 hover:bg-accent/[0.02] transition-all"
            >
              <div className="text-2xl mb-3">{p.icon}</div>
              <div className="text-xs font-bold text-white/80 mb-1">
                {p.title}
              </div>
              <div className="text-[11px] text-white/30 leading-relaxed">
                {p.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-white/[0.06] py-20">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-center text-[11px] text-white/30 tracking-[3px] uppercase mb-12">
            How It Works
          </h2>

          <div className="space-y-8">
            {[
              {
                step: "01",
                title: "Paste your code",
                desc: "Drop in any AI-generated code — a route handler, a script, a full file.",
              },
              {
                step: "02",
                title: "AI-powered scan",
                desc: "VibeGuard analyses your code against 10 vulnerability patterns specific to AI-generated output.",
              },
              {
                step: "03",
                title: "Fix with confidence",
                desc: "Get severity-rated findings with the exact offending line and a concrete code fix for each issue.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-5 items-start">
                <span className="text-accent/40 text-xs font-bold mt-0.5 shrink-0">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-sans font-bold text-white/90 text-sm mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-white/40 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/[0.06] py-16 text-center">
        <p className="text-white/30 text-sm mb-6 font-sans">
          Free to use. No account required.
        </p>
        <Link
          href="/scan"
          className="inline-block px-8 py-3.5 rounded-lg bg-gradient-to-r from-accent to-accent-dark text-bg font-sans font-bold text-sm tracking-wide hover:opacity-90 transition-opacity"
        >
          Open Scanner
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 text-center">
        <p className="text-[10px] text-white/15 tracking-widest">
          VIBEGUARD v0.1 · Built for the vibe coding era
        </p>
      </footer>
    </div>
  );
}
