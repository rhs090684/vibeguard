"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SEVERITY_CONFIG, SCAN_PHASES, getExampleCode } from "@/lib/scanner";
import RiskGauge from "@/components/RiskGauge";
import FindingCard from "@/components/FindingCard";

export default function ScanPage() {
  const [code, setCode] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [phase, setPhase] = useState("");

  // Cycle through scan phase messages
  useEffect(() => {
    if (!loading) return;
    let i = 0;
    setPhase(SCAN_PHASES[0]);
    const iv = setInterval(() => {
      i = (i + 1) % SCAN_PHASES.length;
      setPhase(SCAN_PHASES[i]);
    }, 2000);
    return () => clearInterval(iv);
  }, [loading]);

  const handleScan = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setResults(data.results);
    } catch (err) {
      setError(err.message || "Scan failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = () => {
    setCode(getExampleCode());
    setResults(null);
    setError(null);
  };

  const countSev = (sev) =>
    results?.findings?.filter((f) => f.severity === sev).length || 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <nav className="border-b border-white/[0.06] px-5 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-black font-bold text-xs">
            V
          </div>
          <div>
            <div className="font-sans text-sm font-bold text-white tracking-tight">
              VibeGuard
            </div>
            <div className="font-mono text-[8px] text-white/25 tracking-[1.5px]">
              AI-CODE SECURITY SCANNER
            </div>
          </div>
        </Link>
        <div className="flex-1" />
        <span className="font-mono text-[9px] text-white/15 tracking-wider">
          v0.1
        </span>
      </nav>

      <div className="max-w-[860px] mx-auto px-4 py-5">
        {/* Code Input */}
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] text-white/35 tracking-[1.5px] uppercase">
            Paste code to scan
          </span>
          <button
            onClick={loadExample}
            className="font-mono text-[10px] text-white/40 border border-white/10 rounded px-2.5 py-1 hover:border-accent/40 hover:text-accent transition-all"
          >
            Load example
          </button>
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={
            "// Paste AI-generated code here...\n// VibeGuard scans for the 10 patterns that\n// Cursor, Copilot & Claude Code introduce."
          }
          spellCheck={false}
          className="w-full min-h-[200px] bg-surface border border-white/[0.08] rounded-lg px-4 py-3 font-mono text-xs text-green-200 leading-[1.7] resize-y outline-none focus:border-accent/30 transition-colors"
        />

        {/* Scan Button */}
        <button
          onClick={handleScan}
          disabled={loading || !code.trim()}
          className={`w-full py-3.5 rounded-lg mt-3 mb-5 font-sans text-sm font-bold tracking-wide transition-all ${
            loading || !code.trim()
              ? "bg-white/[0.04] text-white/20 cursor-not-allowed"
              : "bg-gradient-to-r from-accent to-accent-dark text-bg cursor-pointer hover:opacity-90"
          }`}
        >
          {loading ? "Scanning…" : "⛨  Run Security Scan"}
        </button>

        {/* Loading animation */}
        {loading && (
          <div className="text-center py-6">
            <div className="w-full h-0.5 bg-white/[0.04] rounded overflow-hidden mb-4">
              <div className="h-full w-[30%] bg-gradient-to-r from-transparent via-accent to-transparent animate-scanline" />
            </div>
            <p className="font-mono text-[11px] text-accent">{phase}</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-crit/[0.08] border border-crit/20 rounded-lg px-4 py-3 mb-4">
            <p className="font-mono text-[11px] text-red-300">{error}</p>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="animate-fadeIn">
            {/* Summary row */}
            <div className="flex gap-5 mb-5 flex-wrap items-center">
              <RiskGauge score={results.risk_score} />

              <div className="flex-1 min-w-[180px]">
                <p className="font-mono text-xs text-white/75 leading-[1.7] mb-3">
                  {results.summary}
                </p>

                {/* Severity badges */}
                <div className="flex gap-2 flex-wrap">
                  {["critical", "high", "medium", "low", "info"].map((sev) => {
                    const n = countSev(sev);
                    if (!n) return null;
                    const s = SEVERITY_CONFIG[sev];
                    return (
                      <span
                        key={sev}
                        className="font-mono text-[10px] rounded px-2 py-0.5"
                        style={{
                          color: s.color,
                          background: s.bg,
                          border: `1px solid ${s.border}`,
                        }}
                      >
                        {n} {s.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* AI Confidence */}
            {results.ai_confidence != null && (
              <div className="bg-info/[0.06] border border-info/15 rounded-lg px-4 py-2.5 mb-4 flex items-center gap-3">
                <span className="font-mono text-[10px] text-info font-bold tracking-wider whitespace-nowrap">
                  AI-GEN
                </span>
                <div className="flex-1 h-1 bg-white/[0.06] rounded-full">
                  <div
                    className="h-full bg-info rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${results.ai_confidence}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-info font-bold">
                  {results.ai_confidence}%
                </span>
              </div>
            )}

            {/* AI Signals */}
            {results.ai_signals?.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mb-4">
                <span className="font-mono text-[9px] text-white/25 tracking-wider self-center">
                  SIGNALS:
                </span>
                {results.ai_signals.map((sig, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] text-white/45 bg-white/[0.04] border border-white/[0.07] rounded px-2 py-0.5"
                  >
                    {sig}
                  </span>
                ))}
              </div>
            )}

            {/* Findings header */}
            <div className="mb-2">
              <span className="font-mono text-[10px] text-white/30 tracking-[1.5px]">
                {results.findings?.length || 0} FINDINGS
              </span>
            </div>

            {/* No findings */}
            {results.findings?.length === 0 && (
              <div className="text-center py-10">
                <div className="text-3xl text-accent">✓</div>
                <p className="font-mono text-xs text-accent mt-2">
                  No vulnerabilities detected. Code looks clean.
                </p>
              </div>
            )}

            {/* Finding cards */}
            {results.findings?.map((f, i) => (
              <FindingCard
                key={f.id || i}
                finding={f}
                defaultOpen={i === 0}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-white/[0.04] mt-8 pt-4 text-center">
          <p className="font-mono text-[9px] text-white/[0.12] tracking-wider">
            VIBEGUARD · 10 AI-code vulnerability patterns · Powered by Claude
          </p>
        </div>
      </div>
    </div>
  );
}
