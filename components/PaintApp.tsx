"use client";
import React, { useRef, useState, useEffect } from "react";

const COLORS = ["#000000","#808080","#800000","#808000","#008000","#008080","#000080","#800080","#FFFFFF","#C0C0C0","#FF0000","#FFFF00","#00FF00","#00FFFF","#0000FF","#FF00FF"];

export default function PaintApp() {
  const ref = useRef<HTMLCanvasElement>(null);
  const snap = useRef<ImageData | null>(null);
  const [tool, setTool] = useState<"pen"|"eraser"|"line"|"rect"|"circle"|"text">("pen");
  const [color, setColor] = useState("#000000");
  const [size, setSize] = useState(3);
  const [draw, setDraw] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, c.width, c.height);
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: Math.round(((e.clientX - r.left) / r.width) * 760), y: Math.round(((e.clientY - r.top) / r.height) * 440) };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = ref.current!, ctx = c.getContext("2d")!, p = pos(e);
    if (tool === "text") {
      const t = prompt("Texte :");
      if (t) { ctx.fillStyle = color; ctx.font = `${size * 5 + 12}px sans-serif`; ctx.fillText(t, p.x, p.y); }
      return;
    }
    setDraw(true); setStart(p);
    snap.current = ctx.getImageData(0, 0, 760, 440);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.strokeStyle = tool === "eraser" ? "#FFFFFF" : color;
    ctx.lineWidth = tool === "eraser" ? size * 4 : size;
    ctx.lineCap = "round";
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draw) return;
    const ctx = ref.current!.getContext("2d")!, p = pos(e);
    if (tool === "pen" || tool === "eraser") { ctx.lineTo(p.x, p.y); ctx.stroke(); }
    else if (snap.current) {
      ctx.putImageData(snap.current, 0, 0); ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = size;
      if (tool === "line") { ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); }
      if (tool === "rect") ctx.strokeRect(start.x, start.y, p.x - start.x, p.y - start.y);
      if (tool === "circle") ctx.arc(start.x, start.y, Math.hypot(p.x - start.x, p.y - start.y), 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const saveImg = () => {
    const url = ref.current!.toDataURL("image/png");
    const list = JSON.parse(localStorage.getItem("megasoft_files_v2") || "[]");
    list.unshift({ id: Date.now().toString(), name: `Dessin_${Date.now()}.png`, type: "image", folder: "Images", size: "40 Ko", content: url });
    localStorage.setItem("megasoft_files_v2", JSON.stringify(list));
    alert("Enregistré dans Fichiers > Images !");
  };

  return (
    <div className="flex flex-col h-full bg-[#C0C0C0] text-black text-xs select-none">
      <div className="flex flex-wrap items-center gap-1.5 p-2 border-b-2 border-[#808080]">
        {[["pen","✏️ Crayon"],["eraser","🧽 Gomme"],["line","📏 Ligne"],["rect","⬜ Carré"],["circle","⭕ Rond"],["text","🔤 Texte"]].map(([id, lbl]) => (
          <button key={id} onClick={() => setTool(id as any)} className={`px-2 py-1 border ${tool === id ? "bg-white font-bold" : "bg-[#DFDFDF]"}`}>{lbl}</button>
        ))}
        <button onClick={() => { const ctx = ref.current!.getContext("2d")!; ctx.fillStyle = "#FFF"; ctx.fillRect(0, 0, 760, 440); }} className="px-2 py-1 bg-[#DFDFDF] border">🗑️ Effacer</button>
        <button onClick={saveImg} className="px-2.5 py-1 bg-[#000080] text-white font-bold ml-auto">💾 Sauver dans Fichiers</button>
      </div>
      <div className="flex-1 bg-[#808080] p-2 flex items-center justify-center overflow-auto">
        <canvas ref={ref} width={760} height={440} onPointerDown={down} onPointerMove={move} onPointerUp={() => setDraw(false)} className="bg-white cursor-crosshair touch-none max-w-full max-h-full" />
      </div>
      <div className="flex items-center gap-1.5 p-2 border-t-2 border-white flex-wrap">
        <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-7 h-7" />
        {COLORS.map(c => <button key={c} onClick={() => setColor(c)} style={{ backgroundColor: c }} className="w-5 h-5 border border-[#808080]" />)}
        <select value={size} onChange={e => setSize(Number(e.target.value))} className="ml-auto px-2 py-1 bg-white border">
          {[2, 4, 8, 14].map(n => <option key={n} value={n}>{n}px</option>)}
        </select>
      </div>
    </div>
  );
}
