"use client";
import React, { useEffect, useState } from "react";

const APP_NAMES = ["megasoft ai", "megasoft store", "megasoft studio", "megasoft docs", "megasoft sheets", "fichiers", "paint 95", "calculatrice", "morpion", "minuteur", "générateur"];

export default function DraggableDesktop() {
  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    const saved: Record<string, { x: number; y: number }> = JSON.parse(
      localStorage.getItem("megasoft_icon_positions") || "{}"
    );
    if (Object.keys(saved).length > 0) setHasMoved(true);

    const floatToDesktop = (btn: HTMLElement, x: number, y: number) => {
      if (btn.parentElement !== document.body) {
        document.body.appendChild(btn);
      }
      btn.style.position = "fixed";
      btn.style.left = `${x}px`;
      btn.style.top = `${y}px`;
      btn.style.width = "84px";
      btn.style.zIndex = "5";
      btn.style.margin = "0";
    };

    const setupIcons = () => {
      document.querySelectorAll("button").forEach((btn) => {
        if (btn.closest(".fixed.bottom-0, [role='dialog']")) return;
        const rect = btn.getBoundingClientRect();
        const label = btn.textContent?.trim().toLowerCase() || "";
        const isDesktopIcon = rect.height >= 50 && rect.width <= 135 && APP_NAMES.some((n) => label.includes(n));
        if (!isDesktopIcon) return;

        const key = btn.textContent?.trim() || "icon";
        btn.dataset.dragKey = key;
        btn.style.touchAction = "none";
        btn.style.userSelect = "none";

        if (saved[key]) {
          floatToDesktop(btn, saved[key].x, saved[key].y);
        }
      });
    };

    setupIcons();
    const interval = setInterval(setupIcons, 800);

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
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        dragged = true;
        const nx = Math.max(8, Math.min(window.innerWidth - 95, origX + dx));
        const ny = Math.max(8, Math.min(window.innerHeight - 135, origY + dy));
        floatToDesktop(activeEl, nx, ny);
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
        const blockClick = (ev: MouseEvent) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        activeEl.addEventListener("click", blockClick, { capture: true, once: true });
      }
      activeEl = null;
    };

    window.addEventListener("pointerdown", onDown, { passive: false });
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  if (!hasMoved) return null;
  return (
    <button
      onClick={() => { localStorage.removeItem("megasoft_icon_positions"); window.location.reload(); }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-[#121117]/80 hover:bg-[#2B2A33] backdrop-blur-md border border-white/10 text-[11px] text-gray-300 shadow"
    >
      📐 Réaligner les icônes
    </button>
  );
}
