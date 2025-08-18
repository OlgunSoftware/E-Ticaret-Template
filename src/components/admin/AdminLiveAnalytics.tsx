"use client";
import { useEffect, useState } from "react";

type Stats = { online: number; total: number; windowMinutes?: number };

export default function AdminLiveAnalytics() {
  const [stats, setStats] = useState<Stats>({ online: 0, total: 0, windowMinutes: 5 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopped = false;
    async function fetchStats() {
      try {
  const res = await fetch("/api/metrics/stats", { cache: "no-store" });
        const data = (await res.json()) as Stats;
        if (!stopped) setStats(data);
      } catch {}
      finally { if (!stopped) setLoading(false); }
    }
  // Initial fetch, then poll every 10 minutes to reduce load
  fetchStats();
  const iv = setInterval(fetchStats, 10 * 60 * 1000);
    return () => { stopped = true; clearInterval(iv); };
  }, []);

  return (
    <div className="p-6 rounded-xl bg-white shadow hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold">Canlı Ziyaretçiler</div>
          <div className="text-xs text-gray-500">Son {stats.windowMinutes ?? 5} dk içinde aktif</div>
        </div>
        <div className="text-xs text-gray-400">{loading ? "Güncelleniyor…" : "Canlı"}</div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="text-sm text-gray-600">Şu an çevrimiçi</div>
          <div className="mt-1 text-2xl font-bold">{stats.online}</div>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="text-sm text-gray-600">Toplam ziyaret</div>
          <div className="mt-1 text-2xl font-bold">{stats.total}</div>
        </div>
      </div>
    </div>
  );
}
