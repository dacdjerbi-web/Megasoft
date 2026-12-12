export const USER_NAME_STORAGE_KEY = "megasoft-user-name";
export const LOCK_CREDENTIAL_STORAGE_KEY = "megasoft-lock-credential";
export const WALLPAPER_STORAGE_KEY = "megasoft-wallpaper";
export const FILES_STORAGE_KEY = "megasoft-files";

const WALLPAPER_CHANGE_EVENT = "megasoft-wallpaper-change";
const FILES_CHANGE_EVENT = "megasoft-files-change";
const STORAGE_UNAVAILABLE = "__megasoft-storage-unavailable__";

export const wallpaperChoices = [
  {
    id: "aurora",
    name: "Aurore boréale",
    background: "radial-gradient(ellipse at 18% 18%, #3159a8 0%, transparent 42%), radial-gradient(ellipse at 84% 78%, #146b82 0%, transparent 38%), linear-gradient(140deg, #080b17, #15182b 52%, #07131a)",
  },
  {
    id: "midnight",
    name: "Minuit profond",
    background: "radial-gradient(ellipse at 74% 16%, #293c78 0%, transparent 45%), radial-gradient(ellipse at 16% 88%, #24345b 0%, transparent 42%), linear-gradient(145deg, #070a13, #101629 54%, #090b18)",
  },
  {
    id: "violet",
    name: "Nébuleuse violette",
    background: "radial-gradient(ellipse at 20% 22%, #6841a1 0%, transparent 43%), radial-gradient(ellipse at 86% 76%, #273e83 0%, transparent 40%), linear-gradient(135deg, #0d0918, #1d1530 50%, #090d1c)",
  },
  {
    id: "ocean",
    name: "Océan nocturne",
    background: "radial-gradient(ellipse at 78% 24%, #147899 0%, transparent 43%), radial-gradient(ellipse at 12% 82%, #234b8b 0%, transparent 42%), linear-gradient(145deg, #06111b, #0d2032 55%, #070c18)",
  },
] as const;

export type WallpaperId = (typeof wallpaperChoices)[number]["id"];

export type DocumentFile = {
  id: string;
  kind: "document";
  name: string;
  content: string;
  updatedAt: number;
};

export type StudioFile = {
  id: string;
  kind: "studio";
  name: string;
  html: string;
  css: string;
  js: string;
  updatedAt: number;
};

export type SheetFile = {
  id: string;
  kind: "sheet";
  name: string;
  rows: string[][];
  updatedAt: number;
};

export type OsFile = DocumentFile | StudioFile | SheetFile;

export type ParsedFiles = {
  files: OsFile[];
  error: string;
};

export function subscribeToWallpaper(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(WALLPAPER_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(WALLPAPER_CHANGE_EVENT, onChange);
  };
}

export function getWallpaperSnapshot(): WallpaperId {
  try {
    const saved = window.localStorage.getItem(WALLPAPER_STORAGE_KEY);
    return wallpaperChoices.find((wallpaper) => wallpaper.id === saved)?.id ?? "aurora";
  } catch {
    return "aurora";
  }
}

export function getServerWallpaperSnapshot(): WallpaperId {
  return "aurora";
}

export function saveWallpaper(wallpaper: WallpaperId) {
  window.localStorage.setItem(WALLPAPER_STORAGE_KEY, wallpaper);
  window.dispatchEvent(new Event(WALLPAPER_CHANGE_EVENT));
}

export function subscribeToFiles(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(FILES_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(FILES_CHANGE_EVENT, onChange);
  };
}

export function getFilesSnapshot() {
  try {
    return window.localStorage.getItem(FILES_STORAGE_KEY) ?? "[]";
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

export function getServerFilesSnapshot() {
  return "[]";
}

export function parseOsFiles(raw: string): ParsedFiles {
  if (raw === STORAGE_UNAVAILABLE) {
    return { files: [], error: "Le stockage local est indisponible." };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isOsFile)) {
      return { files: [], error: "La bibliothèque Megasoft contient des données illisibles." };
    }
    return { files: parsed, error: "" };
  } catch {
    return { files: [], error: "La bibliothèque Megasoft contient des données illisibles." };
  }
}

function isOsFile(value: unknown): value is OsFile {
  if (!value || typeof value !== "object") return false;
  const file = value as Record<string, unknown>;
  if (
    typeof file.id !== "string"
    || typeof file.name !== "string"
    || typeof file.updatedAt !== "number"
    || !Number.isFinite(file.updatedAt)
    || !Number.isFinite(new Date(file.updatedAt).getTime())
  ) {
    return false;
  }
  if (file.kind === "document") return typeof file.content === "string";
  if (file.kind === "studio") {
    return typeof file.html === "string"
      && typeof file.css === "string"
      && typeof file.js === "string";
  }
  if (file.kind === "sheet") {
    return Array.isArray(file.rows)
      && file.rows.length > 0
      && file.rows.every((row) =>
        Array.isArray(row) && row.length > 0 && row.every((cell) => typeof cell === "string"),
      );
  }
  return false;
}

export function createOsFileId(kind: OsFile["kind"]) {
  const suffix = typeof window !== "undefined" && window.crypto?.randomUUID
    ? window.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${kind}-${suffix}`;
}

export function saveOsFile(file: OsFile) {
  const parsed = parseOsFiles(getFilesSnapshot());
  if (parsed.error) throw new Error(parsed.error);
  const nextFiles = [
    ...parsed.files.filter((savedFile) => savedFile.id !== file.id),
    file,
  ];
  window.localStorage.setItem(FILES_STORAGE_KEY, JSON.stringify(nextFiles));
  window.dispatchEvent(new Event(FILES_CHANGE_EVENT));
}

export function deleteOsFile(id: string) {
  const parsed = parseOsFiles(getFilesSnapshot());
  if (parsed.error) throw new Error(parsed.error);
  window.localStorage.setItem(
    FILES_STORAGE_KEY,
    JSON.stringify(parsed.files.filter((file) => file.id !== id)),
  );
  window.dispatchEvent(new Event(FILES_CHANGE_EVENT));
}

export type StoredLockCredential = {
  version: 1;
  mode: "pin" | "password";
  digest: string;
};

export async function hashLockCredential(value: string) {
  const digest = await window.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function saveLockPin(pin: string) {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("Le code PIN doit contenir exactement 4 chiffres.");
  }
  const credential: StoredLockCredential = {
    version: 1,
    mode: "pin",
    digest: await hashLockCredential(pin),
  };
  window.localStorage.setItem(
    LOCK_CREDENTIAL_STORAGE_KEY,
    JSON.stringify(credential),
  );
}

export function isStoredLockCredential(value: unknown): value is StoredLockCredential {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoredLockCredential>;
  return candidate.version === 1
    && (candidate.mode === "pin" || candidate.mode === "password")
    && typeof candidate.digest === "string"
    && /^[a-f\d]{64}$/i.test(candidate.digest);
}
