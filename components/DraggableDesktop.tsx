"use client";
import React, { useEffect, useState } from "react";

export default function DraggableDesktop() {
  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    const saved: Record<string, { x: number; y: number }> = JSON.parse(
      localStorage.getItem("megasoft_icon_positions") || "{}"
    );
    if (Object.keys(saved).length > 0) setHasMoved(true);

    // Repère les icônes posées sur le bureau (dans la colonne gauche de main)
    const getIcons = () =>
      Array.from(document.querySelectorAll("main > div button")).filter(
        (btn) => btn.closest("nav, aside, footer, header") === null && (btn as HTMLElement).offsetHeight > 45
      ) as HTMLElement[];

    const applySaved = () => {
      getIcons().forEach((el, idx) => {
        const key = el.textContent?.trim() || `icon_${idx}`;
        el.dataset.dragKey = key;
        if (saved[key]) {
          el.style.position = "fixed";
          el.style.left = `${saved[key].x}px`;
          el.style.top = `${saved[key].y}px`;
          el.style.zIndex = "15";
        }
      });
    };

    applySaved();
    const timer = setTimeout(applySaved, 600);

    let activeEl: HTMLElement | null = null;
    let startX = 0, startY = 0, origX = 0, origY = 0, dragged = false;

    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement)?.closest("button") as HTMLElement | null;
      if (!btn || !btn.dataset.dragKey) return;
      activeEl = btn;
      dragged = false;
      const rect = btn.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origX = rect.left;
      origY = rect.top;
    };

    const onMove = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        dragged = true;
        const nx = Math.max(8, Math.min(window.innerWidth - 90, origX + dx));
        const ny = Math.max(8, Math.min(window.innerHeight - 130, origY + dy));
        activeEl.style.position = "fixed";
        activeEl.style.left = `${nx}px`;
        activeEl.style.top = `${ny}px`;
        activeEl.style.zIndex = "20";
      }
    };

    const onUp = () => {
      if (activeEl && dragged) {
        const key = activeEl.dataset.dragKey!;
        saved[key] = {
          x: parseInt(activeEl.style.left || "0", 10),
          y: parseInt(activeEl.style.top || "0", 10),
        };
        localStorage.setItem("megasoft_icon_positions", JSON.stringify(saved));
        setHasMoved(true);
        // Empêche l'ouverture de l'app juste après un glissement
        const blockClick = (ev: MouseEvent) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        activeEl.addEventListener("click", blockClick, { capture: true, once: true });
      }
      activeEl = null;
    };

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const resetGrid = () => {
    localStorage.removeItem("megasoft_icon_positions");
    window.location.reload();
  };

  if (!hasMoved) return null;
  return (
    <button
      onClick={resetGrid}
      title="Remettre les icônes en grille"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-[#121117]/75 hover:bg-[#2B2A33] backdrop-blur-md border border-white/10 text-[11px] text-gray-300 shadow"
    >
      📐 Réaligner les icônes
    </button>
  );
}
