"use client";

import {
  Activity,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Code2,
  Command,
  Download,
  FilePlus2,
  FileText,
  FolderOpen,
  Home,
  LayoutGrid,
  LockKeyhole,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Pencil,
  Plus,
  Power,
  RotateCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Table2,
  Terminal,
  Wifi,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import MegasoftLogo from "@/components/MegasoftLogo";
import FilesApp from "@/components/FilesApp";
import LockScreen from "@/components/LockScreen";
import SettingsApp from "@/components/SettingsApp";
import {
  createOsFileId,
  deleteOsFile,
  getFilesSnapshot,
  getServerFilesSnapshot,
  getServerWallpaperSnapshot,
  getWallpaperSnapshot,
  parseOsFiles,
  saveLockPin,
  saveOsFile,
  saveWallpaper,
  subscribeToFiles,
  subscribeToWallpaper,
  wallpaperChoices,
  type DocumentFile,
  type OsFile,
  type SheetFile,
  type StudioFile,
  type WallpaperId,
  USER_NAME_STORAGE_KEY,
} from "@/components/osStorage";

type AppId = "home" | "ai" | "docs" | "sheets" | "studio" | "chat" | "terminal" | "files" | "settings";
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
];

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
  onOpen,
  onPrompt,
}: {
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
          <span className="app-count"><LayoutGrid size={15} /> {featuredApps.length} applications</span>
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
  const [activeApp, setActiveApp] = useState<AppId>("home");
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [locked, setLocked] = useState(true);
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
  const wallpaperId = useSyncExternalStore(
    subscribeToWallpaper,
    getWallpaperSnapshot,
    getServerWallpaperSnapshot,
  );
  const wallpaper = wallpaperChoices.find((choice) => choice.id === wallpaperId) ?? wallpaperChoices[0];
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
    setStartMenuOpen(false);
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
      setActiveApp("docs");
    } else if (file.kind === "studio") {
      setActiveStudioId(file.id);
      setActiveApp("studio");
    } else {
      setActiveSheetId(file.id);
      setActiveApp("sheets");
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
      setStorageError("");
      return true;
    } catch {
      setStorageError("Impossible d’enregistrer le fond d’écran sur cet appareil.");
      return false;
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

  function restartSystem() {
    setStartMenuOpen(false);
    setPowerPhase("restarting");
    powerTimer.current = window.setTimeout(() => {
      setActiveApp("home");
      setLocked(true);
      setPowerPhase("running");
    }, 2_400);
  }

  function shutDownSystem() {
    setStartMenuOpen(false);
    setPowerPhase("shutting-down");
    powerTimer.current = window.setTimeout(() => setPowerPhase("off"), 1_600);
  }

  function powerOnSystem() {
    setPowerPhase("starting");
    powerTimer.current = window.setTimeout(() => {
      setActiveApp("home");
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
    updateClock();
    updateNetwork();
    const timer = window.setInterval(updateClock, 30_000);
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
    };
  }, []);

  useEffect(() => () => {
    if (powerTimer.current !== null) window.clearTimeout(powerTimer.current);
  }, []);

  const currentApp = apps.find((app) => app.id === activeApp) ?? apps[0];
  const studioPreview = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${studioCss}</style></head><body>${studioHtml}<script>${studioJs}<\/script></body></html>`,
    [studioCss, studioHtml, studioJs],
  );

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
    setActiveApp("ai");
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

  function renderWorkspace() {
    if (activeApp === "home") {
      return <HomeWorkspace onOpen={setActiveApp} onPrompt={sendHomePrompt} />;
    }
    if (activeApp === "ai" || activeApp === "chat") {
      const app = currentApp;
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
            emptyTitle={activeApp === "chat" ? "Une conversation qui avance avec vous." : "Que puis-je faire pour vous ?"}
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
            app={currentApp}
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
            app={currentApp}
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
            app={currentApp}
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
          error={profileError || storageError}
          onSavePin={changeLockPin}
          onSaveUserName={saveUserName}
          onWallpaperChange={changeWallpaper}
          online={online}
          userName={userName}
          wallpaper={wallpaperId}
        />
      );
    }
    return (
      <div className="app-workspace terminal-app-workspace">
        <AppHeading
          app={currentApp}
          action={<span className="local-badge"><span /> Session locale</span>}
        />
        <TerminalWorkspace />
      </div>
    );
  }

  return (
    <div className="desktop-shell" style={{ backgroundImage: wallpaper.background }}>
      <header className="topbar">
        <div className="topbar-brand"><MegasoftLogo compact /></div>
        <nav aria-label="Applications ouvertes" className="app-tabs">
          {apps.map((app) => {
            const Icon = app.icon;
            return (
              <button
                aria-current={activeApp === app.id ? "page" : undefined}
                className={`app-tab${activeApp === app.id ? " active" : ""}`}
                key={app.id}
                onClick={() => { setActiveApp(app.id); setStartMenuOpen(false); }}
                type="button"
              >
                <Icon aria-hidden="true" size={15} />
                <span>{app.shortLabel}</span>
                {activeApp === app.id && <i className="tab-indicator" />}
              </button>
            );
          })}
        </nav>
        <div className="topbar-actions">
          <button aria-label="Ouvrir les applications" className="topbar-icon-button" onClick={() => setStartMenuOpen((open) => !open)} type="button"><Search size={17} /></button>
        </div>
      </header>

      <main className="desktop-workspace min-h-0 flex-1 overflow-y-auto">
        {renderWorkspace()}
      </main>

      {startMenuOpen && (
        <div className="start-menu">
          <div className="start-menu-heading"><MegasoftLogo /><button aria-label="Fermer le menu" onClick={() => setStartMenuOpen(false)} type="button"><X size={16} /></button></div>
          <div className="start-menu-search"><Search size={16} /><span>Rechercher une application</span></div>
          <p className="start-menu-label">ÉPINGLÉES</p>
          <div className="start-menu-grid">
            {apps.filter((app) => app.id !== "home").map((app) => (
              <button key={app.id} onClick={() => { setActiveApp(app.id); setStartMenuOpen(false); }} type="button">
                <AppIcon app={app} size="small" /><span>{app.shortLabel}</span>
              </button>
            ))}
          </div>
          {profileEditing ? (
            <form className="start-menu-profile-editor" onSubmit={saveProfile}>
              <label className="sr-only" htmlFor="start-menu-user-name">Nom d’utilisateur</label>
              <input
                autoComplete="name"
                id="start-menu-user-name"
                maxLength={32}
                onChange={(event) => setProfileDraft(event.target.value)}
                value={profileDraft}
              />
              <button aria-label="Enregistrer le nom" type="submit"><Check size={15} /></button>
              <button aria-label="Annuler la modification" onClick={() => { setProfileEditing(false); setProfileError(""); }} type="button"><X size={15} /></button>
            </form>
          ) : (
            <div className="start-menu-footer">
              <span><span className="user-avatar">{userName.trim().charAt(0).toLocaleUpperCase("fr-FR") || "U"}</span>{userName}</span>
              <button
                aria-label="Modifier le nom d’utilisateur"
                className="start-menu-profile-button"
                onClick={() => { setProfileDraft(userName); setProfileEditing(true); setProfileError(""); }}
                title="Modifier le profil"
                type="button"
              >
                <Pencil size={14} /> Profil
              </button>
              <button className="start-menu-lock-button" onClick={lockDesktop} type="button">
                <LockKeyhole size={15} /> 🔒 Verrouiller
              </button>
            </div>
          )}
          {profileError && <p className="start-menu-profile-error" role="alert">{profileError}</p>}
          <div className="start-menu-power-actions">
            <button onClick={lockDesktop} type="button"><LockKeyhole size={16} /><span>🔒 Verrouiller</span></button>
            <button onClick={restartSystem} type="button"><RotateCw size={16} /><span>🔄 Redémarrer</span></button>
            <button onClick={shutDownSystem} type="button"><Power size={16} /><span>⏻ Éteindre</span></button>
          </div>
        </div>
      )}

      <footer className="taskbar">
        <div className="taskbar-left">
          <button
            aria-expanded={startMenuOpen}
            aria-label="Ouvrir le menu Démarrer"
            className={`start-button${startMenuOpen ? " active" : ""}`}
            onClick={() => setStartMenuOpen((open) => !open)}
            type="button"
          >
            <MegasoftLogo compact />
            <span>Démarrer</span>
          </button>
          <span className="taskbar-divider" />
          <div className="taskbar-pinned">
            {[apps[1], apps[2], apps[3], apps[4], apps[6]].map((app) => {
              const Icon = app.icon;
              return (
                <button
                  aria-label={`Ouvrir ${app.label}`}
                  className={`taskbar-app${activeApp === app.id ? " active" : ""}`}
                  key={app.id}
                  onClick={() => { setActiveApp(app.id); setStartMenuOpen(false); }}
                  title={app.label}
                  type="button"
                >
                  <Icon size={18} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="taskbar-center">
          <span className="taskbar-status"><span className={`status-dot${online ? "" : " offline"}`} />{online ? "Système prêt" : "Mode hors ligne"}</span>
        </div>
        <div className="taskbar-right">
          <button aria-label={online ? "Wi-Fi connecté" : "Wi-Fi déconnecté"} className="system-tray-button" type="button">
            <Wifi size={16} />
          </button>
          <div className="taskbar-clock"><strong>{clock || "—:—"}</strong><span>{dateLabel || "—/—/——"}</span></div>
        </div>
      </footer>
      <span className="sr-only" aria-live="polite">{currentApp.label} ouvert</span>
      {locked && (
        <LockScreen
          backgroundImage={wallpaper.background}
          locked
          onUnlock={() => setLocked(false)}
          onUserNameChange={saveUserName}
          userName={userName}
        />
      )}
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
