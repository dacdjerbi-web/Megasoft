"use client";
import React, { useState, useEffect } from "react";

export default function SystemMonitorApp() {
  const [cpu, setCpu] = useState(14);
  const [ram, setRam] = useState(38);
  const [battery, setBattery] = useState<string>("100 %");

  useEffect(() => {
    const t = setInterval(() => {
      setCpu(Math.floor(8 + Math.random() * 24));
      setRam(Math.floor(34 + Math.random() * 12));
    }, 1500);

    if ("getBattery" in navigator) {
      (navigator as any).getBattery().then((b: any) => {
        setBattery(`${Math.round(b.level * 100)} % ${b.charging ? "⚡" : ""}`);
      }).catch(() => {});
    }
    return () => clearInterval(t);
  }, []);

  const procs = [
    { name: "Megasoft Kernel (Linux/Web)", cpu: `${Math.max(2, Math.round(cpu * 0.4))} %`, mem: "142 Mo", status: "Actif" },
    { name: "Djerbi AI Engine (Groq)", cpu: `${Math.max(1, Math.round(cpu * 0.3))} %`, mem: "98 Mo", status: "Prêt" },
    { name: "Interface Bureau & Widgets", cpu: `${Math.max(1, Math.round(cpu * 0.2))} %`, mem: "84 Mo", status: "Actif" },
    { name: "Explorateur & Sécurité", cpu: "1 %", mem: "46 Mo", status: "Actif" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#16151C] text-white text-xs p-5 space-y-5 select-none overflow-y-auto">
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#1C1B22] border border-white/10">
          <div className="text-gray-400 mb-1">Processeur (CPU)</div>
          <div className="text-2xl font-bold text-cyan-400">{cpu} %</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${cpu}%` }} />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#1C1B22] border border-white/10">
          <div className="text-gray-400 mb-1">Mémoire (RAM)</div>
          <div className="text-2xl font-bold text-blue-400">{ram} %</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${ram}%` }} />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#1C1B22] border border-white/10">
          <div className="text-gray-400 mb-1">Batterie & État</div>
          <div className="text-2xl font-bold text-emerald-400">{battery}</div>
          <div className="text-[11px] text-gray-400 mt-1.5">Djerbi Tech • Stable</div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#1C1B22] border border-white/10 overflow-hidden">
        <div className="px-4 py-2.5 bg-[#121117] border-b border-white/10 font-bold text-gray-300">
          Processus système actifs
        </div>
        <div className="divide-y divide-white/5">
          {procs.map((p, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2.5">
              <span className="font-medium text-gray-200">{p.name}</span>
              <div className="flex gap-6 text-gray-400 font-mono">
                <span>{p.cpu}</span>
                <span>{p.mem}</span>
                <span className="text-emerald-400">{p.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
