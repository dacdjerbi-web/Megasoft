"use client";
import React, { useState } from "react";

export default function TerminalApp() {
  const [lines, setLines] = useState<string[]>([
    "Megasoft OS [Version 1.0.2026] — Djerbi Technologies",
    "Tape 'help' pour voir les commandes disponibles.",
  ]);
  const [cmd, setCmd] = useState("");

  const run = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cmd.trim();
    if (!raw) return;
    const c = raw.toLowerCase();
    let out = "";

    if (c === "help") out = "Commandes : help, sysinfo, date, clear, whoami, echo [texte]";
    else if (c === "sysinfo") out = "OS: Megasoft (Linux + Next.js) | Éditeur: Djerbi Tech | Statut: Opérationnel";
    else if (c === "date") out = new Date().toLocaleString("fr-FR");
    else if (c === "whoami") out = "djerbi-admin@megasoft";
    else if (c.startsWith("echo ")) out = raw.slice(5);
    else if (c === "clear") { setLines([]); setCmd(""); return; }
    else out = `Commande inconnue : '${raw}'. Tape 'help'.`;

    setLines([...lines, `C:\\Megasoft> ${raw}`, out]);
    setCmd("");
  };

  return (
    <div className="flex flex-col h-full bg-[#0C0C0C] text-emerald-400 font-mono text-xs p-4 select-text">
      <div className="flex-1 overflow-y-auto space-y-1.5 mb-2">
        {lines.map((l, i) => (
          <div key={i} className={l.startsWith("C:\\") ? "text-cyan-300 font-bold" : "text-emerald-400"}>{l}</div>
        ))}
      </div>
      <form onSubmit={run} className="flex items-center gap-2 border-t border-white/10 pt-2">
        <span className="text-cyan-400 font-bold">C:\Megasoft&gt;</span>
        <input
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          autoFocus
          placeholder="Tape une commande..."
          className="flex-1 bg-transparent text-white focus:outline-none"
        />
      </form>
    </div>
  );
}
