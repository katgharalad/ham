import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hamming Study Playground",
  description: "Interactive study tool for the Hamming AI interview.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-ink-800 bg-ink-950/80 backdrop-blur sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse-soft" />
              <span>Hamming Study Playground</span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/" className="px-3 py-1.5 rounded-md hover:bg-ink-800 text-ink-200">Home</Link>
              <Link href="/quiz" className="px-3 py-1.5 rounded-md hover:bg-ink-800 text-ink-200">Quiz</Link>
              <Link href="/flashcards" className="px-3 py-1.5 rounded-md hover:bg-ink-800 text-ink-200">Flashcards</Link>
              <Link href="/system-design" className="px-3 py-1.5 rounded-md hover:bg-ink-800 text-ink-200">System Design</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl mx-auto px-6 py-8 w-full">{children}</main>
        <footer className="border-t border-ink-800 mt-12">
          <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-ink-400 flex justify-between">
            <span>Interview prep · ship it</span>
            <span>Progress auto-saved to your browser</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
