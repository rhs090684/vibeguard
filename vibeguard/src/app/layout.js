import "./globals.css";

export const metadata = {
  title: "VibeGuard — AI Code Security Scanner",
  description:
    "Find the vulnerabilities that Cursor, Copilot, and Claude Code leave behind. VibeGuard scans for 10 AI-code-specific security patterns.",
  openGraph: {
    title: "VibeGuard — AI Code Security Scanner",
    description:
      "Find the vulnerabilities that AI coding assistants leave behind.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="font-mono min-h-screen bg-bg text-gray-200 antialiased">
        {children}
      </body>
    </html>
  );
}
