"use client";

import { useState } from "react";
import { SEVERITY_CONFIG } from "@/lib/scanner";

export default function FindingCard({ finding, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const s = SEVERITY_CONFIG[finding.severity] || SEVERITY_CONFIG.info;

  return (
    <div
      className="rounded-lg mb-2 transition-all"
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
      }}
    >
      {/* Header — always visible */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left px-4 py-3 flex items-center gap-3 cursor-pointer"
      >
        <span
          className="font-mono text-[10px] font-bold tracking-wider px-2 py-0.5 rounded"
          style={{ color: s.color, background: `${s.color}22` }}
        >
          {s.label}
        </span>
        <span className="font-mono text-[12.5px] text-gray-300 flex-1 truncate">
          {finding.title}
        </span>
        <span className="text-[10px] text-white/25">
          {open ? "▼" : "▶"}
        </span>
      </button>

      {/* Expandable body */}
      {open && (
        <div
          className="px-4 pb-3 animate-fadeIn"
          style={{ borderTop: `1px solid ${s.border}` }}
        >
          {/* Pattern tag */}
          <div className="mt-2 mb-2">
            <span className="font-mono text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded">
              {finding.pattern}
            </span>
          </div>

          {/* Description */}
          <p className="font-mono text-[11.5px] text-white/65 leading-[1.7] mb-3">
            {finding.description}
          </p>

          {/* Offending code */}
          {finding.line_hint && (
            <div className="finding-code mb-3">
              <code className="font-mono text-[11px] text-yellow-300 whitespace-pre-wrap break-all">
                {finding.line_hint}
              </code>
            </div>
          )}

          {/* Fix */}
          <div className="rounded-md p-3 bg-green-400/[0.06] border border-green-400/15">
            <span className="font-mono text-[10px] text-green-400 tracking-wider font-bold">
              FIX
            </span>
            <p className="font-mono text-[11.5px] text-white/60 leading-[1.7] mt-1 whitespace-pre-wrap">
              {finding.fix}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
