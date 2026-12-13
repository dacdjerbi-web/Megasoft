"use client";
import React, { useState, useEffect } from "react";

export default function LockScreen() {
  const [locked, setLocked] = useState(true);
  const [forgot, setForgot] = useState(false);
  const [time, setTime] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [bgUrl, setBgUrl] = useState("https://unsplash.com");
  const [user, setUser] = useState("Djerbi");
  const [pwd, setPwd] = useState("");
  const [rec, setRec] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const sync = () => {
      const bg = localStorage.getItem("megasoft_fav_wallpaper") || localStorage.getItem("megasoft_custom_wallpaper");
      if (bg) setBgUrl(bg);
      const u = localStorage.getItem("megasoft_auth_user");
      if (u) setUser(u);
    };
    sync();

    const tick = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
      setDateStr(d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  if (!locked) return null;

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    const realPass = (localStorage.getItem("megasoft_auth_pass") || "1234").trim();
    if (pwd.trim() === realPass) {
      setLocked(false);
      setPwd("");
      setMsg("");
    } else {
      setMsg("Mot de passe incorrect (par défaut : 1234)");
      setPwd("");
    }
  };

  const reset = (e: React.FormEvent) => {
    e.preventDefault();
    const sec = (localStorage.getItem("megasoft_auth_secret") || "megasoft").trim().toLowerCase();
    if (rec.trim().toLowerCase() === sec && newPwd.trim().length >= 3) {
      localStorage.setItem("megasoft_auth_pass", newPwd.trim());
      setMsg("Mot de passe modifié !");
      setForgot(false);
      setRec("");
      setNewPwd("");
    } else {
      setMsg("Mot secret incorrect (par défaut : megasoft)");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between py-12 px-6 bg-cover bg-center text-white select-none"
      style={{ backgroundImage: `url('${bgUrl}')` }}
    >
      <div className="fixed inset-0 bg-black/35 backdrop-blur-md" />

      {/* Grande Horloge en haut */}
      <div className="relative z-10 text-center mt-4">
        <div className="text-7xl sm:text-8xl font-semibold tracking-tight drop-shadow-xl">{time}</div>
        <div className="text-lg font-normal capitalize mt-1 drop-shadow">{dateStr}</div>
      </div>

      {/* Connexion directe au centre (1 seul mot de passe) */}
      <div className="relative z-10 w-full max-w-xs text-center space-y-3 my-auto">
        <div className="w-24 h-24 mx-auto rounded-full bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-xl">
          <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </div>

        <h2 className="text-xl font-medium drop-shadow">{user}</h2>

        {!forgot ? (
          <form onSubmit={login} className="space-y-2.5">
            <div className="flex items-center bg-white text-black shadow-xl overflow-hidden h-9">
              <input
                type="password"
                value={pwd}
                onChange={(e) => { setPwd(e.target.value); setMsg(""); }}
                placeholder="Mot de passe"
                autoFocus
                className="flex-1 h-full px-3 text-xs text-black placeholder-gray-500 focus:outline-none"
              />
              <button type="submit" className="w-9 h-9 bg-gray-200 hover:bg-gray-300 text-black font-bold border-l border-gray-300">
                →
              </button>
            </div>
            {msg && <p className="text-xs text-red-300 font-semibold drop-shadow">{msg}</p>}
            <button type="button" onClick={() => { setForgot(true); setMsg(""); }} className="text-xs text-white/85 hover:underline drop-shadow">
              Mot de passe oublié ?
            </button>
          </form>
        ) : (
          <form onSubmit={reset} className="space-y-2 text-left">
            <input value={rec} onChange={(e) => setRec(e.target.value)} placeholder="Mot secret (megasoft)" className="w-full h-9 px-3 bg-white text-black text-xs focus:outline-none" />
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Nouveau mot de passe" className="w-full h-9 px-3 bg-white text-black text-xs focus:outline-none" />
            {msg && <p className="text-xs text-red-300 text-center">{msg}</p>}
            <button type="submit" className="w-full h-9 bg-blue-600 text-white text-xs font-bold">Valider</button>
            <button type="button" onClick={() => setForgot(false)} className="w-full text-center text-xs text-white/80 pt-1">Annuler</button>
          </form>
        )}
      </div>

      <div className="relative z-10 h-4" />
    </div>
  );
}
