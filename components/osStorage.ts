export const USER_NAME_STORAGE_KEY = "megasoft-user-name";
export const LOCK_CREDENTIAL_STORAGE_KEY = "megasoft-lock-credential";
export const WALLPAPER_STORAGE_KEY = "megasoft-wallpaper";
export const WALLPAPER_MODE_STORAGE_KEY = "megasoft-wallpaper-mode";
export const CUSTOM_WALLPAPER_STORAGE_KEY = "megasoft-custom-wallpaper";
export const DAILY_LANDSCAPE_SELECTION_STORAGE_KEY = "megasoft-daily-landscape-selection";
export const FILES_STORAGE_KEY = "megasoft-files";
export const SYSTEM_SETTINGS_STORAGE_KEY = "megasoft-system-settings";

const WALLPAPER_CHANGE_EVENT = "megasoft-wallpaper-change";
const FILES_CHANGE_EVENT = "megasoft-files-change";
const SYSTEM_SETTINGS_CHANGE_EVENT = "megasoft-system-settings-change";
const STORAGE_UNAVAILABLE = "__megasoft-storage-unavailable__";

export type DesktopIconSize = "small" | "normal" | "large";
export type AutoLockDelay = "never" | "1" | "5";

export type SystemSettings = {
  brightness: number;
  nightLight: boolean;
  desktopIconSize: DesktopIconSize;
  glassmorphism: boolean;
  systemSounds: boolean;
  doNotDisturb: boolean;
  autoLock: AutoLockDelay;
  wifiEnabled: boolean;
  airplaneMode: boolean;
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  brightness: 100,
  nightLight: false,
  desktopIconSize: "normal",
  glassmorphism: true,
  systemSounds: true,
  doNotDisturb: false,
  autoLock: "never",
  wifiEnabled: true,
  airplaneMode: false,
};

export function parseSystemSettings(raw: string | null): SystemSettings {
  if (!raw) return DEFAULT_SYSTEM_SETTINGS;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return DEFAULT_SYSTEM_SETTINGS;
    const values = saved as Partial<SystemSettings>;
    return {
      brightness: typeof values.brightness === "number" && Number.isFinite(values.brightness)
        ? Math.min(100, Math.max(40, Math.round(values.brightness)))
        : DEFAULT_SYSTEM_SETTINGS.brightness,
      nightLight: typeof values.nightLight === "boolean" ? values.nightLight : DEFAULT_SYSTEM_SETTINGS.nightLight,
      desktopIconSize: values.desktopIconSize === "small" || values.desktopIconSize === "large"
        ? values.desktopIconSize
        : "normal",
      glassmorphism: typeof values.glassmorphism === "boolean" ? values.glassmorphism : DEFAULT_SYSTEM_SETTINGS.glassmorphism,
      systemSounds: typeof values.systemSounds === "boolean" ? values.systemSounds : DEFAULT_SYSTEM_SETTINGS.systemSounds,
      doNotDisturb: typeof values.doNotDisturb === "boolean" ? values.doNotDisturb : DEFAULT_SYSTEM_SETTINGS.doNotDisturb,
      autoLock: values.autoLock === "1" || values.autoLock === "5" ? values.autoLock : "never",
      wifiEnabled: typeof values.wifiEnabled === "boolean" ? values.wifiEnabled : DEFAULT_SYSTEM_SETTINGS.wifiEnabled,
      airplaneMode: typeof values.airplaneMode === "boolean" ? values.airplaneMode : DEFAULT_SYSTEM_SETTINGS.airplaneMode,
    };
  } catch {
    return DEFAULT_SYSTEM_SETTINGS;
  }
}

export function subscribeToSystemSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SYSTEM_SETTINGS_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SYSTEM_SETTINGS_CHANGE_EVENT, onChange);
  };
}

export function getSystemSettingsSnapshot() {
  try {
    return JSON.stringify(parseSystemSettings(window.localStorage.getItem(SYSTEM_SETTINGS_STORAGE_KEY)));
  } catch {
    return JSON.stringify(DEFAULT_SYSTEM_SETTINGS);
  }
}

export function getServerSystemSettingsSnapshot() {
  return JSON.stringify(DEFAULT_SYSTEM_SETTINGS);
}

export function saveSystemSettings(patch: Partial<SystemSettings>) {
  const nextSettings = {
    ...parseSystemSettings(window.localStorage.getItem(SYSTEM_SETTINGS_STORAGE_KEY)),
    ...patch,
  };
  window.localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
  window.dispatchEvent(new Event(SYSTEM_SETTINGS_CHANGE_EVENT));
}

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
export type WallpaperMode = "daily" | "custom" | "abstract";

export const worldLandscapes = [
  {
    id: "myvatn-iceland",
    place: "Lac Mývatn",
    country: "Islande",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/039_Northern_lights_over_M%C3%BDvatn_%28Iceland%29_Photo_by_Giles_Laurent.jpg/1920px-039_Northern_lights_over_M%C3%BDvatn_%28Iceland%29_Photo_by_Giles_Laurent.jpg",
    source: "https://commons.wikimedia.org/wiki/File:039_Northern_lights_over_M%C3%BDvatn_(Iceland)_Photo_by_Giles_Laurent.jpg",
    author: "Giles Laurent",
    license: "CC BY-SA 4.0",
  },
  {
    id: "fuji-japan",
    place: "Mont Fuji, depuis Ōwakudani",
    country: "Japon",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg/1920px-View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg",
    source: "https://commons.wikimedia.org/wiki/File:View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg",
    author: "Suicasmo",
    license: "CC BY-SA 4.0",
  },
  {
    id: "etretat-france",
    place: "Falaises d’Étretat",
    country: "France",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Vue_d%27%C3%89tretat.jpg/1920px-Vue_d%27%C3%89tretat.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Vue_d%27%C3%89tretat.jpg",
    author: "Jörg Braukmann",
    license: "CC BY-SA 4.0",
  },
  {
    id: "erg-chebbi-morocco",
    place: "Dunes de l’Erg Chebbi, Sahara",
    country: "Maroc",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Erg_Chebbi_sunset.jpg/1920px-Erg_Chebbi_sunset.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Erg_Chebbi_sunset.jpg",
    author: "Thomas Fuhrmann",
    license: "CC BY-SA 4.0",
  },
  {
    id: "geirangerfjord-norway",
    place: "Geirangerfjord",
    country: "Norvège",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Geirangerfjord_.jpg/1920px-Geirangerfjord_.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Geirangerfjord_.jpg",
    author: "Andreas Trepte",
    license: "CC BY-SA 2.5",
  },
  {
    id: "grand-canyon-usa",
    place: "Grand Canyon, Arizona",
    country: "États-Unis",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Canyon_River_Tree_%28165872763%29.jpeg/1920px-Canyon_River_Tree_%28165872763%29.jpeg",
    source: "https://commons.wikimedia.org/wiki/File:Canyon_River_Tree_(165872763).jpeg",
    author: "Lennart Sikkema",
    license: "CC BY 3.0",
  },
  {
    id: "machu-picchu-peru",
    place: "Machu Picchu",
    country: "Pérou",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/1920px-Machu_Picchu%2C_2023_%28012%29.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Machu_Picchu,_2023_(012).jpg",
    author: "Draceane",
    license: "CC BY-SA 4.0",
  },
  {
    id: "taj-mahal-india",
    place: "Taj Mahal, Agra",
    country: "Inde",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/1920px-Taj_Mahal_%28Edited%29.jpeg",
    source: "https://commons.wikimedia.org/wiki/File:Taj_Mahal_(Edited).jpeg",
    author: "Yann, retouché par Jim Carter",
    license: "CC BY-SA 4.0",
  },
  {
    id: "great-barrier-reef-australia",
    place: "Grande Barrière de corail",
    country: "Australie",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4f/ISS-45_StoryOfWater%2C_Great_Barrier_Reef%2C_Australia.jpg",
    source: "https://commons.wikimedia.org/wiki/File:ISS-45_StoryOfWater,_Great_Barrier_Reef,_Australia.jpg",
    author: "NASA / Kjell Lindgren",
    license: "Domaine public",
  },
  {
    id: "moraine-lake-canada",
    place: "Lac Moraine, Alberta",
    country: "Canada",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Moraine_Lake_17092005.jpg/1920px-Moraine_Lake_17092005.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg",
    author: "Gorgo",
    license: "Domaine public",
  },
  {
    id: "iguazu-brazil",
    place: "Chutes d’Iguaçu",
    country: "Brésil",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/91/Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg",
    author: "Mario Roberto Durán Ortiz",
    license: "CC BY-SA 4.0",
  },
  {
    id: "dolomites-italy",
    place: "Dolomites, Cortina d’Ampezzo",
    country: "Italie",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Faloria_Cortina_d%27Ampezzo_10.jpg/1920px-Faloria_Cortina_d%27Ampezzo_10.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Faloria_Cortina_d%27Ampezzo_10.jpg",
    author: "Kallerna",
    license: "CC BY-SA 4.0",
  },
] as const;

export type WorldLandscape = (typeof worldLandscapes)[number];

const DAY_MS = 86_400_000;
let observedUtcDay = Math.floor(Date.now() / DAY_MS);

export function getUtcDaySnapshot() {
  return observedUtcDay;
}

export function getServerUtcDaySnapshot() {
  return 0;
}

export function subscribeToUtcDay(onChange: () => void) {
  const timer = window.setInterval(() => {
    const nextDay = Math.floor(Date.now() / DAY_MS);
    if (nextDay !== observedUtcDay) {
      observedUtcDay = nextDay;
      onChange();
    }
  }, 60_000);
  return () => window.clearInterval(timer);
}

export function dailyLandscapeIndex(day: number, storedSelection: string) {
  const [storedDay, storedIndex] = storedSelection.split(":").map(Number);
  if (
    Number.isInteger(storedDay)
    && storedDay === day
    && Number.isInteger(storedIndex)
    && storedIndex >= 0
    && storedIndex < worldLandscapes.length
  ) {
    return storedIndex;
  }
  return Math.floor(day) % worldLandscapes.length;
}

export function getWallpaperModeSnapshot(): WallpaperMode {
  try {
    const savedMode = window.localStorage.getItem(WALLPAPER_MODE_STORAGE_KEY);
    if (savedMode === "daily" || savedMode === "custom" || savedMode === "abstract") return savedMode;
    return window.localStorage.getItem(CUSTOM_WALLPAPER_STORAGE_KEY) ? "custom" : "daily";
  } catch {
    return "daily";
  }
}

export function getServerWallpaperModeSnapshot(): WallpaperMode {
  return "daily";
}

export function saveWallpaperMode(mode: WallpaperMode) {
  window.localStorage.setItem(WALLPAPER_MODE_STORAGE_KEY, mode);
  window.dispatchEvent(new Event(WALLPAPER_CHANGE_EVENT));
}

export function getCustomWallpaperSnapshot() {
  try {
    return window.localStorage.getItem(CUSTOM_WALLPAPER_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getServerCustomWallpaperSnapshot() {
  return "";
}

export function saveCustomWallpaper(imageData: string) {
  window.localStorage.setItem(CUSTOM_WALLPAPER_STORAGE_KEY, imageData);
  window.localStorage.setItem(WALLPAPER_MODE_STORAGE_KEY, "custom");
  window.dispatchEvent(new Event(WALLPAPER_CHANGE_EVENT));
}

export function getDailyLandscapeSelectionSnapshot() {
  try {
    return window.localStorage.getItem(DAILY_LANDSCAPE_SELECTION_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getServerDailyLandscapeSelectionSnapshot() {
  return "";
}

export function saveDailyLandscapeSelection(day: number, index: number) {
  const safeIndex = ((index % worldLandscapes.length) + worldLandscapes.length) % worldLandscapes.length;
  window.localStorage.setItem(DAILY_LANDSCAPE_SELECTION_STORAGE_KEY, `${day}:${safeIndex}`);
  window.dispatchEvent(new Event(WALLPAPER_CHANGE_EVENT));
}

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
