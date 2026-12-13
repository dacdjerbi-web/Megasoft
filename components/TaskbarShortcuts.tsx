"use client";
import React, { useState, useEffect } from "react";

interface Shortcut {
  id: string;
  label: string;
  icon: string;
}

const ALL_APPS: Shortcut[] = [
  { id: "ai", label: "Megasoft AI", icon: "✨" },
  { id: "store", label: "Store", icon: "🏪" },
  { id: "studio", label: "Studio", icon: "💻" },
  { id: "docs", label: "Docs", icon: "📄" },
  { id: "sheets", label: "Sheets", icon: "📊" },
  { id: "files", label: "Fichiers", icon: "📁" },
  { id: "settings", label: "Paramètres", icon: "⚙️" },
];

export default function TaskbarShortcuts() {
  const [pinned, setPinned] = useState<string[]>(["ai", "store", "studio", "files"]);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("megasoft_pinned_bar");
      if (saved) setPinned(JSON.parse(saved));
    } catch {}
  }, []);

  const togglePin = (id: string) => {
    const next = pinned.includes(id) ? pinned.filter((x) => x !== id) : [...pinned, id];
    setPinned(next);
    try {
      localStorage.setItem("megasoft_pinned_bar", JSON.stringify(next));
    } catch {}
  };

  const triggerApp = (label: string) => {
    // Cherche et clique automatiquement sur l'icône correspondante du bureau
    const buttons = Array.from(document.querySelectorAll("button"));
    const target = buttons.find((b) => b.textContent?.toLowerCase().includes(label.toLowerCase()));
    if (target) target.click();
  };

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#121117]/85 backdrop-blur-xl border border-white/15 shadow-2xl select-none">
      {pinned.map((id) => {
        const app = ALL_APPS.find((a) => a.id === id);
        if (!app) return null;
        return (
          <div key={id} className="relative group">
            <button
              onClick={() => triggerApp(app.label)}
              title={`Ouvrir ${app.label}`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-white/10 transition text-xs text-white font-medium"
            >
              <span className="text-base">{app.icon}</span>
              <span className="hidden sm:inline">{app.label}</span>
            </button>
            <button
              onClick={() => togglePin(id)}
              title="Retirer le raccourci"
              className="hidden group-hover:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] items-center justify-center"
            >
              ✕
            </button>
          </div>
        );
      })}

      {/* Bouton + pour épingler/désépingler n'importe quelle app */}
      <div className="relative">
        <button
          onClick={() => setPickerOpen(!pickerOpen)}
          title="Gérer les raccourcis épinglés"
          className="w-8 h-8 rounded-xl bg-blue-600/30 hover:bg-blue-600 text-cyan-300 hover:text-white font-bold text-sm flex items-center justify-center border border-blue-500/40 transition"
        >
          +
        </button>

        {pickerOpen && (
          <div className="absolute bottom-11 right-0 w-48 p-2 rounded-2xl bg-[#1C1B22] border border-[#3A3944] shadow-2xl space-y-1">
            <div className="text-[11px] font-bold text-gray-400 px-2 py-1">Épingler en raccourci</div>
            {ALL_APPS.map((app) => {
              const isPinned = pinned.includes(app.id);
              return (
                <button
                  key={app.id}
                  onClick={() => togglePin(app.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs text-white"
                >
                  <span>{app.icon} {app.label}</span>
                  <span className={isPinned ? "text-emerald-400 font-bold" : "text-gray-500"}>
                    {isPinned ? "✓" : "+"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
