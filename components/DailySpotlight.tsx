"use client";
import React, { useEffect, useState } from "react";

const PHOTO_IDS = [
  "1531366936337-7c912a4589a7", "1506744038136-46273834b3fb", "1469474968028-56623f02e42e",
  "1507525428034-b723cf961d3e", "1470071459604-3b5ec3a7fe05", "1519681393784-d120267933ba",
  "1464822759023-fed622ff2c3b", "1501785888041-af3ef285b470", "1441974231531-c6227db76b6e",
  "1472214103451-9374bd1c798e", "1500530855697-b586d89ba3ee", "1433086966358-54859d0ed716",
  "1475924156734-496f6cac6ec1", "1518173946687-a4c8892bbd9f", "1505144808419-1957a94ca61e",
];

export function getDayOfYearUrl() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)); // 1 à 365
  const id = PHOTO_IDS[dayOfYear % PHOTO_IDS.length];
  return `https://unsplash.com{id}?auto=format&fit=crop&w=1920&q=80&sig=${dayOfYear}`;
}

export default function DailySpotlight() {
  const [isFav, setIsFav] = useState(false);
  const [todayUrl, setTodayUrl] = useState("");

  useEffect(() => {
    const daily = getDayOfYearUrl();
    setTodayUrl(daily);
    const fav = localStorage.getItem("megasoft_fav_wallpaper");
    setIsFav(Boolean(fav));
    const activeUrl = fav || daily;
    localStorage.setItem("megasoft_custom_wallpaper", activeUrl);

    const apply = () => {
      if (document.documentElement.classList.contains("retro-95")) return;
      const target = document.querySelector("main") as HTMLElement | null;
      if (target) {
        target.style.backgroundImage = `url('${activeUrl}')`;
        target.style.backgroundSize = "cover";
        target.style.backgroundPosition = "center";
      }
      document.querySelectorAll("button").forEach((b) => {
        if (b.textContent?.trim() === "Changer de paysage") (b as HTMLElement).style.display = "none";
      });
    };

    apply();
    const timer = setInterval(apply, 800);
    return () => clearInterval(timer);
  }, [isFav]);

  const toggleFav = () => {
    if (isFav) {
      localStorage.removeItem("megasoft_fav_wallpaper");
      setIsFav(false);
    } else {
      localStorage.setItem("megasoft_fav_wallpaper", todayUrl);
      setIsFav(true);
    }
  };

  return (
    <button
      onClick={toggleFav}
      title={isFav ? "Ce fond d'écran est gardé en favori" : "Garder ce fond d'écran en favori"}
      className="fixed bottom-16 right-4 z-10 px-3 py-1.5 rounded-full bg-[#121117]/80 hover:bg-[#2B2A33] backdrop-blur-md border border-white/10 text-xs text-white shadow-lg flex items-center gap-1.5"
    >
      <span>{isFav ? "❤️" : "🤍"}</span>
      <span>{isFav ? "Fond gardé en favori" : "Garder ce fond"}</span>
    </button>
  );
}
