"use client";
import React, { useState, useEffect } from "react";

export default function DesktopWidgets() {
  const [note, setNote] = useState("");
  const [time, setTime] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [minimized, setMinimized] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setNote(localStorage.getItem("megasoft_quick_note") || "• Réviser le cours d'histoire\n• Tester Megasoft");
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
      setDateStr(now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleNoteChange = (val: string) => {
    setNote(val);
    localStorage.setItem("megasoft_quick_note", val);
  };

  if (hidden) {
    return (
      <button
        onClick={() => { setHidden(false); setMinimized(false); }}
        className="fixed right-5 top-5 z-0 px-3 py-1.5 rounded-full bg-[#121117]/80 hover:bg-[#2B2A33] backdrop-blur-md border border-white/10 text-[11px] text-gray-300 shadow-lg"
      >
        📌 Widgets
      </button>
    );
  }

  if (minimized) {
    return (
      <div className="fixed right-5 top-5 z-0 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#121117]/80 backdrop-blur-xl border border-white/10 text-xs text-white shadow-lg">
        <span className="font-bold">{time}</span>
        <button onClick={() => setMinimized(false)} className="px-1.5 text-cyan-400 hover:text-white" title="Agrandir">□</button>
        <button onClick={() => setHidden(true)} className="px-1 text-gray-400 hover:text-red-400" title="Masquer">✕</button>
      </div>
    );
  }

  return (
    <div className="hidden md:flex flex-col gap-2.5 w-60 fixed right-5 top-5 z-0 select-none">
      <div className="p-3.5 rounded-2xl bg-[#121117]/75 backdrop-blur-xl border border-white/10 shadow-xl text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-2xl font-bold tracking-tight">{time}</div>
            <div className="text-[11px] text-cyan-400 capitalize">{dateStr}</div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setMinimized(true)} className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-xs" title="Réduire">—</button>
            <button onClick={() => setHidden(true)} className="px-2 py-0.5 rounded bg-white/10 hover:bg-red-500/80 text-xs" title="Enlever">✕</button>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-white/10 flex justify-between text-[10px] text-gray-300">
          <span>🟢 Megasoft Actif</span>
          <span>Djerbi Tech</span>
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#121117]/75 backdrop-blur-xl border border-white/10 shadow-xl text-white">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-gray-200">📝 Notes rapides</span>
          <span className="text-[10px] text-gray-400">Auto</span>
        </div>
        <textarea
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          rows={4}
          placeholder="Écris une note..."
          className="w-full bg-white/5 rounded-xl p-2 text-xs text-gray-100 placeholder-gray-400 border border-white/10 focus:outline-none focus:border-cyan-400 resize-none"
        />
      </div>
    </div>
  );
}
