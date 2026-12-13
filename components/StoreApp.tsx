"use client";
import React, { useState } from "react";
import PaintApp from "./PaintApp";

export interface StoreItem { id: string; name: string; category: "Outils" | "Jeux" | "Études"; icon: string; rating: string; description: string; }

export const STORE_CATALOG: StoreItem[] = [
  { id: "paint", name: "Paint 95", category: "Outils", icon: "🎨", rating: "4.9", description: "Dessin rétro Windows 95 avec formes et couleurs." },
  { id: "calc", name: "Calculatrice Pro", category: "Outils", icon: "🧮", rating: "4.8", description: "Calculatrice rapide pour tes devoirs." },
  { id: "tictactoe", name: "Morpion IA", category: "Jeux", icon: "❌", rating: "4.7", description: "Affronte l'IA au morpion." },
  { id: "pomodoro", name: "Minuteur Focus", category: "Études", icon: "⏱️", rating: "4.9", description: "Révisions 25 min Pomodoro." },
];

export function InstalledMiniAppRunner({ appId }: { appId: string }) {
  const [calc, setCalc] = useState("");
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [sec, setSec] = useState(1500);
  const [run, setRun] = useState(false);

  React.useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [run]);

  if (appId === "paint") return <PaintApp />;
  if (appId === "calc") {
    const press = (b: string) => {
      if (b === "=") { try { setCalc(String(Function(`"use strict";return (${calc})`)())); } catch { setCalc("Erreur"); } }
      else setCalc((v) => v + b);
    };
    return (
      <div className="p-5 max-w-xs mx-auto text-white">
        <div className="bg-[#121117] p-3 rounded-xl text-right text-xl font-mono mb-2 border border-[#3A3944]">{calc || "0"}</div>
        <button onClick={() => setCalc("")} className="w-full mb-2 py-1.5 rounded bg-red-600/80 text-xs font-bold">Effacer</button>
        <div className="grid grid-cols-4 gap-1.5">{["7","8","9","/","4","5","6","*","1","2","3","-","0",".","=","+"].map((b) => <button key={b} onClick={() => press(b)} className="p-2.5 rounded-lg bg-[#2B2A33] hover:bg-blue-600 font-bold">{b}</button>)}</div>
      </div>
    );
  }
  if (appId === "tictactoe") {
    const play = (i: number) => {
      if (board[i]) return;
      const next = [...board]; next[i] = "X";
      const empty = next.map((v, idx) => (v === null ? idx : -1)).filter((v) => v !== -1);
      if (empty.length) next[empty[Math.floor(Math.random() * empty.length)]] = "O";
      setBoard(next);
    };
    return (
      <div className="p-5 text-center text-white">
        <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto mb-3">{board.map((c, i) => <button key={i} onClick={() => play(i)} className="h-14 rounded-xl bg-[#2B2A33] border border-[#3A3944] text-xl font-bold">{c}</button>)}</div>
        <button onClick={() => setBoard(Array(9).fill(null))} className="px-4 py-1.5 rounded-lg bg-blue-600 text-xs font-bold">Rejouer</button>
      </div>
    );
  }
  return (
    <div className="p-6 text-center text-white">
      <div className="text-4xl font-mono font-bold mb-4">{String(Math.floor(sec / 60)).padStart(2, "0")}:{String(sec % 60).padStart(2, "0")}</div>
      <button onClick={() => setRun(!run)} className="px-4 py-2 rounded-xl bg-blue-600 font-bold mr-2">{run ? "Pause" : "Démarrer"}</button>
      <button onClick={() => { setRun(false); setSec(1500); }} className="px-4 py-2 rounded-xl bg-[#2B2A33] font-bold">Reset</button>
    </div>
  );
}

export default function StoreApp({ installedIds = [], onInstall, onOpenApp }: { installedIds?: string[]; onInstall?: (item: StoreItem) => void; onOpenApp?: (appId: string) => void; }) {
  const [tab, setTab] = useState<"home" | "installed" | "pub">("home");
  const [cat, setCat] = useState("Tout");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<StoreItem | null>(null);
  const [custom, setCustom] = useState<StoreItem[]>([]);
  const [name, setName] = useState("");

  const list = [...custom, ...STORE_CATALOG].filter((a) => (cat === "Tout" || a.category === cat) && a.name.toLowerCase().includes(q.toLowerCase()) && (tab !== "installed" || installedIds.includes(a.id)));

  const publish = (e: React.FormEvent) => {
    e.preventDefault(); if (!name.trim()) return;
    setCustom([{ id: "c_" + Date.now(), name, category: "Outils", icon: "🚀", rating: "5.0", description: "App publiée gratuitement." }, ...custom]);
    setName(""); setTab("home");
  };

  return (
    <div className="flex h-full bg-[#1C1B22] text-white text-xs select-none overflow-hidden">
      <aside className="w-32 shrink-0 bg-[#121117] border-r border-[#3A3944] p-2 space-y-1">
        <div className="px-2 py-1 font-bold text-sm text-cyan-400">Store</div>
        {[["home", "🏠 Accueil"], ["installed", `✅ Installées (${installedIds.length})`], ["pub", "➕ Publier"]].map(([id, lbl]) => (
          <button key={id} onClick={() => { setTab(id as any); setSel(null); }} className={`w-full text-left px-2.5 py-2 rounded-lg font-semibold ${tab === id ? "bg-blue-600" : "hover:bg-white/10 text-gray-300"}`}>{lbl}</button>
        ))}
      </aside>

      <main className="flex-1 p-4 overflow-y-auto space-y-3">
        {sel ? (
          <div className="p-4 rounded-2xl bg-[#2B2A33] border border-[#3A3944] space-y-3">
            <button onClick={() => setSel(null)} className="text-cyan-400">← Retour</button>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="text-3xl">{sel.icon}</span><div><h2 className="text-base font-bold">{sel.name}</h2><p className="text-gray-400">{sel.category} • ★ {sel.rating}</p></div></div>
              <button onClick={() => (installedIds.includes(sel.id) ? onOpenApp?.(sel.id) : onInstall?.(sel))} className={`px-4 py-1.5 rounded-xl font-bold ${installedIds.includes(sel.id) ? "bg-emerald-600" : "bg-blue-600"}`}>{installedIds.includes(sel.id) ? "Ouvrir" : "Obtenir"}</button>
            </div>
            <p className="text-gray-200">{sel.description}</p>
          </div>
        ) : tab === "pub" ? (
          <form onSubmit={publish} className="max-w-xs p-4 rounded-2xl bg-[#2B2A33] border border-[#3A3944] space-y-2">
            <h3 className="font-bold">Publier une app (0 €)</h3>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom de l'app" className="w-full p-2 rounded-lg bg-[#121117] border border-[#3A3944]" />
            <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 font-bold">Publier</button>
          </form>
        ) : (
          <>
            {tab === "home" && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-700/40 to-cyan-600/30 border border-cyan-400/30 flex items-center justify-between">
                <div><span className="text-[10px] font-bold text-cyan-300">À LA UNE</span><h3 className="text-sm font-bold">🎨 Paint 95 — Atelier Rétro</h3></div>
                <button onClick={() => (installedIds.includes("paint") ? onOpenApp?.("paint") : onInstall?.(STORE_CATALOG[0]))} className="px-3.5 py-1.5 rounded-xl bg-blue-600 font-bold">{installedIds.includes("paint") ? "Ouvrir" : "Installer"}</button>
              </div>
            )}
            <div className="flex gap-1.5 flex-wrap">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Rechercher..." className="flex-1 min-w-[120px] px-2.5 py-1 rounded-lg bg-[#2B2A33] border border-[#3A3944]" />
              {["Tout", "Outils", "Jeux", "Études"].map((c) => <button key={c} onClick={() => setCat(c)} className={`px-2.5 py-1 rounded-lg font-semibold ${cat === c ? "bg-blue-600" : "bg-[#2B2A33]"}`}>{c}</button>)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {list.map((app) => {
                const inst = installedIds.includes(app.id);
                return (
                  <div key={app.id} onClick={() => setSel(app)} className="p-3 rounded-xl bg-[#2B2A33] hover:bg-[#34333E] border border-[#3A3944] cursor-pointer flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5"><span className="text-2xl">{app.icon}</span><div><div className="font-bold">{app.name}</div><div className="text-[10px] text-gray-400">{app.category} • ★ {app.rating}</div></div></div>
                    <button onClick={(e) => { e.stopPropagation(); inst ? onOpenApp?.(app.id) : onInstall?.(app); }} className={`px-3 py-1 rounded-lg font-bold ${inst ? "bg-emerald-600" : "bg-blue-600"}`}>{inst ? "Ouvrir" : "Obtenir"}</button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
