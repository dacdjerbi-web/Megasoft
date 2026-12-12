import { useId } from "react";
import { Noto_Sans } from "next/font/google";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: "600",
});

type MegasoftLogoProps = {
  compact?: boolean;
};

export default function MegasoftLogo({ compact = false }: MegasoftLogoProps) {
  const gradientId = `megasoft-gradient-${useId().replaceAll(":", "")}`;

  return (
    <span className={`megasoft-logo${compact ? " megasoft-logo-compact" : ""}`}>
      <svg
        aria-hidden="true"
        className="megasoft-mark"
        viewBox="0 0 36 28"
        fill="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="2" y1="5" x2="34" y2="24">
            <stop stopColor="#2563EB" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <path
          d="M3 24V10.5C3 4.7 10.6 2.7 13.5 7.7l7 12.1c2.8 4.9 10.2 2.9 10.2-2.7V4"
          stroke={`url(#${gradientId})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span className={`${notoSans.className} text-[#A3A3A3] font-semibold tracking-tight`}>
          Megasoft
        </span>
      )}
    </span>
  );
}
