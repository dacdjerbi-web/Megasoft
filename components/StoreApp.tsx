"use client";
import React, { useState } from "react";

export interface MiniApp {
  id: string;
  name: string;
  category: "Outils" | "Jeux" | "Études";
  icon: string;
  description: string;
  creator: string;
}

const DEFAULT_APPS: MiniApp[] = [
  { id: "calc", name: "Calculatrice Pro", category: "Outils", icon: "🧮", description: "Calculatrice rapide pour tes devoirs.", creator: "Megasoft" },
  { id: "tictactoe", name: "Morpion IA", category: "Jeux", icon: "❌", description: "Affronte l'ordinateur au morpion.", creator: "Megasoft" },
  { id: "pomodoro", name: "Minuteur Focus", category: "Études", icon: "⏱️", description: "Sessions de révision 25 min.", creator: "Megasoft" },
  { id: "passgen", name: "Générateur MDP", category: "Outils", icon: "🔐", description: "Crée des mots de passe ultra-sûrs.", creator: "Megasoft" },
];

export default function StoreApp({
  installedApps = [],
  onInstall,
}: {
  installedApps?: MiniApp[];
  onInstall?: (app: MiniApp) => void;
}) {
  const [apps, setApps] = useState<MiniApp[]>(DEFAULT_APPS);
  const [tab, setTab] = useState<"store" | "publish">("store");
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<"Outils" | "Jeux" | "Études">("Outils");

  const handleInstall = (app: MiniApp) => {
    if (!installedApps.some((installedApp) => installedApp.id === app.id)) {
      onInstall?.(app);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created: MiniApp = {
      id: Date.now().toString(),
      name: newName,
      category: newCat,
      icon: "🚀",
      description: "Application publiée gratuitement sur le Megasoft Store.",
      creator: "Toi",
    };
    setApps([created, ...apps]);
    setNewName("");
    setTab("store");
  };

  return (
    <div className="p-6 text-white bg-[#1C1B22] h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Megasoft Store</h2>
        <div className="flex gap-2">
          <button onClick={() => setTab("store")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "store" ? "bg-blue-600" : "bg-[#2B2A33]"}`}>Catalogue</button>
          <button onClick={() => setTab("publish")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "publish" ? "bg-blue-600" : "bg-[#2B2A33]"}`}>+ Publier (Gratuit)</button>
        </div>
      </div>

      {tab === "store" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {apps.map((app) => (
            <div key={app.id} className="p-4 rounded-xl bg-[#2B2A33] border border-[#3A3944] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{app.icon}</span>
                <div>
                  <h3 className="font-semibold">{app.name}</h3>
                  <p className="text-xs text-gray-400">{app.category} • par {app.creator}</p>
                  <p className="text-xs text-gray-300 mt-1">{app.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleInstall(app)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold ${installedApps.some((installedApp) => installedApp.id === app.id) ? "bg-emerald-600" : "bg-blue-600 hover:bg-blue-500"}`}
              >
                {installedApps.some((installedApp) => installedApp.id === app.id) ? "Installée" : "+ Installer"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handlePublish} className="max-w-md space-y-4 bg-[#2B2A33] p-5 rounded-xl border border-[#3A3944]">
          <h3 className="font-semibold text-lg">Publier une application gratuitement</h3>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nom de ton application" className="w-full p-2.5 rounded-lg bg-[#1C1B22] border border-[#3A3944] text-sm" />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value as MiniApp["category"])} className="w-full p-2.5 rounded-lg bg-[#1C1B22] border border-[#3A3944] text-sm">
            <option value="Outils">Outils</option>
            <option value="Jeux">Jeux</option>
            <option value="Études">Études</option>
          </select>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-blue-600 font-semibold text-sm">Publier sur le Store (0 €)</button>
        </form>
      )}
    </div>
  );
}
