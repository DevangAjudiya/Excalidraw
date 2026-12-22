"use client";
import { HTTP_BACKEND, WS_URL } from "@/config";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getAuthToken } from "@/lib/auth";
import {
  ArrowRight,
  Circle,
  Layers,
  MousePointer2,
  Pencil,
  Share2,
  Sparkles,
  Square,
  Users2,
} from "lucide-react";

export default function HomePage() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    setIsSignedIn(Boolean(getAuthToken()));
  }, []);
console.log("HTTP BACKEND:", HTTP_BACKEND);
console.log("WEBSOCKET:", WS_URL);
  return (
    <div className="min-h-screen bg-background text-foreground bg-dot-grid">
      {/* Top Nav */}
      <nav className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <Pencil className="h-4 w-4" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              SketchFlow
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden pt-20 pb-16 sm:pt-28 sm:pb-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-500/15 via-purple-500/5 to-transparent" />
        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Real-time multiplayer whiteboard
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Collaborative Whiteboarding
            <span className="mt-1 block bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Made Effortless
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-zinc-400 sm:text-lg">
            Sketch architecture diagrams, wireframes, and ideas together in
            real-time. Create a room in seconds and share the link with your
            team.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={isSignedIn ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 transition-all"
            >
              {isSignedIn ? "Go to Dashboard" : "Start Drawing Free"}
              <Pencil className="h-4 w-4" />
            </Link>
            <Link
              href="/signin"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-6 py-3 text-sm font-semibold text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800 transition-all"
            >
              {isSignedIn ? "Switch Account" : "Sign in"}
            </Link>
          </div>

          {/* Interactive-style Board Preview */}
          <div className="mx-auto mt-16 max-w-4xl rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3 shadow-2xl shadow-black/60">
            <div className="flex items-center justify-between border-b border-zinc-800/80 px-3 pb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-400">
                <MousePointer2 className="h-3.5 w-3.5 text-indigo-400" />
                <Square className="h-3.5 w-3.5" />
                <Circle className="h-3.5 w-3.5" />
                <Pencil className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs text-emerald-400">● Live Sync</span>
            </div>
            <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-xl bg-zinc-950 bg-dot-grid sm:h-72">
              <div className="flex flex-wrap items-center justify-center gap-6 px-4">
                <div className="rounded-xl border-2 border-indigo-400/80 bg-indigo-500/10 px-6 py-4 text-sm font-medium text-indigo-200">
                  Client Canvas
                </div>
                <ArrowRight className="h-5 w-5 text-zinc-500" />
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-cyan-400/80 bg-cyan-500/10 text-xs font-medium text-cyan-200">
                  WS Sync
                </div>
                <ArrowRight className="h-5 w-5 text-zinc-500" />
                <div className="rounded-xl border-2 border-violet-400/80 bg-violet-500/10 px-6 py-4 text-sm font-medium text-violet-200">
                  PostgreSQL
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="border-t border-zinc-800/80 bg-zinc-950/60 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 hover:border-indigo-500/50 transition-colors">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <Share2 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Real-time Collaboration
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Every stroke and shape is broadcast instantly over WebSockets so
                your team stays in sync.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 hover:border-indigo-500/50 transition-colors">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Users2 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Persistent Rooms
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Drawings are saved automatically to your room so you can revisit
                or share boards anytime.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 hover:border-indigo-500/50 transition-colors">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Rich Drawing Toolkit
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Freehand pencil, rectangles, circles, lines, arrows, text,
                pan/zoom, color palette, and PNG export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-zinc-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} SketchFlow. Built with Next.js.</p>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-zinc-300 transition-colors">
              Dashboard
            </Link>
            <Link href="/signin" className="hover:text-zinc-300 transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
