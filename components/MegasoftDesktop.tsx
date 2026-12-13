"use client";
import TaskbarShortcuts from "./TaskbarShortcuts";
import DesktopWidgets from "./DesktopWidgets";

import {
  Activity,
  ArrowRight,
  ArrowUp,
  BatteryFull,
  Check,
  ChevronDown,
  Code2,
  Command,
  Download,
  FilePlus2,
  FileText,
  FolderPlus,
  FolderOpen,
  Home,
  ImagePlus,
  LayoutGrid,
  LockKeyhole,
  MapPin,
  Maximize2,
  MessageSquare,
  MoreHorizontal,
  Moon,
  Minus,
  Minimize2,
  PanelRight,
  Plane,
  Plus,
  Power,
  RotateCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  Table2,
  Terminal,
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import MegasoftLogo from "@/components/MegasoftLogo";
import FilesApp from "@/components/FilesApp";
import LockScreen from "@/components/LockScreen";
import SettingsApp from "@/components/SettingsApp";
import StoreApp, { type MiniApp } from "@/components/StoreApp";
import {
  createOsFileId,
  deleteOsFile,
  dailyLandscapeIndex,
  getCustomWallpaperSnapshot,
  getDailyLandscapeSelectionSnapshot,
  getFilesSnapshot,
  getServerCustomWallpaperSnapshot,
  getServerDailyLandscapeSelectionSnapshot,
  getServerFilesSnapshot,
  getServerWallpaperSnapshot,
  getServerWallpaperModeSnapshot,
  getServerUtcDaySnapshot,
  getWallpaperModeSnapshot,
  getWallpaperSnapshot,
  getUtcDaySnapshot,
  parseOsFiles,
  saveCustomWallpaper,
  saveDailyLandscapeSelection,
  saveLockPin,
  saveSystemSettings,
  parseSystemSettings,
  getSystemSettingsSnapshot,
  getServerSystemSettingsSnapshot,
  subscribeToSystemSettings,
  saveOsFile,
  saveWallpaper,
  saveWallpaperMode,
  subscribeToFiles,
  subscribeToWallpaper,
  subscribeToUtcDay,
  wallpaperChoices,
  worldLandscapes,
  type DocumentFile,
  type SystemSettings,
  type OsFile,
  type SheetFile,
  type StudioFile,
  type WallpaperId,
  type WallpaperMode,
  USER_NAME_STORAGE_KEY,
} from "@/components/osStorage";

type AppId = "home" | "ai" | "docs" | "sheets" | "studio" | "chat" | "terminal" | "files" | "settings" | "store";
type WindowId = AppId | `mini:${string}`;
type WindowState = {
  id: WindowId;
  appId: WindowId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMaximized: boolean;
  isMinimized: boolean;
  zIndex: number;
};
type WindowDragSession = {
  id: WindowId;
  pointerId: number;
  offsetX: number;
  offsetY: number;
};
type WindowResizeSession = {
  id: WindowId;
  pointerId: number;
  startX: number;
  startY: number;
  width: number;
  height: number;
};
type DesktopIconPosition = { x: number; y: number };
type DesktopIconDragSession = {
  id: string;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  didMove: boolean;
};
type DesktopIconLayout = Record<string, DesktopIconPosition>;
type MessageRole = "user" | "assistant";
type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
};
type ApiResponse = {
  reply?: string;
  model?: string;
  error?: string;
  code?: {
    html?: string;
    css?: string;
    js?: string;
  } | null;
};
type AppDefinition = {
  id: AppId;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  color: string;
};

const apps: AppDefinition[] = [
  {
    id: "home",
    label: "Accueil",
    shortLabel: "Accueil",
    description: "Votre espace de travail",
    icon: Home,
    color: "blue",
  },
  {
    id: "ai",
    label: "Megasoft AI",
    shortLabel: "AI",
    description: "Assistant intelligent",
    icon: Sparkles,
    color: "cyan",
  },
  {
    id: "docs",
    label: "Megasoft Docs",
    shortLabel: "Docs",
    description: "Documents et notes",
    icon: FileText,
    color: "violet",
  },
  {
    id: "sheets",
    label: "Megasoft Sheets",
    shortLabel: "Sheets",
    description: "Tableurs et données",
    icon: Table2,
    color: "green",
  },
  {
    id: "studio",
    label: "Megasoft Studio",
    shortLabel: "Studio",
    description: "Code et aperçu live",
    icon: Code2,
    color: "orange",
  },
  {
    id: "chat",
    label: "Megasoft Chat",
    shortLabel: "Chat",
    description: "Une conversation avec l’IA",
    icon: MessageSquare,
    color: "pink",
  },
  {
    id: "terminal",
    label: "Megasoft Terminal",
    shortLabel: "Terminal",
    description: "Commandes système simulées",
    icon: Terminal,
    color: "slate",
  },
  {
    id: "files",
    label: "Explorateur de fichiers",
    shortLabel: "Fichiers",
    description: "Vos documents et projets",
    icon: FolderOpen,
    color: "blue",
  },
  {
    id: "settings",
    label: "Paramètres",
    shortLabel: "Paramètres",
    description: "Personnalisez votre système",
    icon: Settings,
    color: "slate",
  },
  {
    id: "store",
    label: "Megasoft Store",
    shortLabel: "Store",
    description: "Découvrez et installez des applications",
    icon: Store,
    color: "green",
  },
];

const INSTALLED_APPS_STORAGE_KEY = "megasoft-installed-apps";
const INSTALLED_APPS_CHANGE_EVENT = "megasoft-installed-apps-change";
const DESKTOP_FOLDERS_STORAGE_KEY = "megasoft-desktop-folders";
const DESKTOP_FOLDERS_CHANGE_EVENT = "megasoft-desktop-folders-change";
const DESKTOP_ICON_LAYOUT_STORAGE_KEY = "megasoft-desktop-icon-layout";
const DESKTOP_ICON_LAYOUT_CHANGE_EVENT = "megasoft-desktop-icon-layout-change";
const DEFAULT_DOCUMENT_ID = "welcome-document";
const DEFAULT_STUDIO_ID = "welcome-studio";
const DEFAULT_SHEET_ID = "welcome-sheet";
const DEFAULT_DOCUMENT: DocumentFile = {
  id: DEFAULT_DOCUMENT_ID,
  kind: "document",
  name: "Mon premier document",
  content: "Bienvenue dans Megasoft Docs.\n\nCommencez à écrire votre idée ici. Vos documents sont conservés sur cet appareil.",
  updatedAt: 0,
};
const DEFAULT_STUDIO: StudioFile = {
  id: DEFAULT_STUDIO_ID,
  kind: "studio",
  name: "Mon premier projet",
  html: '<main class="card"><span class="badge">MEGASOFT STUDIO</span><h1>Bonjour le monde.</h1><p>Votre prochaine idée commence ici.</p><button onclick="sayHello()">Découvrir</button></main>',
  css: "body{margin:0;min-height:100vh;display:grid;place-items:center;background:#10121c;color:#f5f7ff;font:16px system-ui}.card{width:min(420px,80vw);padding:36px;border:1px solid #34394a;border-radius:24px;background:#1a1d2b}.badge{color:#67d8ee;font-size:11px;letter-spacing:.16em}.card h1{font-size:36px;margin:18px 0 8px}.card p{color:#9ba4b8}.card button{margin-top:16px;border:0;border-radius:12px;padding:12px 18px;background:linear-gradient(110deg,#2563eb,#06b6d4);color:white;cursor:pointer}",
  js: "function sayHello(){ alert('Bienvenue dans Megasoft Studio !'); }",
  updatedAt: 0,
};

function createEmptySheet() {
  return Array.from({ length: 10 }, (_, row) =>
    Array.from({ length: 6 }, (_, column) =>
      row === 0 ? `Colonne ${String.fromCharCode(65 + column)}` : "",
    ),
  );
}

const DEFAULT_SHEET: SheetFile = {
  id: DEFAULT_SHEET_ID,
  kind: "sheet",
  name: "Mon premier tableur",
  rows: createEmptySheet(),
  updatedAt: 0,
};

function currentTimestamp() {
  return Date.now();
}

function subscribeToInstalledApps(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(INSTALLED_APPS_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(INSTALLED_APPS_CHANGE_EVENT, onChange);
  };
}

function getInstalledAppsSnapshot() {
  try {
    return window.localStorage.getItem(INSTALLED_APPS_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerInstalledAppsSnapshot() {
  return "[]";
}

function subscribeToDesktopFolders(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(DESKTOP_FOLDERS_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DESKTOP_FOLDERS_CHANGE_EVENT, onChange);
  };
}

function getDesktopFoldersSnapshot() {
  try {
    return window.localStorage.getItem(DESKTOP_FOLDERS_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerDesktopFoldersSnapshot() {
  return "[]";
}

function parseDesktopFolders(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((folder): folder is string => typeof folder === "string")
      ? parsed
      : [];
  } catch {
    return [];
  }
}

function parseInstalledApps(raw: string | null): MiniApp[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((app): app is MiniApp =>
      typeof app === "object" && app !== null &&
      typeof app.id === "string" && typeof app.name === "string" &&
      (app.category === "Outils" || app.category === "Jeux" || app.category === "Études") &&
      typeof app.icon === "string" && typeof app.description === "string" &&
      typeof app.creator === "string",
    );
  } catch {
    return [];
  }
}

const PROFILE_CHANGE_EVENT = "megasoft-profile-change";

function subscribeToUserName(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROFILE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROFILE_CHANGE_EVENT, onChange);
  };
}

function getUserNameSnapshot() {
  try {
    return window.localStorage.getItem(USER_NAME_STORAGE_KEY) || "Utilisateur";
  } catch {
    return "Utilisateur";
  }
}

function getServerUserNameSnapshot() {
  return "Utilisateur";
}

const starterPrompts = [
  "Organise ma journée en 3 priorités",
  "Résume les bases de la cybersécurité",
  "Aide-moi à écrire un e-mail professionnel",
];

function makeMessage(role: MessageRole, content: string): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
  };
}

function AppIcon({
  app,
  size = "normal",
}: {
  app: AppDefinition;
  size?: "normal" | "small" | "large";
}) {
  const Icon = app.icon;
  return (
    <span className={`app-icon app-icon-${app.color} app-icon-${size}`}>
      <Icon aria-hidden="true" size={size === "large" ? 25 : 19} />
    </span>
  );
}

function AppHeading({
  app,
  action,
}: {
  app: AppDefinition;
  action?: ReactNode;
}) {
  return (
    <div className="app-heading">
      <div className="app-heading-copy">
        <AppIcon app={app} size="small" />
        <div>
          <p className="eyebrow">{app.description}</p>
          <h1>{app.label}</h1>
        </div>
      </div>
      {action}
    </div>
  );
}

function Conversation({
  messages,
  busy,
  onSend,
  placeholder,
  suggestions = [],
  emptyTitle,
  emptyDescription,
}: {
  messages: ChatMessage[];
  busy: boolean;
  onSend: (message: string) => void;
  placeholder: string;
  suggestions?: string[];
  emptyTitle: string;
  emptyDescription: string;
}) {

  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy) return;
    setDraft("");
    onSend(message);
  }

  return (
    <div className="conversation-layout">
      <div className="conversation-scroll min-h-0 flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="conversation-empty">
            <span className="empty-orb">
              <Sparkles aria-hidden="true" size={26} />
            </span>
            <h2>{emptyTitle}</h2>
            <p>{emptyDescription}</p>
            {suggestions.length > 0 && (
              <div className="suggestion-list">
                {suggestions.map((suggestion) => (
                  <button
                    className="suggestion-chip"
                    key={suggestion}
                    onClick={() => onSend(suggestion)}
                    type="button"
                  >
                    {suggestion}
                    <ArrowRight aria-hidden="true" size={15} />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message) => (
              <article
                className={`message-row message-${message.role}`}
                key={message.id}
              >
                <span className="message-avatar">
                  {message.role === "assistant" ? (
                    <Sparkles aria-hidden="true" size={16} />
                  ) : (
                    "M"
                  )}
                </span>
                <div className="message-bubble">
                  <p>{message.content}</p>
                </div>
              </article>
            ))}
            {busy && (
              <article className="message-row message-assistant">
                <span className="message-avatar">
                  <Sparkles aria-hidden="true" size={16} />
                </span>
                <div className="message-bubble typing-indicator">
                  <i />
                  <i />
                  <i />
                </div>
              </article>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <form className="composer" onSubmit={submit}>
        <textarea
          aria-label="Votre message"
          className="composer-input"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={placeholder}
          rows={1}
          value={draft}
        />
        <div className="composer-footer">
          <span className="composer-hint">
            <ShieldCheck aria-hidden="true" size={14} />
            {busy ? "Megasoft réfléchit…" : "Entrée pour envoyer · Maj + Entrée pour une ligne"}
          </span>
          <button
            aria-label="Envoyer le message"
            className="send-button"
            disabled={!draft.trim() || busy}
            type="submit"
          >
            {busy ? <Activity size={17} /> : <ArrowUp size={18} />}
          </button>
        </div>
      </form>
    </div>
  );
}

function HomeWorkspace({
  installedApps,
  onOpen,
  onPrompt,
}: {
  installedApps: MiniApp[];
  onOpen: (app: AppId) => void;
  onPrompt: (prompt: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const featuredApps = apps.filter((app) => app.id !== "home");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = prompt.trim();
    if (!value) return;
    setPrompt("");
    onPrompt(value);
  }

  return (
    <div className="home-workspace">
      <div className="home-greeting">
        <div>
          <p className="eyebrow">ESPACE DE TRAVAIL · SESSION LOCALE</p>
          <h1>Bonjour, Megasoft <span>✦</span></h1>
          <p className="home-subtitle">
            Vos idées, vos outils et votre assistant réunis au même endroit.
          </p>
        </div>
        <div className="today-card">
          <span className="today-icon"><Zap size={17} /></span>
          <div><strong>Un espace, mille possibilités</strong><small>Votre journée commence ici.</small></div>
        </div>
      </div>

      <section aria-label="Demander à Megasoft AI" className="command-card">
        <div className="command-heading">
          <span className="command-orb"><Sparkles size={21} /></span>
          <div>
            <h2>Qu’aimeriez-vous accomplir ?</h2>
            <p>Décrivez votre idée. Megasoft AI vous aide à la concrétiser.</p>
          </div>
        </div>
        <form className="home-command" onSubmit={submit}>
          <Command aria-hidden="true" size={19} />
          <input
            aria-label="Votre demande"
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Écrivez une demande, une question ou une idée…"
            value={prompt}
          />
          <button aria-label="Envoyer à Megasoft AI" disabled={!prompt.trim()} type="submit">
            <ArrowUp size={19} />
          </button>
        </form>
        <div className="command-suggestions">
          {starterPrompts.slice(0, 2).map((text) => (
            <button key={text} onClick={() => onPrompt(text)} type="button">
              <Sparkles size={13} />
              {text}
            </button>
          ))}
        </div>
      </section>

      <section className="apps-section">
        <div className="section-heading">
          <div><h2>Votre espace de travail</h2><p>Tout ce qu’il vous faut, à portée de main.</p></div>
          <span className="app-count"><LayoutGrid size={15} /> {featuredApps.length + installedApps.length} applications</span>
        </div>
        <div className="app-grid">
          {featuredApps.map((app) => (
            <button
              className="app-card"
              key={app.id}
              onClick={() => onOpen(app.id)}
              type="button"
            >
              <AppIcon app={app} size="large" />
              <span className="app-card-name">{app.label}</span>
              <span className="app-card-description">{app.description}</span>
              <ArrowRight aria-hidden="true" className="app-card-arrow" size={16} />
            </button>
          ))}
          {installedApps.map((app) => (
            <article className="app-card" key={app.id}>
              <span aria-hidden="true" className="app-icon app-icon-green app-icon-large">{app.icon}</span>
              <span className="app-card-name">{app.name}</span>
              <span className="app-card-description">{app.category} · par {app.creator}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="home-bottom-grid">
        <div className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Reprendre votre activité</h2><p>Vos outils sont prêts.</p></div>
            <MoreHorizontal aria-hidden="true" size={20} />
          </div>
          <div className="recent-item">
            <span className="recent-file-icon"><FileText size={17} /></span>
            <span><strong>Mon premier document</strong><small>Megasoft Docs · Espace local</small></span>
            <button aria-label="Ouvrir Docs" onClick={() => onOpen("docs")} type="button"><ArrowRight size={16} /></button>
          </div>
          <div className="recent-item">
            <span className="recent-file-icon green"><Table2 size={17} /></span>
            <span><strong>Nouveau tableur</strong><small>Megasoft Sheets · Espace local</small></span>
            <button aria-label="Ouvrir Sheets" onClick={() => onOpen("sheets")} type="button"><ArrowRight size={16} /></button>
          </div>
        </div>
        <div className="panel system-panel">
          <div className="system-panel-icon"><ShieldCheck size={20} /></div>
          <h2>Votre espace, sous contrôle</h2>
          <p>Les documents restent dans votre navigateur. L’assistant IA se connecte uniquement lorsque vous lui envoyez une demande.</p>
          <button className="text-button" onClick={() => onOpen("terminal")} type="button">
            <Terminal size={15} /> Ouvrir le terminal
          </button>
        </div>
      </section>
    </div>
  );
}

function TerminalWorkspace() {
  const [command, setCommand] = useState("");
  const [entries, setEntries] = useState<Array<{ command: string; output: string }>>([
    { command: "", output: "Megasoft Terminal — environnement de démonstration\nTapez « help » pour voir les commandes disponibles." },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalOutput = useMemo(
    () => entries.map((entry, index) => (
      <div className="terminal-entry" key={`${index}-${entry.command}`}>
        {entry.command && <p className="terminal-command"><span>megasoft@os</span>:~$ {entry.command}</p>}
        <pre>{entry.output}</pre>
      </div>
    )),
    [entries],
  );

  function runCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const entered = command.trim();
    if (!entered) return;
    setCommand("");
    if (entered === "clear") {
      setEntries([]);
      return;
    }

    const [name, ...args] = entered.split(/\s+/);
    const outputs: Record<string, string> = {
      help: "Commandes de démonstration : help, clear, date, echo, ls, neofetch, pwd, uname, uptime, whoami\nAucune commande n’est exécutée sur le système hôte.",
      date: new Date().toLocaleString("fr-FR"),
      ls: "Bureau  Documents  Téléchargements  Projets",
      neofetch: "MEGASOFT OS\n─────────────\nEnvironnement web tactile\nSession : locale\nTerminal : simulation sécurisée",
      pwd: "/home/megasoft",
      uname: "Megasoft OS 1.0 · Debian GNU/Linux · amd64",
      uptime: "Session active dans le navigateur.",
      whoami: "megasoft",
    };
    const output = name === "echo"
      ? args.join(" ")
      : outputs[name] ?? `Commande inconnue : ${name}. Tapez « help » pour la liste.`;
    setEntries((current) => [...current, { command: entered, output }]);
  }

  return (
    <div className="terminal-workspace">
      <div className="terminal-titlebar">
        <div className="window-dots"><i /><i /><i /></div>
        <span><Terminal size={14} /> megasoft — terminal simulé</span>
        <button aria-label="Effacer le terminal" onClick={() => setEntries([])} type="button"><X size={15} /></button>
      </div>
      <div className="terminal-body min-h-0 flex-1 overflow-y-auto" onClick={() => inputRef.current?.focus()}>
        {terminalOutput}
        <form className="terminal-input-row" onSubmit={runCommand}>
          <label htmlFor="terminal-command"><span>megasoft@os</span>:~$</label>
          <input
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            id="terminal-command"
            onChange={(event) => setCommand(event.target.value)}
            ref={inputRef}
            spellCheck={false}
            value={command}
          />
        </form>
      </div>
      <div className="terminal-notice"><ShieldCheck size={14} /> Simulation locale — aucune commande système arbitraire n’est exécutée.</div>
    </div>
  );
}

function MegasoftDesktop() {
  const [windows, setWindows] = useState<WindowState[]>([
    { id: "home", appId: "home", title: "Accueil", x: 0, y: 0, width: 820, height: 560, isMaximized: true, isMinimized: false, zIndex: 1 },
  ]);
  const rawSystemSettings = useSyncExternalStore(
    subscribeToSystemSettings,
    getSystemSettingsSnapshot,
    getServerSystemSettingsSnapshot,
  );
  const systemSettings = useMemo(() => parseSystemSettings(rawSystemSettings), [rawSystemSettings]);
  const rawDesktopFolders = useSyncExternalStore(
    subscribeToDesktopFolders,
    getDesktopFoldersSnapshot,
    getServerDesktopFoldersSnapshot,
  );
  const desktopFolders = useMemo(() => parseDesktopFolders(rawDesktopFolders), [rawDesktopFolders]);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>("home");
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [locked, setLocked] = useState(true);
  const [desktopContextMenu, setDesktopContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [desktopRefreshVersion, setDesktopRefreshVersion] = useState(0);
  const [notification, setNotification] = useState("");
  const desktopAreaRef = useRef<HTMLElement>(null);
  const windowManagerRef = useRef<HTMLDivElement>(null);
  const desktopLongPressTimer = useRef<number | null>(null);
  const longPressTriggered = useRef(false);
  const notificationTimer = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const dragSession = useRef<WindowDragSession | null>(null);
  const resizeSession = useRef<WindowResizeSession | null>(null);
  const userName = useSyncExternalStore(
    subscribeToUserName,
    getUserNameSnapshot,
    getServerUserNameSnapshot,
  );
  const rawFiles = useSyncExternalStore(
    subscribeToFiles,
    getFilesSnapshot,
    getServerFilesSnapshot,
  );
  const fileStore = useMemo(() => parseOsFiles(rawFiles), [rawFiles]);
  const files = fileStore.files;
  const rawInstalledApps = useSyncExternalStore(
    subscribeToInstalledApps,
    getInstalledAppsSnapshot,
    getServerInstalledAppsSnapshot,
  );
  const installedApps = useMemo(() => parseInstalledApps(rawInstalledApps), [rawInstalledApps]);
  const wallpaperId = useSyncExternalStore(
    subscribeToWallpaper,
    getWallpaperSnapshot,
    getServerWallpaperSnapshot,
  );
  const wallpaperMode = useSyncExternalStore(
    subscribeToWallpaper,
    getWallpaperModeSnapshot,
    getServerWallpaperModeSnapshot,
  );
  const customWallpaper = useSyncExternalStore(
    subscribeToWallpaper,
    getCustomWallpaperSnapshot,
    getServerCustomWallpaperSnapshot,
  );
  const dailySelection = useSyncExternalStore(
    subscribeToWallpaper,
    getDailyLandscapeSelectionSnapshot,
    getServerDailyLandscapeSelectionSnapshot,
  );
  const utcDay = useSyncExternalStore(
    subscribeToUtcDay,
    getUtcDaySnapshot,
    getServerUtcDaySnapshot,
  );
  const wallpaper = wallpaperChoices.find((choice) => choice.id === wallpaperId) ?? wallpaperChoices[0];
  const dailyIndex = dailyLandscapeIndex(utcDay, dailySelection);
  const dailyLandscape = worldLandscapes[dailyIndex];
  const wallpaperImage = wallpaperMode === "abstract"
    ? wallpaper.background
    : wallpaperMode === "custom" && customWallpaper
      ? `linear-gradient(180deg, #00000018, #00000042), url("${customWallpaper}")`
      : `linear-gradient(180deg, #00000018, #00000042), url("${dailyLandscape.image}")`;
  const activeWindow = windows.find((windowState) => windowState.id === activeWindowId);
  const activeApp = activeWindow?.appId ?? "home";
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileDraft, setProfileDraft] = useState("");
  const [profileError, setProfileError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [powerPhase, setPowerPhase] = useState<"running" | "restarting" | "shutting-down" | "off" | "starting">("running");
  const powerTimer = useRef<number | null>(null);
  const [assistantMessages, setAssistantMessages] = useState<ChatMessage[]>([]);
  const [studioMessages, setStudioMessages] = useState<ChatMessage[]>([]);
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [studioBusy, setStudioBusy] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const [clock, setClock] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [online, setOnline] = useState(true);
  const connected = online && systemSettings.wifiEnabled && !systemSettings.airplaneMode;
  const [activeDocumentId, setActiveDocumentId] = useState(DEFAULT_DOCUMENT_ID);
  const [activeStudioId, setActiveStudioId] = useState(DEFAULT_STUDIO_ID);
  const [activeSheetId, setActiveSheetId] = useState(DEFAULT_SHEET_ID);
  const [studioTab, setStudioTab] = useState<"html" | "css" | "js">("html");
  const activeDocument = files.find((file): file is DocumentFile => file.kind === "document" && file.id === activeDocumentId);
  const documentTitle = activeDocument?.name ?? (activeDocumentId === DEFAULT_DOCUMENT_ID ? DEFAULT_DOCUMENT.name : "Nouveau document");
  const documentContent = activeDocument?.content ?? (activeDocumentId === DEFAULT_DOCUMENT_ID ? DEFAULT_DOCUMENT.content : "");
  const activeStudio = files.find((file): file is StudioFile => file.kind === "studio" && file.id === activeStudioId);
  const studioHtml = activeStudio?.html ?? (activeStudioId === DEFAULT_STUDIO_ID ? DEFAULT_STUDIO.html : "");
  const studioCss = activeStudio?.css ?? (activeStudioId === DEFAULT_STUDIO_ID ? DEFAULT_STUDIO.css : "");
  const studioJs = activeStudio?.js ?? (activeStudioId === DEFAULT_STUDIO_ID ? DEFAULT_STUDIO.js : "");
  const activeSheet = files.find((file): file is SheetFile => file.kind === "sheet" && file.id === activeSheetId);
  const sheet = activeSheet?.rows ?? (activeSheetId === DEFAULT_SHEET_ID ? DEFAULT_SHEET.rows : createEmptySheet());

  const playSystemSound = useCallback((tone: "open" | "lock" | "notification") => {
    if (!systemSettings.systemSounds || typeof window.AudioContext === "undefined") return;
    try {
      const context = audioContextRef.current ?? new window.AudioContext();
      audioContextRef.current = context;
      const play = () => {
        if (context.state === "closed") return;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const now = context.currentTime;
        const frequency = tone === "lock" ? 420 : tone === "notification" ? 660 : 520;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now);
        oscillator.frequency.setValueAtTime(frequency * 1.25, now + 0.065);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
        oscillator.start(now);
        oscillator.stop(now + 0.19);
      };
      if (context.state === "suspended") {
        void context.resume().then(play).catch(() => undefined);
      } else {
        play();
      }
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
    }
  }, [systemSettings.systemSounds]);

  const showSystemNotification = useCallback((message: string) => {
    if (systemSettings.doNotDisturb) return;
    setNotification(message);
    playSystemSound("notification");
    if (notificationTimer.current !== null) window.clearTimeout(notificationTimer.current);
    notificationTimer.current = window.setTimeout(() => setNotification(""), 3_500);
  }, [playSystemSound, systemSettings.doNotDisturb]);

  function updateSystemSettings(patch: Partial<SystemSettings>) {
    try {
      saveSystemSettings(patch);
      setStorageError("");
      return true;
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Impossible d’enregistrer les paramètres système.");
      return false;
    }
  }

  function openDesktopContextMenu(clientX: number, clientY: number) {
    const area = desktopAreaRef.current;
    if (!area) return;
    const bounds = area.getBoundingClientRect();
    setDesktopContextMenu({
      x: Math.max(8, Math.min(clientX - bounds.left, bounds.width - 196)),
      y: Math.max(8, Math.min(clientY - bounds.top, bounds.height - 184)),
    });
  }

  function cancelDesktopLongPress() {
    if (desktopLongPressTimer.current !== null) {
      window.clearTimeout(desktopLongPressTimer.current);
      desktopLongPressTimer.current = null;
    }
  }

  function startDesktopLongPress(event: ReactPointerEvent<HTMLElement>) {
    const target = event.target;
    if (
      event.button !== 0
      || !(target instanceof HTMLElement)
      || target.closest("button, a, input, .desktop-icons, .window-manager")
    ) return;
    longPressTriggered.current = false;
    cancelDesktopLongPress();
    desktopLongPressTimer.current = window.setTimeout(() => {
      openDesktopContextMenu(event.clientX, event.clientY);
      longPressTriggered.current = true;
      desktopLongPressTimer.current = null;
    }, 550);
  }

  function createDesktopFolder() {
    let folderName = "Nouveau dossier";
    let suffix = 2;
    while (desktopFolders.includes(folderName)) {
      folderName = `Nouveau dossier (${suffix})`;
      suffix += 1;
    }
    const nextFolders = [...desktopFolders, folderName];
    try {
      window.localStorage.setItem(DESKTOP_FOLDERS_STORAGE_KEY, JSON.stringify(nextFolders));
      window.dispatchEvent(new Event(DESKTOP_FOLDERS_CHANGE_EVENT));
      setStorageError("");
    } catch {
      setStorageError("Impossible de créer un dossier sur le bureau.");
    }
    setDesktopContextMenu(null);
  }

  function factoryReset() {
    try {
      const appKeys = Array.from({ length: window.localStorage.length }, (_, index) =>
        window.localStorage.key(index),
      ).filter((key): key is string => key?.startsWith("megasoft-") ?? false);
      appKeys.forEach((key) => window.localStorage.removeItem(key));
      window.location.reload();
      return true;
    } catch {
      return false;
    }
  }

  function openWindow(appId: WindowId, title: string) {
    playSystemSound("open");
    setDesktopContextMenu(null);
    const manager = windowManagerRef.current;
    const availableWidth = manager?.clientWidth ?? Math.max(320, window.innerWidth - 180);
    const availableHeight = manager?.clientHeight ?? Math.max(240, window.innerHeight - 100);
    const isMaximized = window.matchMedia("(max-width: 900px)").matches;
    const width = Math.min(896, Math.floor(availableWidth * 0.9));
    const height = Math.min(660, Math.floor(availableHeight * 0.75));
    setWindows((current) => {
      const zIndex = Math.max(0, ...current.map((item) => item.zIndex)) + 1;
      const existing = current.find((item) => item.id === appId);
      if (existing) {
        return current.map((item) => item.id === appId
          ? { ...item, title, isMinimized: false, zIndex }
          : item);
      }
      return [...current, {
        id: appId,
        appId,
        title,
        x: isMaximized ? 0 : Math.max(0, (availableWidth - width) / 2),
        y: isMaximized ? 0 : Math.max(0, (availableHeight - height) / 2),
        width,
        height,
        isMaximized,
        isMinimized: false,
        zIndex,
      }];
    });
    setActiveWindowId(appId);
    setStartMenuOpen(false);
    setControlCenterOpen(false);
  }

  function openApp(appId: AppId) {
    const title = apps.find((app) => app.id === appId)?.label ?? "Megasoft";
    openWindow(appId, title);
  }

  function openMiniApp(app: MiniApp) {
    openWindow(`mini:${app.id}`, app.name);
  }

  function focusWindow(windowId: WindowId) {
    setWindows((current) => {
      const zIndex = Math.max(0, ...current.map((item) => item.zIndex)) + 1;
      return current.map((item) => item.id === windowId
        ? { ...item, isMinimized: false, zIndex }
        : item);
    });
    setActiveWindowId(windowId);
  }

  function minimizeWindow(windowId: WindowId) {
    setWindows((current) => current.map((item) => item.id === windowId
      ? { ...item, isMinimized: true }
      : item));
    if (activeWindowId === windowId) {
      const nextWindow = [...windows]
        .filter((item) => item.id !== windowId && !item.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex)[0];
      setActiveWindowId(nextWindow?.id ?? null);
    }
  }

  function toggleMaximize(windowId: WindowId) {
    const manager = windowManagerRef.current;
    setWindows((current) => current.map((item) => {
      if (item.id !== windowId) return item;
      if (item.isMaximized) {
        const width = Math.min(820, manager?.clientWidth ?? item.width);
        const height = Math.min(560, manager?.clientHeight ?? item.height);
        return {
          ...item,
          isMaximized: false,
          width,
          height,
          x: Math.max(0, ((manager?.clientWidth ?? width) - width) / 2),
          y: Math.max(0, ((manager?.clientHeight ?? height) - height) / 2),
        };
      }
      return { ...item, isMaximized: true };
    }));
    focusWindow(windowId);
  }

  function closeWindow(windowId: WindowId) {
    const remaining = windows.filter((item) => item.id !== windowId);
    setWindows(remaining);
    if (activeWindowId === windowId) {
      setActiveWindowId([...remaining]
        .filter((item) => !item.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null);
    }
  }

  function resetWindows() {
    setWindows([{ id: "home", appId: "home", title: "Accueil", x: 0, y: 0, width: 820, height: 560, isMaximized: true, isMinimized: false, zIndex: 1 }]);
    setActiveWindowId("home");
  }

  function startWindowDrag(event: ReactPointerEvent<HTMLElement>, windowId: WindowId) {
    if ((event.target as HTMLElement).closest(".window-controls")) return;
    const currentWindow = windows.find((item) => item.id === windowId);
    const manager = windowManagerRef.current;
    if (!currentWindow || !manager) return;
    event.preventDefault();
    focusWindow(windowId);
    const managerRect = manager.getBoundingClientRect();
    const titleRect = event.currentTarget.getBoundingClientRect();
    const width = currentWindow.isMaximized ? Math.min(820, manager.clientWidth) : currentWindow.width;
    const height = currentWindow.isMaximized ? Math.min(560, manager.clientHeight) : currentWindow.height;
    const offsetX = currentWindow.isMaximized
      ? Math.min(width - 20, Math.max(20, ((event.clientX - titleRect.left) / titleRect.width) * width))
      : event.clientX - managerRect.left - currentWindow.x;
    const offsetY = currentWindow.isMaximized
      ? Math.min(23, event.clientY - titleRect.top)
      : event.clientY - managerRect.top - currentWindow.y;
    const minX = Math.min(0, 120 - width);
    const x = Math.max(minX, Math.min(manager.clientWidth - 120, event.clientX - managerRect.left - offsetX));
    const y = Math.max(0, Math.min(manager.clientHeight - 46, event.clientY - managerRect.top - offsetY));
    if (currentWindow.isMaximized) {
      setWindows((current) => current.map((item) => item.id === windowId
        ? { ...item, isMaximized: false, x, y, width, height }
        : item));
    }
    dragSession.current = { id: windowId, pointerId: event.pointerId, offsetX, offsetY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function startWindowResize(event: ReactPointerEvent<HTMLButtonElement>, windowState: WindowState) {
    if (windowState.isMaximized) return;
    event.preventDefault();
    event.stopPropagation();
    focusWindow(windowState.id);
    resizeSession.current = {
      id: windowState.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width: windowState.width,
      height: windowState.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveWindowPointer(event: ReactPointerEvent<HTMLElement>) {
    const manager = windowManagerRef.current;
    if (!manager) return;
    const managerRect = manager.getBoundingClientRect();
    const drag = dragSession.current;
    if (drag?.pointerId === event.pointerId) {
      const windowState = windows.find((item) => item.id === drag.id);
      if (!windowState) return;
      const minX = Math.min(0, 120 - windowState.width);
      const x = Math.max(minX, Math.min(manager.clientWidth - 120, event.clientX - managerRect.left - drag.offsetX));
      const y = Math.max(0, Math.min(manager.clientHeight - 46, event.clientY - managerRect.top - drag.offsetY));
      setWindows((current) => current.map((item) => item.id === drag.id ? { ...item, x, y } : item));
      return;
    }
    const resize = resizeSession.current;
    if (resize?.pointerId === event.pointerId) {
      const windowState = windows.find((item) => item.id === resize.id);
      if (!windowState) return;
      const maxWidth = Math.max(280, manager.clientWidth - windowState.x);
      const maxHeight = Math.max(220, manager.clientHeight - windowState.y);
      setWindows((current) => current.map((item) => item.id === resize.id
        ? {
          ...item,
          width: Math.max(280, Math.min(maxWidth, resize.width + event.clientX - resize.startX)),
          height: Math.max(220, Math.min(maxHeight, resize.height + event.clientY - resize.startY)),
        }
        : item));
    }
  }

  function endWindowPointer(event: ReactPointerEvent<HTMLElement>) {
    if (dragSession.current?.pointerId === event.pointerId) dragSession.current = null;
    if (resizeSession.current?.pointerId === event.pointerId) resizeSession.current = null;
  }

  function saveUserName(name: string) {
    const cleanName = name.trim();
    if (!cleanName) {
      setProfileError("Le nom d’utilisateur ne peut pas être vide.");
      return false;
    }
    try {
      window.localStorage.setItem(USER_NAME_STORAGE_KEY, cleanName);
      window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
      setProfileError("");
      return true;
    } catch {
      setProfileError("Impossible d’enregistrer le nom d’utilisateur sur cet appareil.");
      return false;
    }
  }

  function lockDesktop() {
    playSystemSound("lock");
    setStartMenuOpen(false);
    setControlCenterOpen(false);
    setProfileEditing(false);
    setLocked(true);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveUserName(profileDraft)) setProfileEditing(false);
  }

  function persistFile(file: OsFile) {
    try {
      saveOsFile(file);
      setStorageError("");
      return true;
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Impossible d’enregistrer ce fichier.");
      return false;
    }
  }

  function updateDocument(patch: Partial<Pick<DocumentFile, "name" | "content">>) {
    const base = activeDocument ?? {
      ...(activeDocumentId === DEFAULT_DOCUMENT_ID
        ? DEFAULT_DOCUMENT
        : { ...DEFAULT_DOCUMENT, id: activeDocumentId, name: "Nouveau document", content: "" }),
    };
    persistFile({ ...base, ...patch, updatedAt: currentTimestamp() });
  }

  function saveDocument() {
    updateDocument({});
  }

  function createDocument() {
    const newFile: DocumentFile = {
      id: createOsFileId("document"),
      kind: "document",
      name: "Nouveau document",
      content: "",
      updatedAt: currentTimestamp(),
    };
    if (persistFile(newFile)) setActiveDocumentId(newFile.id);
  }

  function updateStudioProject(patch: Partial<Pick<StudioFile, "name" | "html" | "css" | "js">>) {
    const base = activeStudio ?? {
      ...(activeStudioId === DEFAULT_STUDIO_ID
        ? DEFAULT_STUDIO
        : { ...DEFAULT_STUDIO, id: activeStudioId, name: "Nouveau projet", html: "", css: "", js: "" }),
    };
    persistFile({ ...base, ...patch, updatedAt: currentTimestamp() });
  }

  function createStudioProject() {
    const newFile: StudioFile = {
      id: createOsFileId("studio"),
      kind: "studio",
      name: "Nouveau projet",
      html: "",
      css: "",
      js: "",
      updatedAt: currentTimestamp(),
    };
    if (persistFile(newFile)) setActiveStudioId(newFile.id);
  }

  function updateSheet(rows: string[][]) {
    const base = activeSheet ?? {
      ...(activeSheetId === DEFAULT_SHEET_ID
        ? DEFAULT_SHEET
        : { ...DEFAULT_SHEET, id: activeSheetId, name: "Nouveau tableur", rows: createEmptySheet() }),
    };
    persistFile({ ...base, rows, updatedAt: currentTimestamp() });
  }

  function createSheet() {
    const newFile: SheetFile = {
      id: createOsFileId("sheet"),
      kind: "sheet",
      name: "Nouveau tableur",
      rows: createEmptySheet(),
      updatedAt: currentTimestamp(),
    };
    if (persistFile(newFile)) setActiveSheetId(newFile.id);
  }

  function openOsFile(file: OsFile) {
    setStartMenuOpen(false);
    if (file.kind === "document") {
      setActiveDocumentId(file.id);
      openApp("docs");
    } else if (file.kind === "studio") {
      setActiveStudioId(file.id);
      openApp("studio");
    } else {
      setActiveSheetId(file.id);
      openApp("sheets");
    }
  }

  function removeOsFile(file: OsFile) {
    try {
      deleteOsFile(file.id);
      setStorageError("");
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Impossible de supprimer ce fichier.");
    }
  }

  function downloadOsFile(file: OsFile) {
    const escapeCsvCell = (cell: string) => {
      const safeCell = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
      return `"${safeCell.replaceAll('"', '""')}"`;
    };
    let content: string;
    let mimeType: string;
    let extension: string;
    if (file.kind === "document") {
      content = file.content;
      mimeType = "text/plain;charset=utf-8";
      extension = "txt";
    } else if (file.kind === "studio") {
      const safeJs = file.js.replace(/<\/script/gi, "<\\/script");
      content = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${file.css}</style></head><body>${file.html}<script>${safeJs}<\/script></body></html>`;
      mimeType = "text/html;charset=utf-8";
      extension = "html";
    } else {
      content = `\uFEFF${file.rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")}`;
      mimeType = "text/csv;charset=utf-8";
      extension = "csv";
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file.name.trim() || "megasoft-fichier"}.${extension}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }

  function changeWallpaper(nextWallpaper: WallpaperId) {
    try {
      saveWallpaper(nextWallpaper);
      saveWallpaperMode("abstract");
      setStorageError("");
      return true;
    } catch {
      setStorageError("Impossible d’enregistrer le fond d’écran sur cet appareil.");
      return false;
    }
  }

  function changeWallpaperMode(mode: WallpaperMode) {
    try {
      saveWallpaperMode(mode);
      setStorageError("");
      return true;
    } catch {
      setStorageError("Impossible d’enregistrer le mode de fond d’écran.");
      return false;
    }
  }

  function changeCustomWallpaper(imageData: string) {
    try {
      saveCustomWallpaper(imageData);
      setStorageError("");
      return true;
    } catch {
      setStorageError("Le stockage de cet appareil ne peut pas conserver cette photo.");
      return false;
    }
  }

  function advanceDailyLandscape() {
    try {
      saveDailyLandscapeSelection(utcDay, (dailyIndex + 1) % worldLandscapes.length);
      setStorageError("");
    } catch {
      setStorageError("Impossible d’enregistrer le paysage choisi.");
    }
  }

  async function changeLockPin(pin: string) {
    try {
      await saveLockPin(pin);
      setStorageError("");
      return true;
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Impossible d’enregistrer le code PIN.");
      return false;
    }
  }

  function shutDownSystem() {
    setStartMenuOpen(false);
    setPowerPhase("shutting-down");
    powerTimer.current = window.setTimeout(() => setPowerPhase("off"), 1_600);
  }

  function powerOnSystem() {
    setPowerPhase("starting");
    powerTimer.current = window.setTimeout(() => {
      resetWindows();
      setLocked(true);
      setPowerPhase("running");
    }, 2_000);
  }

  useEffect(() => {
    function updateClock() {
      setClock(new Intl.DateTimeFormat("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()));
      setDateLabel(new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date()));
    }
    function updateNetwork() {
      setOnline(navigator.onLine);
    }
    function handleOnline() {
      setOnline(true);
      showSystemNotification("Connexion Internet rétablie");
    }
    function handleOffline() {
      setOnline(false);
      showSystemNotification("Connexion Internet perdue");
    }
    updateClock();
    updateNetwork();
    const timer = window.setInterval(updateClock, 30_000);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [showSystemNotification]);

  useEffect(() => {
    if (locked || systemSettings.autoLock === "never") return;
    let timer = window.setTimeout(() => {
      setLocked(true);
      playSystemSound("lock");
    }, Number(systemSettings.autoLock) * 60_000);
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setLocked(true);
        playSystemSound("lock");
      }, Number(systemSettings.autoLock) * 60_000);
    };
    const activityEvents = ["pointerdown", "keydown", "mousemove", "touchstart"] as const;
    activityEvents.forEach((event) => window.addEventListener(event, resetTimer, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      activityEvents.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [locked, playSystemSound, systemSettings.autoLock]);

  useEffect(() => () => {
    if (powerTimer.current !== null) window.clearTimeout(powerTimer.current);
    if (desktopLongPressTimer.current !== null) window.clearTimeout(desktopLongPressTimer.current);
    if (notificationTimer.current !== null) window.clearTimeout(notificationTimer.current);
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      void audioContextRef.current.close();
    }
  }, []);

  const currentApp = apps.find((app) => app.id === activeApp) ?? apps[0];
  const activeMiniApp = activeApp?.startsWith("mini:")
    ? installedApps.find((app) => app.id === activeApp.slice(5))
    : undefined;
  const activeWindowLabel = activeMiniApp?.name ?? currentApp.label;
  const studioPreview = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${studioCss}</style></head><body>${studioHtml}<script>${studioJs}<\/script></body></html>`,
    [studioCss, studioHtml, studioJs],
  );

  function installMiniApp(app: MiniApp) {
    if (installedApps.some((installedApp) => installedApp.id === app.id)) return;
    const nextInstalledApps = [...installedApps, app];
    try {
      window.localStorage.setItem(INSTALLED_APPS_STORAGE_KEY, JSON.stringify(nextInstalledApps));
      window.dispatchEvent(new Event(INSTALLED_APPS_CHANGE_EVENT));
      setStorageError("");
    } catch {
      setStorageError("Impossible d’installer cette application sur cet appareil.");
    }
  }

  async function askAI(
    message: string,
    mode: "assistant" | "studio" = "assistant",
  ) {
    const targetMessages = mode === "studio" ? studioMessages : assistantMessages;
    const setTargetMessages = mode === "studio" ? setStudioMessages : setAssistantMessages;
    const setBusy = mode === "studio" ? setStudioBusy : setAssistantBusy;
    const setError = mode === "studio" ? () => undefined : setAssistantError;
    const history = targetMessages.slice(-10).map(({ role, content }) => ({ role, content }));
    const userMessage = makeMessage("user", message);
    setTargetMessages((previous) => [...previous, userMessage]);
    setBusy(true);
    setError("");

    const context = mode === "studio"
      ? `HTML:\n${studioHtml}\n\nCSS:\n${studioCss}\n\nJavaScript:\n${studioJs}`
      : undefined;

    try {
      const response = await fetch("/api/os/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, mode, history, context }),
      });
      const result = await response.json() as ApiResponse;
      if (!response.ok) {
        throw new Error(result.error || "La demande n’a pas abouti.");
      }

      setTargetMessages((previous) => [
        ...previous,
        makeMessage("assistant", result.reply || "Je n’ai pas reçu de réponse."),
      ]);
      if (mode === "studio" && result.code) {
        const codeUpdate: Partial<Pick<StudioFile, "html" | "css" | "js">> = {};
        if (typeof result.code.html === "string") codeUpdate.html = result.code.html;
        if (typeof result.code.css === "string") codeUpdate.css = result.code.css;
        if (typeof result.code.js === "string") codeUpdate.js = result.code.js;
        if (Object.keys(codeUpdate).length) updateStudioProject(codeUpdate);
      }
    } catch (error) {
      const messageText = error instanceof Error
        ? error.message
        : "Une erreur inattendue est survenue.";
      if (mode === "studio") {
        setTargetMessages((previous) => [
          ...previous,
          makeMessage("assistant", `Erreur : ${messageText}`),
        ]);
      } else {
        setError(messageText);
      }
    } finally {
      setBusy(false);
    }
  }

  function sendHomePrompt(prompt: string) {
    openApp("ai");
    void askAI(prompt);
  }

  function updateCell(rowIndex: number, columnIndex: number, value: string) {
    updateSheet(
      sheet.map((row, r) =>
        r === rowIndex ? row.map((cell, c) => (c === columnIndex ? value : cell)) : row,
      ),
    );
  }

  function exportCsv() {
    const content = sheet
      .map((row) =>
        row
          .map((cell) => {
            const safeCell = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
            return `"${safeCell.replaceAll('"', '""')}"`;
          })
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "megasoft-sheets.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function renderWorkspace(appId: AppId) {
    const windowApp = apps.find((app) => app.id === appId) ?? apps[0];
    if (appId === "home") {
      return <HomeWorkspace installedApps={installedApps} onOpen={openApp} onPrompt={sendHomePrompt} />;
    }
    if (appId === "store") {
      return <StoreApp installedApps={installedApps} onInstall={installMiniApp} />;
    }
    if (appId === "ai" || appId === "chat") {
      const app = windowApp;
      return (
        <div className="app-workspace chat-workspace">
          <AppHeading
            app={app}
            action={<button className="quiet-icon-button" aria-label="Nouvelle conversation" onClick={() => setAssistantMessages([])} type="button"><Plus size={18} /></button>}
          />
          {assistantError && <p className="inline-error" role="alert">{assistantError}</p>}
          <Conversation
            busy={assistantBusy}
            emptyDescription="Posez une question, explorez une idée ou demandez un coup de main sur votre travail."
            emptyTitle={appId === "chat" ? "Une conversation qui avance avec vous." : "Que puis-je faire pour vous ?"}
            messages={assistantMessages}
            onSend={(message) => void askAI(message)}
            placeholder="Écrivez votre message à Megasoft AI…"
            suggestions={starterPrompts}
          />
        </div>
      );
    }
    if (activeApp === "docs") {
      return (
        <div className="app-workspace">
          <AppHeading
            app={windowApp}
            action={<div className="app-heading-actions">
              <button className="secondary-button" onClick={saveDocument} type="button"><Save size={15} /> Enregistrer</button>
              <button className="secondary-button" onClick={() => window.print()} type="button"><Download size={16} /> Exporter en PDF</button>
            </div>}
          />
          <div className="docs-toolbar">
            <button aria-label="Nouveau document" className="quiet-icon-button" onClick={createDocument} title="Nouveau document" type="button"><FilePlus2 size={17} /></button>
            <span className="toolbar-divider" />
            <span className="format-label">Éditeur de texte</span>
            <span className="toolbar-spacer" />
            <span className="saved-indicator"><Check size={14} /> {activeDocument ? "Enregistré sur cet appareil" : "Non enregistré"}</span>
          </div>
          {storageError && <p className="inline-error" role="alert">{storageError}</p>}
          <div className="document-stage min-h-0 flex-1 overflow-y-auto">
            <div className="document-paper">
              <input
                aria-label="Titre du document"
                className="document-title-input"
                onChange={(event) => updateDocument({ name: event.target.value })}
                value={documentTitle}
              />
              <textarea
                aria-label="Contenu du document"
                className="document-editor"
                onChange={(event) => updateDocument({ content: event.target.value })}
                placeholder="Commencez à écrire…"
                value={documentContent}
              />
            </div>
            <article className="print-document">
              <h1>{documentTitle}</h1>
              <p>{documentContent}</p>
            </article>
          </div>
        </div>
      );
    }
    if (activeApp === "sheets") {
      return (
        <div className="app-workspace">
          <AppHeading
            app={windowApp}
            action={
              <button className="secondary-button" onClick={exportCsv} type="button">
                <Download size={16} /> Exporter en CSV
              </button>
            }
          />
          <div className="sheet-toolbar">
            <button aria-label="Créer un tableur" className="quiet-icon-button" onClick={createSheet} title="Nouveau tableur" type="button"><Plus size={17} /></button>
            <span className="sheet-tab">{activeSheet?.name ?? DEFAULT_SHEET.name} <ChevronDown size={13} /></span>
            <span className="toolbar-spacer" />
            <span className="saved-indicator"><Check size={14} /> {activeSheet ? "Enregistré sur cet appareil" : "Non enregistré"}</span>
          </div>
          {storageError && <p className="inline-error" role="alert">{storageError}</p>}
          <div className="sheet-scroll min-h-0 flex-1 overflow-y-auto">
            <table className="spreadsheet">
              <thead>
                <tr><th className="row-header">#</th>{sheet[0].map((_, index) => <th key={index}>{String.fromCharCode(65 + index)}</th>)}</tr>
              </thead>
              <tbody>
                {sheet.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <th className="row-header">{rowIndex + 1}</th>
                    {row.map((cell, columnIndex) => (
                      <td key={columnIndex}>
                        <input
                          aria-label={`Cellule ${String.fromCharCode(65 + columnIndex)}${rowIndex + 1}`}
                          onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                          value={cell}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sheet-status"><span>Feuille 1</span><span>{sheet.length} lignes · {sheet[0].length} colonnes</span></div>
        </div>
      );
    }
    if (activeApp === "studio") {
      return (
        <div className="app-workspace studio-workspace">
          <AppHeading
            app={windowApp}
            action={<div className="app-heading-actions">
              <button className="secondary-button" onClick={createStudioProject} type="button"><FilePlus2 size={15} /> Nouveau projet</button>
              <button className="secondary-button" onClick={() => updateStudioProject({})} type="button"><Save size={15} /> Enregistrer</button>
              <span className="live-badge"><i /> Aperçu en direct</span>
            </div>}
          />
          {storageError && <p className="inline-error" role="alert">{storageError}</p>}
          <div className="studio-grid min-h-0 flex-1">
            <section className="studio-editor-panel">
              <div className="studio-panel-header">
                <div className="studio-tabs">
                  {(["html", "css", "js"] as const).map((tab) => (
                    <button
                      className={studioTab === tab ? "studio-tab active" : "studio-tab"}
                      key={tab}
                      onClick={() => setStudioTab(tab)}
                      type="button"
                    >
                      {tab === "html" ? "index.html" : tab === "css" ? "styles.css" : "script.js"}
                    </button>
                  ))}
                </div>
                <span className="auto-run-label"><i /> Auto</span>
              </div>
              <div className="code-editor-wrap">
                <span className="line-number">1</span>
                <textarea
                  aria-label={`Éditeur ${studioTab.toUpperCase()}`}
                  autoCapitalize="off"
                  autoCorrect="off"
                  className="code-editor"
                  onChange={(event) => {
                    if (studioTab === "html") updateStudioProject({ html: event.target.value });
                    if (studioTab === "css") updateStudioProject({ css: event.target.value });
                    if (studioTab === "js") updateStudioProject({ js: event.target.value });
                  }}
                  spellCheck={false}
                  value={studioTab === "html" ? studioHtml : studioTab === "css" ? studioCss : studioJs}
                />
              </div>
            </section>
            <section className="studio-preview-panel">
              <div className="studio-panel-header preview-header">
                <span><PanelRight size={15} /> Aperçu</span>
                <span className="preview-address">megasoft.local/preview</span>
              </div>
              <iframe
                className="studio-preview"
                sandbox="allow-scripts"
                srcDoc={studioPreview}
                title="Aperçu du projet Megasoft Studio"
              />
            </section>
            <section className="studio-ai-panel">
              <div className="studio-ai-title"><Sparkles size={16} /><strong>Assistant de code</strong></div>
              <Conversation
                busy={studioBusy}
                emptyDescription="Décrivez une fonctionnalité. L’IA peut proposer et appliquer du HTML, du CSS et du JavaScript."
                emptyTitle="Construisons ensemble."
                messages={studioMessages}
                onSend={(message) => void askAI(message, "studio")}
                placeholder="Décris une modification…"
              />
            </section>
          </div>
        </div>
      );
    }
    if (activeApp === "files") {
      return (
        <FilesApp
          error={fileStore.error || storageError}
          files={files}
          onDelete={removeOsFile}
          onDownload={downloadOsFile}
          onOpen={openOsFile}
        />
      );
    }
    if (activeApp === "settings") {
      return (
        <SettingsApp
          customWallpaper={customWallpaper}
          dailyLandscape={dailyLandscape}
          error={profileError || storageError}
          onCustomWallpaperChange={changeCustomWallpaper}
          onFactoryReset={factoryReset}
          onNextLandscape={advanceDailyLandscape}
          onSavePin={changeLockPin}
          onSaveUserName={saveUserName}
          onSystemSettingsChange={updateSystemSettings}
          onWallpaperChange={changeWallpaper}
          onWallpaperModeChange={changeWallpaperMode}
          online={connected}
          systemSettings={systemSettings}
          userName={userName}
          wallpaper={wallpaperId}
          wallpaperMode={wallpaperMode}
        />
      );
    }
    return (
      <div className="app-workspace terminal-app-workspace">
        <AppHeading
          app={windowApp}
          action={<span className="local-badge"><span /> Session locale</span>}
        />
        <TerminalWorkspace />
      </div>
    );
  }

  return (
    <div
      className={`desktop-shell os-shell fixed inset-0 flex h-dvh w-full flex-col overflow-hidden bg-[#1C1B22] text-white${systemSettings.glassmorphism ? "" : " glass-disabled"}`}
      style={{
        backgroundImage: wallpaperImage,
        backgroundSize: wallpaperMode === "abstract" ? undefined : "cover",
        backgroundPosition: "center",
        filter: `brightness(${systemSettings.brightness / 100})`,
      }}
    >
      <main
        className="os-desktop-area fixed inset-x-0 top-0 bottom-14"
        onClick={(event) => {
          if (longPressTriggered.current) {
            longPressTriggered.current = false;
            return;
          }
          if (!(event.target instanceof HTMLElement) || !event.target.closest(".desktop-context-menu")) {
            setDesktopContextMenu(null);
          }
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          const target = event.target;
          if (target instanceof HTMLElement && target.closest("button, a, input, .desktop-icons, .window-manager")) return;
          openDesktopContextMenu(event.clientX, event.clientY);
        }}
        onPointerCancel={cancelDesktopLongPress}
        onPointerDown={startDesktopLongPress}
        onPointerLeave={cancelDesktopLongPress}
        onPointerUp={cancelDesktopLongPress}
        ref={desktopAreaRef}
      >
        {wallpaperMode === "daily" && (
          <aside aria-label="Paysage du jour" className="daily-wallpaper-badge desktop-wallpaper-badge">
            <span><MapPin size={14} /> {dailyLandscape.place}, {dailyLandscape.country}</span>
            <button onClick={advanceDailyLandscape} type="button"><RotateCw size={13} /> Changer de paysage</button>
          </aside>
        )}
        <nav
          aria-label="Applications du bureau"
          className={`desktop-icons absolute left-3 top-3 z-20 flex flex-col items-stretch icon-size-${systemSettings.desktopIconSize}`}
          key={desktopRefreshVersion}
        >
          {(["ai", "store", "studio", "docs", "sheets", "files"] as AppId[]).map((appId) => {
            const app = apps.find((item) => item.id === appId) ?? apps[0];
            return (
              <button className="desktop-icon" key={app.id} onClick={() => openApp(app.id)} type="button">
                <AppIcon app={app} size="large" />
                <span>{app.id === "files" ? "Fichiers" : app.label}</span>
              </button>
            );
          })}
          {installedApps.map((app) => (
            <button className="desktop-icon" key={app.id} onClick={() => openMiniApp(app)} type="button">
              <span aria-hidden="true" className="app-icon app-icon-green app-icon-large">{app.icon}</span>
              <span>{app.name}</span>
            </button>
          ))}
          {desktopFolders.map((folder) => (
            <button aria-label={`Ouvrir ${folder}`} className="desktop-icon" key={folder} onClick={() => openApp("files")} type="button">
              <span aria-hidden="true" className="desktop-folder-icon"><FolderOpen size={27} /></span>
              <span>{folder}</span>
            </button>
          ))}
        </nav>

        <div aria-label="Fenêtres des applications" className="window-manager">
          {windows.map((windowState) => {
            const windowId = windowState.id;
            const miniApp = windowId.startsWith("mini:")
              ? installedApps.find((app) => app.id === windowId.slice(5))
              : undefined;
            const app = apps.find((item) => item.id === windowId);
            const Icon = app?.icon ?? Sparkles;
            const title = miniApp?.name ?? app?.label ?? "Application";
            const isMinimized = windowState.isMinimized;
            const isMaximized = windowState.isMaximized;
            const isActive = activeApp === windowId;
            return (
              <section
                aria-hidden={!isActive || isMinimized}
                aria-label={`${title} — fenêtre`}
                className={`app-window absolute z-30 flex h-[75vh] w-[90vw] max-w-4xl flex-col overflow-hidden${isActive ? " is-active" : ""}${isMaximized ? " is-maximized inset-3 h-auto w-auto" : ""}`}
                key={windowId}
                onPointerDown={() => focusWindow(windowId)}
                style={{
                  zIndex: windowState.zIndex,
                  top: isMaximized ? undefined : windowState.y,
                  left: isMaximized ? undefined : windowState.x,
                  width: isMaximized ? undefined : windowState.width,
                  height: isMaximized ? undefined : windowState.height,
                }}
                hidden={isMinimized}
              >
                <header className="app-window-titlebar">
                  <span className={`window-title-icon app-icon-${app?.color ?? "green"}`}>
                    {miniApp ? miniApp.icon : <Icon aria-hidden="true" size={15} />}
                  </span>
                  <span className="window-title">{title}</span>
                  <div className="window-controls">
                    <button aria-label={`Réduire ${title}`} onClick={() => minimizeWindow(windowId)} title="Réduire" type="button"><Minus size={16} /></button>
                    <button aria-label={isMaximized ? `Restaurer ${title}` : `Agrandir ${title}`} onClick={() => toggleMaximize(windowId)} title={isMaximized ? "Restaurer" : "Agrandir / Plein écran"} type="button">
                      {isMaximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                    </button>
                    <button aria-label={`Fermer ${title}`} className="window-close-button" onClick={() => closeWindow(windowId)} title="Fermer" type="button"><X size={16} /></button>
                  </div>
                </header>
                <div className="app-window-content">
                  {miniApp ? (
                    <div className="mini-app-window">
                      <span className="app-icon app-icon-green app-icon-large">{miniApp.icon}</span>
                      <h1>{miniApp.name}</h1>
                      <p>{miniApp.description}</p>
                      <span>{miniApp.category} · par {miniApp.creator}</span>
                      <button className="secondary-button" onClick={() => openApp("store")} type="button"><Store size={15} /> Voir dans le Store</button>
                    </div>
                  ) : renderWorkspace(windowId as AppId)}
                </div>
              </section>
            );
          })}
        </div>
      
      <DesktopWidgets />

      <TaskbarShortcuts />

      </main>

      {desktopContextMenu && (
        <section
          aria-label="Menu du bureau"
          className="desktop-context-menu"
          onContextMenu={(event) => event.preventDefault()}
          style={{ left: desktopContextMenu.x, top: desktopContextMenu.y }}
        >
          <button onClick={createDesktopFolder} type="button"><FolderPlus size={16} /> Nouveau dossier</button>
          <button
            onClick={() => {
              const wallpaperIndex = wallpaperChoices.findIndex((choice) => choice.id === wallpaperId);
              changeWallpaper(wallpaperChoices[(wallpaperIndex + 1) % wallpaperChoices.length].id);
              setDesktopContextMenu(null);
            }}
            type="button"
          >
            <ImagePlus size={16} /> Changer de fond d’écran
          </button>
          <button
            onClick={() => {
              setDesktopRefreshVersion((version) => version + 1);
              setDesktopContextMenu(null);
            }}
            type="button"
          >
            <RotateCw size={16} /> Actualiser le bureau
          </button>
          <button onClick={() => openApp("settings")} type="button"><Settings size={16} /> Paramètres d’affichage</button>
        </section>
      )}

      {startMenuOpen && (
        <section aria-label="Menu Démarrer" className="os-start-menu">
          <div className="os-start-menu-heading"><MegasoftLogo /><button aria-label="Fermer le menu" onClick={() => setStartMenuOpen(false)} type="button"><X size={16} /></button></div>
          <button className="os-start-search" onClick={() => openApp("ai")} type="button"><Search size={16} /><span>Rechercher avec Megasoft AI</span><Sparkles size={15} /></button>
          <section className="start-pinned-section">
            <div className="start-section-heading"><h2>Épinglé</h2><span>{apps.length + installedApps.length}</span></div>
            <div className="start-pinned-grid">
              {apps.map((app) => (
                <button key={app.id} onClick={() => openApp(app.id)} type="button"><AppIcon app={app} size="small" /><span>{app.shortLabel}</span></button>
              ))}
              {installedApps.map((app) => (
                <button key={app.id} onClick={() => openMiniApp(app)} type="button"><span className="app-icon app-icon-green app-icon-small">{app.icon}</span><span>{app.name}</span></button>
              ))}
            </div>
          </section>
          <section className="start-recent-section">
            <div className="start-section-heading"><h2>Récents</h2><button onClick={() => openApp("files")} type="button">Tous les fichiers <ArrowRight size={13} /></button></div>
            {files.length ? [...files].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4).map((file) => (
              <button className="start-recent-item" key={file.id} onClick={() => openOsFile(file)} type="button">
                <span className="recent-file-icon"><FileText size={16} /></span><span><strong>{file.name}</strong><small>{file.kind === "document" ? "Megasoft Docs" : file.kind === "sheet" ? "Megasoft Sheets" : "Megasoft Studio"}</small></span>
                <span>{file.updatedAt ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(new Date(file.updatedAt)) : "Exemple"}</span>
              </button>
            )) : <p className="start-recent-empty">Vos fichiers récents apparaîtront ici.</p>}
          </section>
          <footer className="os-start-menu-footer">
            {profileEditing ? (
              <form className="start-menu-profile-editor" onSubmit={saveProfile}>
                <label className="sr-only" htmlFor="start-menu-user-name">Nom d’utilisateur</label>
                <input autoComplete="name" id="start-menu-user-name" maxLength={32} onChange={(event) => setProfileDraft(event.target.value)} value={profileDraft} />
                <button aria-label="Enregistrer le nom" type="submit"><Check size={15} /></button>
                <button aria-label="Annuler la modification" onClick={() => { setProfileEditing(false); setProfileError(""); }} type="button"><X size={15} /></button>
              </form>
            ) : (
              <button className="start-profile" onClick={() => { setProfileDraft(userName); setProfileEditing(true); setProfileError(""); }} type="button">
                <span className="user-avatar">{userName.trim().charAt(0).toLocaleUpperCase("fr-FR") || "U"}</span><span>{userName}</span>
              </button>
            )}
            <div className="start-footer-actions">
              <button aria-label="Paramètres" onClick={() => openApp("settings")} title="Paramètres" type="button"><Settings size={17} /></button>
              <button aria-label="Verrouiller" onClick={lockDesktop} title="Verrouiller" type="button"><LockKeyhole size={17} /></button>
              <button aria-label="Éteindre" onClick={shutDownSystem} title="Éteindre" type="button"><Power size={17} /></button>
            </div>
          </footer>
          {profileError && <p className="start-menu-profile-error" role="alert">{profileError}</p>}
        </section>
      )}

      {controlCenterOpen && (
        <section aria-label="Centre de contrôle rapide" className="quick-control-center">
          <div className="quick-control-heading"><div><strong>Centre de contrôle</strong><span>{connected ? "Système prêt" : "Mode hors ligne"}</span></div><button aria-label="Fermer le centre de contrôle" onClick={() => setControlCenterOpen(false)} type="button"><X size={16} /></button></div>
          <div className="quick-control-tiles">
            <button aria-pressed={systemSettings.wifiEnabled && !systemSettings.airplaneMode} className={systemSettings.wifiEnabled && !systemSettings.airplaneMode ? "selected" : ""} onClick={() => updateSystemSettings({ wifiEnabled: !systemSettings.wifiEnabled })} type="button"><Wifi size={17} /><span>Wi-Fi</span><small>{connected ? "Connecté" : systemSettings.wifiEnabled && !systemSettings.airplaneMode ? "Sans Internet" : "Désactivé"}</small></button>
            <button aria-pressed={systemSettings.nightLight} className={systemSettings.nightLight ? "selected" : ""} onClick={() => updateSystemSettings({ nightLight: !systemSettings.nightLight })} type="button"><Moon size={17} /><span>Lumière nocturne</span><small>{systemSettings.nightLight ? "Activée" : "Désactivée"}</small></button>
            <button aria-pressed={systemSettings.airplaneMode} className={systemSettings.airplaneMode ? "selected" : ""} onClick={() => updateSystemSettings({ airplaneMode: !systemSettings.airplaneMode })} type="button"><Plane size={17} /><span>Mode Avion</span><small>{systemSettings.airplaneMode ? "Activé" : "Désactivé"}</small></button>
            <button aria-pressed={systemSettings.systemSounds} className={systemSettings.systemSounds ? "selected" : ""} onClick={() => updateSystemSettings({ systemSounds: !systemSettings.systemSounds })} type="button">{systemSettings.systemSounds ? <Volume2 size={17} /> : <VolumeX size={17} />}<span>Son</span><small>{systemSettings.systemSounds ? "Activé" : "Désactivé"}</small></button>
          </div>
          <label className="brightness-control"><Sun size={17} /><span>Luminosité</span><input aria-label="Luminosité" max="100" min="40" onChange={(event) => updateSystemSettings({ brightness: Number(event.target.value) })} type="range" value={systemSettings.brightness} /><strong>{systemSettings.brightness}%</strong></label>
          <button className="quick-settings-button" onClick={() => openApp("settings")} type="button"><Settings size={16} /> Ouvrir les Paramètres <ArrowRight size={15} /></button>
        </section>
      )}

      <footer className="os-taskbar fixed bottom-0 inset-x-0 h-14 z-40 flex items-center justify-center">
        <div className="taskbar-centered-group">
          <button aria-expanded={startMenuOpen} aria-label="Ouvrir le menu Démarrer" className={`taskbar-start-button${startMenuOpen ? " active" : ""}`} onClick={() => { setStartMenuOpen((open) => !open); setControlCenterOpen(false); }} type="button"><MegasoftLogo compact /></button>
          <button aria-label="Rechercher avec Megasoft AI" className="taskbar-ai-button" onClick={() => openApp("ai")} title="Rechercher avec Megasoft AI" type="button"><Search size={17} /><span>IA</span></button>
          <div aria-label="Applications ouvertes" className="taskbar-open-apps">
            {windows.map((windowState) => {
              const windowId = windowState.id;
              const miniApp = windowId.startsWith("mini:") ? installedApps.find((app) => app.id === windowId.slice(5)) : undefined;
              const app = apps.find((item) => item.id === windowId);
              const Icon = app?.icon ?? Sparkles;
              return (
                <button aria-label={`Basculer vers ${miniApp?.name ?? app?.label ?? "Application"}`} aria-current={activeApp === windowId ? "page" : undefined} className={`taskbar-open-app${activeApp === windowId ? " active" : ""}${windowState.isMinimized ? " minimized" : ""}`} key={windowId} onClick={() => { focusWindow(windowId); setStartMenuOpen(false); }} title={miniApp?.name ?? app?.label} type="button">
                  {miniApp ? <span>{miniApp.icon}</span> : <Icon size={18} />}
                </button>
              );
            })}
          </div>
        </div>
        <div className="taskbar-system-area">
          <button aria-expanded={controlCenterOpen} aria-label="Ouvrir le centre de contrôle" className="taskbar-status-button" onClick={() => { setControlCenterOpen((open) => !open); setStartMenuOpen(false); }} type="button">
            {connected ? <Wifi size={16} /> : <WifiOff size={16} />}<BatteryFull size={17} /><span className="taskbar-clock"><strong>{clock || "—:—"}</strong><small>{dateLabel || "—/—/——"}</small></span>
          </button>
        </div>
        <button
          aria-label="Afficher le bureau et réduire toutes les fenêtres"
          className="taskbar-show-desktop"
          onClick={() => {
            setWindows((current) => current.map((windowState) => ({ ...windowState, isMinimized: true })));
            setActiveWindowId(null);
            setStartMenuOpen(false);
            setControlCenterOpen(false);
          }}
          title="Afficher le bureau"
          type="button"
        />
      </footer>
      <span className="sr-only" aria-live="polite">{activeWindowLabel} ouvert</span>
      {notification && (
        <div aria-live="polite" className="os-notification-toast" role="status">
          <span className="notification-toast-mark"><Wifi size={15} /></span>
          <span><strong>Megasoft</strong><small>{notification}</small></span>
          <button aria-label="Fermer la notification" onClick={() => setNotification("")} type="button"><X size={14} /></button>
        </div>
      )}
      {locked && (
        <LockScreen
          backgroundImage={wallpaperImage}
          dailyLandscape={wallpaperMode === "daily" ? dailyLandscape : undefined}
          locked
          onNextLandscape={advanceDailyLandscape}
          onUnlock={() => setLocked(false)}
          onUserNameChange={saveUserName}
          userName={userName}
        />
      )}
      {systemSettings.nightLight && <div aria-hidden="true" className="night-light-overlay" />}
      {powerPhase !== "running" && (
        <section
          aria-label="Alimentation Megasoft OS"
          className={`power-screen${powerPhase === "shutting-down" ? " is-shutting-down" : ""}${powerPhase === "off" ? " is-off" : ""}`}
          role="status"
        >
          <MegasoftLogo />
          {powerPhase === "off" ? (
            <>
              <Power className="power-screen-icon" size={34} />
              <h1>Megasoft OS est éteint</h1>
              <p>Votre session et vos fichiers sont conservés sur cet appareil.</p>
              <button onClick={powerOnSystem} type="button"><Power size={17} /> Démarrer Megasoft OS</button>
            </>
          ) : (
            <>
              <span className="power-screen-loader" />
              <h1>
                {powerPhase === "restarting"
                  ? "Redémarrage de Megasoft OS"
                  : powerPhase === "shutting-down"
                    ? "Arrêt de Megasoft OS"
                    : "Démarrage de Megasoft OS"}
              </h1>
              <p>
                {powerPhase === "restarting"
                  ? "Fermeture de la session…"
                  : powerPhase === "shutting-down"
                    ? "Arrêt sécurisé de la session…"
                    : "Préparation de votre espace de travail…"}
              </p>
            </>
          )}
        </section>
      )}
    </div>
  );
}

export default MegasoftDesktop;
