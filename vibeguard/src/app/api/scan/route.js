import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "@/lib/scanner";

// Simple in-memory rate limiter (per-IP, resets on deploy)
const rateLimiter = new Map();
const RATE_LIMIT_RPM = parseInt(process.env.RATE_LIMIT_RPM || "10", 10);
const RATE_LIMIT_WINDOW = 60_000; // 1 minute

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimiter.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW) {
    rateLimiter.set(ip, { windowStart: now, count: 1 });
    return true;
  }

  if (entry.count >= RATE_LIMIT_RPM) {
    return false;
  }

  entry.count++;
  return true;
}

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimiter) {
    if (now - entry.windowStart > RATE_LIMIT_WINDOW * 2) {
      rateLimiter.delete(ip);
    }
  }
}, 300_000);

export async function POST(request) {
  // --- Auth / rate limiting ---
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  // --- Validate API key is configured ---
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server misconfigured — ANTHROPIC_API_KEY not set." },
      { status: 500 }
    );
  }

  // --- Parse and validate request ---
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 }
    );
  }

  const { code } = body;

  if (!code || typeof code !== "string") {
    return NextResponse.json(
      { error: 'Missing or invalid "code" field.' },
      { status: 400 }
    );
  }

  if (code.length > 50_000) {
    return NextResponse.json(
      { error: "Code exceeds 50,000 character limit." },
      { status: 400 }
    );
  }

  // --- Call Anthropic API ---
  try {
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Scan this code for AI-generated vulnerability patterns:\n\n\`\`\`\n${code}\n\`\`\``,
        },
      ],
    });

    // Extract text content
    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    // Parse JSON response
    const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const results = JSON.parse(cleaned);

    // Validate expected shape
    if (typeof results.risk_score !== "number" || !Array.isArray(results.findings)) {
      throw new Error("Unexpected response shape from scanner model.");
    }

    return NextResponse.json({
      results,
      usage: {
        input_tokens: message.usage?.input_tokens,
        output_tokens: message.usage?.output_tokens,
      },
    });
  } catch (err) {
    console.error("[VibeGuard] Scan error:", err);

    // Don't leak internal errors to client
    const isAnthropicError = err?.status || err?.error;
    const clientMessage = isAnthropicError
      ? "Scanner service temporarily unavailable. Please try again."
      : err.message?.includes("JSON")
        ? "Scanner returned malformed results. Please try again."
        : "An unexpected error occurred during the scan.";

    return NextResponse.json(
      { error: clientMessage },
      { status: isAnthropicError ? 502 : 500 }
    );
  }
}
