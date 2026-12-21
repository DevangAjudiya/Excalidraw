"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HTTP_BACKEND } from "@/config";
import { clearAuthSession, getAuthEmail, getAuthToken } from "@/lib/auth";
import {
  ArrowRight,
  Copy,
  Check,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

interface RecentRoom {
  id: string;
  slug: string;
}

const RECENT_ROOMS_KEY = "excalidraw_recent_rooms";

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [roomName, setRoomName] = useState("");
  const [joinSlug, setJoinSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentRooms, setRecentRooms] = useState<RecentRoom[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const t = getAuthToken();
    if (!t) {
      router.replace("/signin?redirect=/dashboard");
      return;
    }
    setToken(t);
    setEmail(getAuthEmail());

    try {
      const saved = localStorage.getItem(RECENT_ROOMS_KEY);
      if (saved) {
        setRecentRooms(JSON.parse(saved));
      }
    } catch {
      // ignore invalid storage
    }
  }, [router]);

  function saveRecentRoom(room: RecentRoom) {
    const updated = [
      room,
      ...recentRooms.filter((r) => r.id !== room.id),
    ].slice(0, 10);
    setRecentRooms(updated);
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(updated));
  }

  function removeRecentRoom(id: string) {
    const updated = recentRooms.filter((r) => r.id !== id);
    setRecentRooms(updated);
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(updated));
  }

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);

    const trimmed = roomName.trim();
    if (trimmed.length < 3) {
      setError("Room name must be at least 3 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await axios.post(
        `${HTTP_BACKEND}/room`,
        { name: trimmed },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { roomId, slug } = res.data;
      saveRecentRoom({ id: roomId, slug: slug || trimmed });
      router.push(`/canvas/${roomId}`);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          clearAuthSession();
          router.replace("/signin?redirect=/dashboard");
          return;
        }
        setError(
          err.response?.data?.message ||
            "Could not create room. Try a different name."
        );
      } else {
        setError("Unexpected error creating room.");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = joinSlug.trim();
    if (!trimmed) {
      setError("Enter a room name or room ID to join.");
      return;
    }

    setJoining(true);
    try {
      const res = await axios.get(
        `${HTTP_BACKEND}/room/${encodeURIComponent(trimmed)}`
      );
      const room = res.data?.room;
      if (room?.id) {
        saveRecentRoom({ id: room.id, slug: room.slug });
        router.push(`/canvas/${room.id}`);
      } else {
        setError("Room not found.");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        // Fallback: if user pasted a direct room UUID, try navigating directly
        if (/^[0-9a-fA-F-]{36}$/.test(trimmed)) {
          saveRecentRoom({ id: trimmed, slug: trimmed.slice(0, 8) });
          router.push(`/canvas/${trimmed}`);
          return;
        }
        setError(`No room found with name "${trimmed}".`);
      } else {
        setError("Failed to look up room. Make sure http-backend is running.");
      }
    } finally {
      setJoining(false);
    }
  }

  function copyShareLink(roomId: string) {
    const url = `${window.location.origin}/canvas/${roomId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(roomId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleLogout() {
    clearAuthSession();
    router.push("/");
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-zinc-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground bg-dot-grid">
      <nav className="border-b border-zinc-800/80 bg-zinc-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <Pencil className="h-4 w-4" />
            </div>
            <span className="text-lg font-semibold text-white">SketchFlow</span>
          </Link>

          <div className="flex items-center gap-4">
            {email && (
              <span className="hidden text-sm text-zinc-400 sm:inline">
                {email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Your Workspace
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create a new collaborative board or join an existing room.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Create Room */}
          <form
            onSubmit={handleCreateRoom}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur-md"
          >
            <h2 className="text-lg font-semibold text-white">
              Create a New Room
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Start a fresh whiteboard with a unique room name.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. sprint-planning"
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors"
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Create
              </button>
            </div>
          </form>

          {/* Join Room */}
          <form
            onSubmit={handleJoinRoom}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur-md"
          >
            <h2 className="text-lg font-semibold text-white">Join a Room</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Enter a room name or room ID shared by a teammate.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={joinSlug}
                onChange={(e) => setJoinSlug(e.target.value)}
                placeholder="Room name or ID"
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={joining}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60 transition-colors"
              >
                {joining ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Join
              </button>
            </div>
          </form>
        </div>

        {/* Recent Rooms */}
        <section className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Recent Rooms
          </h2>
          {recentRooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center text-sm text-zinc-500">
              No recent rooms yet. Create or join a room above to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recentRooms.map((room) => (
                <div
                  key={room.id}
                  className="group flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 hover:border-indigo-500/50 transition-colors"
                >
                  <Link
                    href={`/canvas/${room.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      <Pencil className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
                        {room.slug}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {room.id.slice(0, 8)}…
                      </p>
                    </div>
                  </Link>

                  <div className="ml-2 flex items-center gap-1">
                    <button
                      onClick={() => copyShareLink(room.id)}
                      title="Copy invite link"
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
                    >
                      {copiedId === room.id ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => removeRecentRoom(room.id)}
                      title="Remove from recents"
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Link
                      href={`/canvas/${room.id}`}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
