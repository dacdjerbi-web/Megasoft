"use client";
import React, { useState, useRef } from "react";

interface MediaItem {
  name: string;
  url: string;
  isVideo: boolean;
}

export default function MediaPlayerApp() {
  const [playlist, setPlaylist] = useState<MediaItem[]>([]);
  const [current, setCurrent] = useState<MediaItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const added = files.map((f) => ({
      name: f.name,
      url: URL.createObjectURL(f),
      isVideo: f.type.startsWith("video/"),
    }));
    const updated = [...playlist, ...added];
    setPlaylist(updated);
    if (!current) setCurrent(added[0]);
  };

  return (
    <div className="flex flex-col h-full bg-[#16151C] text-white text-xs select-none overflow-hidden">
      {/* Barre supérieure */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#121117] border-b border-white/10">
        <span className="font-bold text-cyan-400">🎵 Megasoft Media Player</span>
        <button
          onClick={() => inputRef.current?.click()}
          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold"
        >
          + Ouvrir Musique / Vidéo (iPad / USB)
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,video/*"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
      </div>

      {/* Zone de lecture */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 bg-black/40 overflow-hidden">
        {!current ? (
          <div className="text-center text-gray-400 space-y-2">
            <div className="text-5xl">🎧</div>
            <p className="font-semibold text-sm text-gray-200">Aucun média en cours</p>
            <p>Clique sur « + Ouvrir Musique / Vidéo » pour charger des fichiers depuis ton appareil.</p>
          </div>
        ) : current.isVideo ? (
          <video
            key={current.url}
            src={current.url}
            controls
            autoPlay
            className="max-h-full max-w-full rounded-xl shadow-2xl border border-white/10"
          />
        ) : (
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#1C1B22] border border-white/10 text-center space-y-4 shadow-xl">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-4xl shadow-lg">
              🎶
            </div>
            <div className="font-bold text-sm truncate">{current.name}</div>
            <audio key={current.url} src={current.url} controls autoPlay className="w-full" />
          </div>
        )}
      </div>

      {/* Liste de lecture en bas */}
      {playlist.length > 0 && (
        <div className="h-32 bg-[#121117] border-t border-white/10 p-2 overflow-y-auto space-y-1">
          <div className="text-[10px] font-bold text-gray-400 px-2">LISTE DE LECTURE ({playlist.length})</div>
          {playlist.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(item)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left ${
                current?.url === item.url ? "bg-blue-600/30 text-cyan-300 font-bold" : "hover:bg-white/5 text-gray-300"
              }`}
            >
              <span className="truncate">{item.isVideo ? "🎬" : "🎵"} {item.name}</span>
              <span className="text-[10px] text-gray-400">{item.isVideo ? "Vidéo" : "Audio"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
