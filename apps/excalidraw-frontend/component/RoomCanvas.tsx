"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WS_URL } from "@/config";
import { getAuthToken } from "@/lib/auth";
import { Canvas } from "./Canvas";
import { Loader2, RefreshCw, WifiOff } from "lucide-react";

export function RoomCanvas({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.replace(`/signin?redirect=${encodeURIComponent(`/canvas/${roomId}`)}`);
      return;
    }

    setError(null);
    setSocket(null);

    const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);
    let isMounted = true;
    let opened = false;

    ws.onopen = () => {
      if (!isMounted) return;
      opened = true;
      setSocket(ws);
      ws.send(
        JSON.stringify({
          type: "join_room",
          roomId,
        })
      );
    };

    ws.onerror = () => {
      if (!isMounted) return;
      setError(
        `Could not connect to WebSocket server at ${WS_URL}. Make sure ws-backend is running.`
      );
    };

    ws.onclose = () => {
      if (!isMounted) return;
      if (!opened) {
        setError(
          `Connection to ${WS_URL} closed. Your session may have expired or ws-backend is offline.`
        );
      }
    };

    return () => {
      isMounted = false;
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "leave_room", roomId }));
      }
      ws.close();
    };
  }, [roomId, router, attempt]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background bg-dot-grid p-4">
        <div className="max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90 p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <WifiOff className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Connection Interrupted
          </h2>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={() => setAttempt((a) => a + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!socket) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background bg-dot-grid text-zinc-400">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        <p className="text-sm">Connecting to collaborative room…</p>
      </div>
    );
  }

  return <Canvas roomId={roomId} socket={socket} />;
}
