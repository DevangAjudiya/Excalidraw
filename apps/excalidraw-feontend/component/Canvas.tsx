"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconButton } from "./IconButton";
import { Game, Tool } from "@/draw/Game";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Circle,
  Download,
  Eraser,
  Hand,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Share2,
  Square,
  Undo2,
} from "lucide-react";

const COLORS = [
  { name: "White", value: "#ffffff" },
  { name: "Indigo", value: "#818cf8" },
  { name: "Cyan", value: "#22d3ee" },
  { name: "Emerald", value: "#34d399" },
  { name: "Amber", value: "#fbbf24" },
  { name: "Rose", value: "#fb7185" },
];

const STROKE_WIDTHS = [
  { label: "Thin", value: 2 },
  { label: "Medium", value: 4 },
  { label: "Thick", value: 7 },
];

export function Canvas({
  roomId,
  socket,
}: {
  socket: WebSocket;
  roomId: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [selectedTool, setSelectedTool] = useState<Tool>("pencil");
  const [selectedColor, setSelectedColor] = useState("#ffffff");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [zoom, setZoom] = useState(100);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    game?.setTool(selectedTool);
  }, [selectedTool, game]);

  useEffect(() => {
    game?.setColor(selectedColor);
  }, [selectedColor, game]);

  useEffect(() => {
    game?.setStrokeWidth(strokeWidth);
  }, [strokeWidth, game]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const g = new Game(canvas, roomId, socket, setZoom);
    setGame(g);

    const handleResize = () => {
      g.resize(window.innerWidth, window.innerHeight);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        g.undo();
      } else if (e.key === "1") setSelectedTool("pan");
      else if (e.key === "2") setSelectedTool("pencil");
      else if (e.key === "3") setSelectedTool("rect");
      else if (e.key === "4") setSelectedTool("circle");
      else if (e.key === "5") setSelectedTool("line");
      else if (e.key === "6") setSelectedTool("arrow");
      else if (e.key === "7") setSelectedTool("eraser");
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      g.destroy();
    };
  }, [roomId, socket]);

  function handleShare() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#09090b] select-none">
      <canvas
        ref={canvasRef}
        className={`block touch-none ${
          selectedTool === "pan"
            ? "cursor-grab active:cursor-grabbing"
            : selectedTool === "eraser"
            ? "cursor-cell"
            : "cursor-crosshair"
        }`}
      />

      {/* Top-left Back to Dashboard */}
      <div className="fixed top-4 left-4 z-20 flex items-center gap-2">
        <Link
          href="/dashboard"
          className="flex h-10 items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-3.5 text-sm font-medium text-zinc-200 backdrop-blur-md hover:border-zinc-700 hover:text-white transition-colors shadow-lg shadow-black/40"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Rooms</span>
        </Link>
      </div>

      {/* Top-center Drawing Toolbar */}
      <div className="fixed top-4 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-1.5 backdrop-blur-md shadow-xl shadow-black/50">
        <IconButton
          title="Pan (1)"
          onClick={() => setSelectedTool("pan")}
          activated={selectedTool === "pan"}
          icon={<Hand className="h-4 w-4" />}
        />
        <IconButton
          title="Pencil (2)"
          onClick={() => setSelectedTool("pencil")}
          activated={selectedTool === "pencil"}
          icon={<Pencil className="h-4 w-4" />}
        />
        <IconButton
          title="Rectangle (3)"
          onClick={() => setSelectedTool("rect")}
          activated={selectedTool === "rect"}
          icon={<Square className="h-4 w-4" />}
        />
        <IconButton
          title="Circle / Ellipse (4)"
          onClick={() => setSelectedTool("circle")}
          activated={selectedTool === "circle"}
          icon={<Circle className="h-4 w-4" />}
        />
        <IconButton
          title="Line (5)"
          onClick={() => setSelectedTool("line")}
          activated={selectedTool === "line"}
          icon={<Minus className="h-4 w-4" />}
        />
        <IconButton
          title="Arrow (6)"
          onClick={() => setSelectedTool("arrow")}
          activated={selectedTool === "arrow"}
          icon={<ArrowUpRight className="h-4 w-4" />}
        />
        <IconButton
          title="Eraser (7)"
          onClick={() => setSelectedTool("eraser")}
          activated={selectedTool === "eraser"}
          icon={<Eraser className="h-4 w-4" />}
        />

        <div className="mx-1 h-6 w-px bg-zinc-800" />

        <IconButton
          title="Undo (Ctrl+Z)"
          onClick={() => game?.undo()}
          icon={<Undo2 className="h-4 w-4" />}
        />
      </div>

      {/* Top-right Share & Export */}
      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={handleShare}
          className="flex h-10 items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-3.5 text-sm font-medium text-zinc-200 backdrop-blur-md hover:border-zinc-700 hover:text-white transition-colors shadow-lg shadow-black/40"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              <span className="hidden sm:inline text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </>
          )}
        </button>

        <button
          onClick={() => game?.exportPng()}
          title="Export as PNG"
          className="flex h-10 items-center gap-2 rounded-2xl bg-indigo-600 px-3.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>

      {/* Left-side Style Panel (Color + Stroke Width) */}
      <div className="fixed left-4 top-20 z-20 flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3 backdrop-blur-md shadow-xl shadow-black/50">
        <div className="flex flex-col gap-2">
          {COLORS.map((c) => (
            <button
              key={c.value}
              title={c.name}
              onClick={() => setSelectedColor(c.value)}
              className={`h-6 w-6 rounded-full border-2 transition-transform ${
                selectedColor === c.value
                  ? "scale-110 border-white"
                  : "border-zinc-700 hover:scale-105"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>

        <div className="h-px w-full bg-zinc-800" />

        <div className="flex flex-col items-center gap-1.5">
          {STROKE_WIDTHS.map((w) => (
            <button
              key={w.value}
              title={`${w.label} stroke`}
              onClick={() => setStrokeWidth(w.value)}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                strokeWidth === w.value
                  ? "bg-indigo-600/30 ring-1 ring-indigo-400"
                  : "hover:bg-zinc-800"
              }`}
            >
              <span
                className="rounded-full bg-white"
                style={{ width: 14, height: w.value }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Bottom-left Zoom Controls */}
      <div className="fixed bottom-4 left-4 z-20 flex items-center gap-1 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-1 backdrop-blur-md shadow-xl shadow-black/50">
        <button
          onClick={() => game?.zoomOut()}
          title="Zoom out"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[3.25rem] text-center text-xs font-medium text-zinc-300">
          {zoom}%
        </span>
        <button
          onClick={() => game?.zoomIn()}
          title="Zoom in"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => game?.resetView()}
          title="Reset view"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
