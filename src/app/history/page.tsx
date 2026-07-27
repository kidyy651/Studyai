"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useToast } from "@/context/ToastContext";
import type { HistoryItem } from "@/lib/types";
import { FiSearch, FiStar, FiTrash2, FiClock, FiExternalLink } from "react-icons/fi";

export default function HistoryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (favoritesOnly) params.set("favorites", "true");
      const res = await fetch(`/api/history?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load history.");
      setItems(data.items);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to load history.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, favoritesOnly]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const toggleFavorite = async (item: HistoryItem) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, isFavorite: !i.isFavorite } : i)),
    );
    try {
      await fetch(`/api/history/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: !item.isFavorite }),
      });
    } catch {
      showToast("error", "Could not update favorite.");
    }
  };

  const deleteItem = async (id: number) => {
    const prevItems = items;
    setItems((prev) => prev.filter((i) => i.id !== id));
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showToast("success", "Deleted from history.");
    } catch {
      setItems(prevItems);
      showToast("error", "Could not delete entry.");
    }
  };

  return (
    <div className="min-h-screen gradient-bg pb-20">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 pt-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Your <span className="gradient-text">History</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Revisit, search, favorite, or delete your past study sessions.
          </p>
        </div>

        <div className="glass flex flex-wrap items-center gap-3 rounded-2xl border border-white/30 dark:border-white/10 p-4">
          <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-full bg-white/60 dark:bg-white/10 px-4 py-2">
            <FiSearch className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your notes history..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <button
            onClick={() => setFavoritesOnly((f) => !f)}
            className={`ripple flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
              favoritesOnly ? "btn-gradient text-white" : "glass border border-white/30 dark:border-white/10"
            }`}
          >
            <FiStar size={13} /> Favorites
          </button>
        </div>

        {loading && (
          <div className="text-center py-16 text-slate-400 text-sm">Loading history...</div>
        )}

        {!loading && items.length === 0 && (
          <div className="glass rounded-3xl border border-white/30 dark:border-white/10 p-10 text-center text-slate-500 dark:text-slate-400">
            <p className="text-4xl mb-3">🗂️</p>
            <p className="text-sm">
              No history yet. Head to the{" "}
              <Link href="/dashboard" className="text-indigo-500 font-semibold">
                Dashboard
              </Link>{" "}
              to generate your first study kit.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass flex flex-col rounded-2xl border border-white/30 dark:border-white/10 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold line-clamp-2">{item.title}</h3>
                <button
                  onClick={() => toggleFavorite(item)}
                  className={item.isFavorite ? "text-amber-400" : "text-slate-300"}
                  aria-label="Toggle favorite"
                >
                  <FiStar fill={item.isFavorite ? "currentColor" : "none"} />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-3 flex-1">
                {item.summaries.short}
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <FiClock size={11} /> {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <span className="rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-2 py-0.5">
                  {item.difficulty.level}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  href={`/dashboard?id=${item.id}`}
                  className="ripple flex-1 flex items-center justify-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium hover:scale-105 transition-transform"
                >
                  <FiExternalLink size={13} /> Open
                </Link>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="ripple flex items-center justify-center gap-1.5 rounded-full glass border border-white/30 dark:border-white/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:scale-105 transition-transform"
                >
                  <FiTrash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
