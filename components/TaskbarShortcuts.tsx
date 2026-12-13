"use client";
import DailySpotlight from "./DailySpotlight";
import LockScreen from "./LockScreen";
import DraggableDesktop from "./DraggableDesktop";
import SystemMonitorApp from "./SystemMonitorApp";
import MediaPlayerApp from "./MediaPlayerApp";
import TerminalApp from "./TerminalApp";
import PaintApp from "./PaintApp";
import React, { useState, useEffect } from "react";

const APPS = [
  { id: "mon", label: "Moniteur", svg: <svg className="w-5 h-5 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> }, 
  { id: "media", label: "Lecteur Média", svg: <svg className="w-5 h-5 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg> }, 
  { id: "term", label: "Terminal", svg: <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg> }, 
  { id: "paint", label: "Paint 95", svg: <svg className="w-5 h-5 text-pink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg> }, 
  { id: "ai", label: "Megasoft AI", svg: <svg className="w-5 h-5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg> },
  { id: "store", label: "Megasoft Store", svg: <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
  { id: "studio", label: "Megasoft Studio", svg: <svg className="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg> },
  { id: "docs", label: "Megasoft Docs", svg: <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { id: "sheets", label: "Megasoft Sheets", svg: <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg> },
  { id: "files", label: "Fichiers", svg: <svg className="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg> },
  { id: "settings", label: "Paramètres", svg: <svg className="w-5 h-5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
];

export default function TaskbarShortcuts() {
  const [pinned, setPinned] = useState(["ai", "store", "studio", "docs", "files"]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [r95, setR95] = useState(false);
  const [paintOpen, setPaintOpen] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [monOpen, setMonOpen] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem("megasoft_win11_bar");
      if (s) setPinned(JSON.parse(s));
      if (localStorage.getItem("megasoft_retro95") === "true") { setR95(true); document.documentElement.classList.add("retro-95"); }
    } catch {}
  }, []);

  const togglePin = (id: string) => {
    const next = pinned.includes(id) ? pinned.filter(x => x !== id) : [...pinned, id];
    setPinned(next);
    try { localStorage.setItem("megasoft_win11_bar", JSON.stringify(next)); } catch {}
  };

  const toggle95 = () => {
    const next = !r95; setR95(next);
    document.documentElement.classList.toggle("retro-95", next);
    localStorage.setItem("megasoft_retro95", String(next));
  };

  const launch = (label: string) => {
    if (label.toLowerCase().includes("moniteur")) { setOpen(false); setMonOpen(true); return; }
    if (label.toLowerCase().includes("média")) { setOpen(false); setMediaOpen(true); return; }
    if (label.toLowerCase().includes("terminal")) { setOpen(false); setTermOpen(true); return; }
    if (label.toLowerCase().includes("paint")) { setOpen(false); setPaintOpen(true); return; }
    setOpen(false);
    const btn = Array.from(document.querySelectorAll("button")).find(b => b.textContent?.trim().toLowerCase().includes(label.toLowerCase()));
    btn?.click();
  };

  return (
    <>
      <DailySpotlight />
      <LockScreen />
      <DraggableDesktop />
      {paintOpen && (
        <div className="fixed inset-x-4 top-4 bottom-16 z-50 flex flex-col bg-[#C0C0C0] border-2 border-white shadow-2xl overflow-hidden">
          <div className="h-9 px-3 flex items-center justify-between bg-[#000080] text-white text-xs font-bold">
            <span>🎨 Paint 95 — Megasoft</span>
            <button onClick={() => setPaintOpen(false)} className="px-2 py-0.5 bg-[#C0C0C0] text-black border border-white font-bold">✕</button>
          </div>
          <div className="flex-1 min-h-0"><PaintApp /></div>
        </div>
      )}

      {termOpen && (
        <div className="fixed inset-x-6 top-8 bottom-20 z-50 flex flex-col rounded-2xl bg-[#0C0C0C] border border-[#3A3944] shadow-2xl overflow-hidden">
          <div className="h-9 px-3 flex items-center justify-between bg-[#16151C] border-b border-white/10 text-white text-xs font-bold">
            <span>💻 Terminal Megasoft</span>
            <button onClick={() => setTermOpen(false)} className="px-2 py-0.5 rounded bg-red-600/80 text-white">✕</button>
          </div>
          <div className="flex-1 min-h-0"><TerminalApp /></div>
        </div>
      )}

      {mediaOpen && (
        <div className="fixed inset-x-6 top-8 bottom-20 z-50 flex flex-col rounded-2xl bg-[#16151C] border border-[#3A3944] shadow-2xl overflow-hidden">
          <div className="h-9 px-3 flex items-center justify-between bg-[#121117] border-b border-white/10 text-white text-xs font-bold">
            <span>🎵 Megasoft Media Player</span>
            <button onClick={() => setMediaOpen(false)} className="px-2 py-0.5 rounded bg-red-600/80 text-white">✕</button>
          </div>
          <div className="flex-1 min-h-0"><MediaPlayerApp /></div>
        </div>
      )}

      {monOpen && (
        <div className="fixed inset-x-6 top-8 bottom-20 z-50 flex flex-col rounded-2xl bg-[#16151C] border border-[#3A3944] shadow-2xl overflow-hidden">
          <div className="h-9 px-3 flex items-center justify-between bg-[#121117] border-b border-white/10 text-white text-xs font-bold">
            <span>📊 Moniteur Système — Megasoft</span>
            <button onClick={() => setMonOpen(false)} className="px-2 py-0.5 rounded bg-red-600/80 text-white">✕</button>
          </div>
          <div className="flex-1 min-h-0"><SystemMonitorApp /></div>
        </div>
      )}

      {open && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md rounded-2xl bg-[#16151C]/95 backdrop-blur-2xl border border-white/15 shadow-2xl text-white overflow-hidden select-none">
          <div className="p-3 border-b border-white/10">
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 Rechercher une app ou fonction..." className="w-full px-3 py-2 rounded-xl bg-white/10 text-xs text-white placeholder-gray-400 focus:outline-none" />
          </div>
          <div className="p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-300">Applications & Raccourcis</span>
              <button onClick={toggle95} className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-cyan-300">{r95 ? "✨ Mode Moderne" : "💾 Mode Rétro 95"}</button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {APPS.filter(a => a.label.toLowerCase().includes(q.toLowerCase())).map(app => (
                <div key={app.id} className="relative group">
                  <button onClick={() => launch(app.label)} className="w-full flex flex-col items-center p-2 rounded-xl hover:bg-white/10 gap-1">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">{app.svg}</div>
                    <span className="text-[10px] font-medium truncate w-full text-center">{app.label.replace("Megasoft ", "")}</span>
                  </button>
                  <button onClick={() => togglePin(app.id)} title="Épingler" className={`absolute top-1 right-1 text-[10px] px-1 rounded ${pinned.includes(app.id) ? "text-cyan-400" : "text-gray-400 bg-white/10"}`}>📌</button>
                </div>
              ))}
            </div>
          </div>
          <div className="px-4 py-2.5 bg-[#121117] border-t border-white/10 flex justify-between items-center text-xs">
            <span className="font-semibold text-gray-300">👤 Djerbi Admin</span>
            <div className="flex gap-1.5">
              <button onClick={() => launch("Paramètres")} className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px]">⚙️ Réglages</button>
              <button onClick={() => window.location.reload()} className="px-2.5 py-1 rounded-lg bg-red-600/80 text-[11px] font-semibold">🔒 Verrouiller</button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 h-14 z-50 flex items-center gap-1.5 px-4 bg-[#121117] select-none">
        <button onClick={() => setOpen(!open)} title="Menu Démarrer" className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${open ? "bg-white/15" : "hover:bg-white/10"}`}>
          <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none">
            <defs><linearGradient id="mRib" x1="0" y1="0" x2="32" y2="32"><stop offset="0%" stopColor="#2563EB"/><stop offset="100%" stopColor="#06B6D4"/></linearGradient></defs>
            <path d="M5 23V9.5C5 7.8 7.1 7 8.2 8.3L16 17.5L23.8 8.3C24.9 7 27 7.8 27 9.5V23" stroke="url(#mRib)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5 17.5L12.5 24.5C14.5 26.2 17.5 26.2 19.5 24.5L27 17.5" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7"/>
          </svg>
        </button>

        <button onClick={() => setOpen(true)} className="flex items-center gap-2 h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-gray-300 mr-1">
          <span>🔍</span><span>Rechercher</span>
        </button>

        {pinned.map(id => {
          const app = APPS.find(a => a.id === id);
          if (!app) return null;
          return (
            <button key={id} onClick={() => launch(app.label)} title={app.label} className="relative w-10 h-10 rounded-lg hover:bg-white/10 flex items-center justify-center">
              {app.svg}
              <span className="absolute bottom-1 w-1.5 h-0.5 rounded-full bg-cyan-400" />
            </button>
          );
        })}
      </div>
    </>
  );
}
