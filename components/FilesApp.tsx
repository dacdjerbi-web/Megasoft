"use client";
import React, { useState, useEffect, useRef } from "react";

interface VFile { id: string; name: string; type: "image" | "text"; folder: string; size: string; content?: string; trashed?: boolean; }

export default function FilesApp() {
  const [files, setFiles] = useState<VFile[]>([
    { id: "1", name: "Bienvenue.txt", type: "text", folder: "Documents", size: "2 Ko", content: "Megasoft par Djerbi Technologies" },
  ]);
  const [path, setPath] = useState("Ce PC");
  const [sel, setSel] = useState<VFile | null>(null);
  const [usb, setUsb] = useState<string[]>([]);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { const s = localStorage.getItem("megasoft_files_v2"); if (s) setFiles(JSON.parse(s)); } catch {}
  }, []);

  const save = (list: VFile[]) => {
    setFiles(list);
    try { localStorage.setItem("megasoft_files_v2", JSON.stringify(list)); } catch {}
  };

  const mountUsb = async () => {
    try {
      if ("showDirectoryPicker" in window) {
        const dir = await (window as any).showDirectoryPicker();
        const items: string[] = [];
        for await (const e of dir.values()) items.push(`${e.kind === "directory" ? "📁" : "📄"} ${e.name}`);
        setUsb(items); setPath("Lecteur USB");
      } else alert("Sur iPad, utilise '+ Importer' juste à côté pour ouvrir ta photothèque.");
    } catch {}
  };

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const isImg = f.type.startsWith("image/");
      save([{ id: Date.now().toString(), name: f.name, type: isImg ? "image" : "text", folder: isImg ? "Images" : "Documents", size: `${Math.max(1, Math.round(f.size / 1024))} Ko`, content: String(r.result) }, ...files]);
    };
    f.type.startsWith("image/") ? r.readAsDataURL(f) : r.readAsText(f);
  };

  const newDoc = () => {
    const name = prompt("Nom du fichier :", "Note.txt"); if (!name) return;
    save([{ id: Date.now().toString(), name, type: "text", folder: path === "Ce PC" || path === "Corbeille" ? "Documents" : path, size: "1 Ko", content: "" }, ...files]);
  };

  const visible = path === "Corbeille" ? files.filter(f => f.trashed) : files.filter(f => !f.trashed && f.folder === path);

  return (
    <div className="flex flex-col h-full bg-[#1C1B22] text-white text-xs select-none">
      <div className="flex flex-wrap gap-2 p-3 bg-[#121117] border-b border-[#3A3944]">
        <button onClick={newDoc} className="px-3 py-1.5 rounded-lg bg-blue-600 font-semibold">+ Nouveau</button>
        <button onClick={() => ref.current?.click()} className="px-3 py-1.5 rounded-lg bg-[#2B2A33] border border-[#3A3944] font-semibold">📥 Importer (iPad/USB)</button>
        <button onClick={mountUsb} className="px-3 py-1.5 rounded-lg bg-[#2B2A33] border border-[#3A3944] font-semibold">🔌 Disque PC</button>
        <input ref={ref} type="file" onChange={onImport} className="hidden" />
      </div>

      <div className="px-4 py-2 bg-[#23222B] border-b border-[#3A3944] text-gray-300">
        <button onClick={() => setPath("Ce PC")} className="font-bold hover:text-white">🖥️ Ce PC</button>
        {path !== "Ce PC" && <span className="text-cyan-400 font-semibold"> › {path}</span>}
      </div>

      <div className="flex flex-1 min-h-0">
        <aside className="w-36 bg-[#16151C] border-r border-[#3A3944] p-2 space-y-1">
          {["Ce PC", "Bureau", "Documents", "Images", "Corbeille"].map(p => (
            <button key={p} onClick={() => { setPath(p); setSel(null); }} className={`w-full text-left px-3 py-2 rounded-lg ${path === p ? "bg-blue-600/30 text-cyan-300 font-bold" : "hover:bg-[#2B2A33] text-gray-300"}`}>{p}</button>
          ))}
        </aside>

        <main className="flex-1 p-4 overflow-y-auto">
          {path === "Ce PC" ? (
            <div className="space-y-4">
              <div onClick={() => setPath("Documents")} className="p-4 rounded-xl bg-[#2B2A33] border border-[#3A3944] cursor-pointer max-w-sm">
                <div className="flex justify-between font-bold mb-1"><span>💽 Disque Local (C:)</span><span className="text-cyan-400">Djerbi OS</span></div>
                <div className="w-full h-2 bg-[#121117] rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-1/4" /></div>
                <div className="text-[11px] text-gray-400 mt-1">75 Go libres sur 100 Go</div>
              </div>
              <div className="grid grid-cols-3 gap-3 max-w-md">
                {["Bureau", "Documents", "Images"].map(d => (
                  <button key={d} onClick={() => setPath(d)} className="p-3 rounded-xl bg-[#2B2A33] border border-[#3A3944] font-semibold">📁 {d}</button>
                ))}
              </div>
            </div>
          ) : path === "Lecteur USB" ? (
            <div className="space-y-1">{usb.map((u, i) => <div key={i} className="p-2 bg-[#2B2A33] rounded-lg">{u}</div>)}</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {visible.map(f => (
                <div key={f.id} onClick={() => setSel(f)} className={`p-3 rounded-xl border cursor-pointer text-center ${sel?.id === f.id ? "bg-blue-600/20 border-blue-500" : "bg-[#2B2A33] border-[#3A3944]"}`}>
                  {f.type === "image" && f.content ? <img src={f.content} alt="" className="h-14 w-full object-cover rounded mb-1" /> : <div className="text-2xl mb-1">📄</div>}
                  <div className="truncate font-semibold">{f.name}</div>
                </div>
              ))}
            </div>
          )}
        </main>

        {sel && (
          <aside className="w-52 bg-[#16151C] border-l border-[#3A3944] p-3 space-y-2">
            <div className="flex justify-between font-bold"><span>Détails</span><button onClick={() => setSel(null)}>✕</button></div>
            <div className="font-semibold break-all">{sel.name}</div>
            {sel.type === "image" && <button onClick={() => { localStorage.setItem("megasoft_custom_wallpaper", sel.content || ""); alert("Fond d'écran enregistré !"); }} className="w-full py-1.5 rounded bg-blue-600 font-semibold">🖼️ Fond d'écran</button>}
            {sel.trashed ? (
              <button onClick={() => save(files.filter(x => x.id !== sel.id))} className="w-full py-1.5 rounded bg-red-600 font-semibold">Supprimer</button>
            ) : (
              <button onClick={() => save(files.map(x => x.id === sel.id ? { ...x, trashed: true } : x))} className="w-full py-1.5 rounded bg-red-600/80 font-semibold">🗑️ Corbeille</button>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
