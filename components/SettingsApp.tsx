"use client";

import {
  Check,
  Globe2,
  ImagePlus,
  Info,
  LockKeyhole,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Volume2,
  UserRound,
  Upload,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import {
  type WallpaperMode,
  type WallpaperId,
  type WorldLandscape,
  type SystemSettings,
  wallpaperChoices,
} from "@/components/osStorage";

type SettingsAppProps = {
  error?: string;
  online: boolean;
  onSavePin: (pin: string) => Promise<boolean>;
  onSaveUserName: (name: string) => boolean;
  onWallpaperChange: (wallpaper: WallpaperId) => boolean;
  onWallpaperModeChange: (mode: WallpaperMode) => boolean;
  onCustomWallpaperChange: (imageData: string) => boolean;
  onSystemSettingsChange: (patch: Partial<SystemSettings>) => boolean;
  onFactoryReset: () => boolean;
  onNextLandscape: () => void;
  systemSettings: SystemSettings;
  userName: string;
  wallpaper: WallpaperId;
  wallpaperMode: WallpaperMode;
  customWallpaper: string;
  dailyLandscape: WorldLandscape;
};

type BatteryManagerLike = {
  level: number;
  charging: boolean;
  addEventListener: (event: "levelchange" | "chargingchange", listener: () => void) => void;
  removeEventListener: (event: "levelchange" | "chargingchange", listener: () => void) => void;
};

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

type BatteryState = {
  status: "loading" | "ready" | "unavailable";
  level?: number;
  charging?: boolean;
};

type SettingsTab = "display" | "account" | "about";

export default function SettingsApp({
  error = "",
  online,
  onSavePin,
  onSaveUserName,
  onWallpaperChange,
  onWallpaperModeChange,
  onCustomWallpaperChange,
  onSystemSettingsChange,
  onFactoryReset,
  onNextLandscape,
  systemSettings,
  userName,
  wallpaper,
  wallpaperMode,
  customWallpaper,
  dailyLandscape,
}: SettingsAppProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("display");
  const [nameDraft, setNameDraft] = useState(userName);
  const [pinDraft, setPinDraft] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [battery, setBattery] = useState<BatteryState>({ status: "loading" });
  const [wallpaperMessage, setWallpaperMessage] = useState("");
  const [systemMessage, setSystemMessage] = useState("");

  function updateSystemSettings(patch: Partial<SystemSettings>) {
    setSystemMessage(
      onSystemSettingsChange(patch)
        ? ""
        : "Impossible d’enregistrer ce réglage sur cet appareil.",
    );
  }

  useEffect(() => {
    let disposed = false;
    let batteryManager: BatteryManagerLike | undefined;
    let updateBatteryListener: (() => void) | undefined;
    let deferredTimer: number | undefined;
    const navigatorWithBattery = window.navigator as NavigatorWithBattery;

    if (!navigatorWithBattery.getBattery) {
      deferredTimer = window.setTimeout(() => {
        if (!disposed) setBattery({ status: "unavailable" });
      }, 0);
    } else {
      void navigatorWithBattery.getBattery().then((manager) => {
        if (disposed) return;
        batteryManager = manager;
        updateBatteryListener = () => {
          setBattery({
            status: "ready",
            level: Math.round(manager.level * 100),
            charging: manager.charging,
          });
        };
        updateBatteryListener();
        manager.addEventListener("levelchange", updateBatteryListener);
        manager.addEventListener("chargingchange", updateBatteryListener);
      }).catch(() => {
        if (!disposed) setBattery({ status: "unavailable" });
      });
    }

    return () => {
      disposed = true;
      if (deferredTimer !== undefined) window.clearTimeout(deferredTimer);
      if (batteryManager && updateBatteryListener) {
        batteryManager.removeEventListener("levelchange", updateBatteryListener);
        batteryManager.removeEventListener("chargingchange", updateBatteryListener);
      }
    };
  }, []);

  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAccountMessage(
      onSaveUserName(nameDraft)
        ? "Nom d’utilisateur enregistré."
        : "Le nom d’utilisateur n’a pas pu être enregistré.",
    );
  }

  function importWallpaper(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setWallpaperMessage("Choisissez un fichier image.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setWallpaperMessage("La photo doit faire 20 Mo ou moins.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      try {
        const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas indisponible");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL("image/jpeg", 0.82);
        const saved = onCustomWallpaperChange(imageData);
        setWallpaperMessage(saved ? "Photo optimisée et enregistrée sur cet appareil." : "Impossible d’enregistrer cette photo.");
      } catch {
        setWallpaperMessage("Impossible de traiter cette photo.");
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setWallpaperMessage("Impossible de lire ce fichier image.");
    };
    image.src = objectUrl;
  }

  async function savePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAccountMessage("");
    if (!/^\d{4}$/.test(pinDraft)) {
      setAccountMessage("Le code PIN doit contenir exactement 4 chiffres.");
      return;
    }
    setIsSavingPin(true);
    try {
      const saved = await onSavePin(pinDraft);
      setAccountMessage(saved ? "Nouveau code PIN enregistré." : "Le code PIN n’a pas pu être enregistré.");
      if (saved) setPinDraft("");
    } catch {
      setAccountMessage("Une erreur est survenue pendant l’enregistrement du code PIN.");
    } finally {
      setIsSavingPin(false);
    }
  }

  return (
    <div className="app-workspace settings-app">
      <header className="settings-app-heading">
        <div>
          <p className="eyebrow">PERSONNALISATION</p>
          <h1>Paramètres</h1>
          <p className="settings-app-description">Adaptez Megasoft OS à votre façon de travailler.</p>
        </div>
        <span className="settings-heading-mark"><Zap size={18} /></span>
      </header>

      <div className="settings-layout">
        <nav aria-label="Sections des paramètres" className="settings-navigation">
          <SettingsTabButton active={activeTab === "display"} icon={<Palette size={17} />} label="Personnalisation" onClick={() => setActiveTab("display")} />
          <SettingsTabButton active={activeTab === "account"} icon={<UserRound size={17} />} label="Compte et sécurité" onClick={() => setActiveTab("account")} />
          <SettingsTabButton active={activeTab === "about"} icon={<Info size={17} />} label="À propos" onClick={() => setActiveTab("about")} />
        </nav>

        <section className="settings-panel">
          {activeTab === "display" && (
            <>
              <div className="settings-section-heading">
                <h2>Arrière-plan</h2>
                <p>Choisissez un fond pour le bureau et l’écran de verrouillage.</p>
              </div>
              <div aria-label="Mode de fond d’écran" className="wallpaper-mode-grid" role="group">
                <button aria-pressed={wallpaperMode === "daily"} className={`wallpaper-mode-card${wallpaperMode === "daily" ? " selected" : ""}`} onClick={() => onWallpaperModeChange("daily")} type="button">
                  <span className="wallpaper-mode-preview" style={{ backgroundImage: `url("${dailyLandscape.image}")` }}><Globe2 size={18} /></span>
                  <span><strong>Découverte du Monde</strong><small>Changement chaque jour</small></span>
                  {wallpaperMode === "daily" && <Check size={16} />}
                </button>
                <button aria-pressed={wallpaperMode === "custom"} className={`wallpaper-mode-card${wallpaperMode === "custom" ? " selected" : ""}`} onClick={() => onWallpaperModeChange("custom")} type="button">
                  <span className="wallpaper-mode-preview" style={{ backgroundImage: customWallpaper ? `url("${customWallpaper}")` : "linear-gradient(145deg,#344254,#19232d)" }}><ImagePlus size={18} /></span>
                  <span><strong>Mes Photos importées</strong><small>iPad, clé USB ou appareil</small></span>
                  {wallpaperMode === "custom" && <Check size={16} />}
                </button>
                <button aria-pressed={wallpaperMode === "abstract"} className={`wallpaper-mode-card${wallpaperMode === "abstract" ? " selected" : ""}`} onClick={() => onWallpaperModeChange("abstract")} type="button">
                  <span className="wallpaper-mode-preview" style={{ backgroundImage: wallpaperChoices.find((choice) => choice.id === wallpaper)?.background ?? wallpaperChoices[0].background }}><Palette size={18} /></span>
                  <span><strong>Fonds abstraits sombres</strong><small>{wallpaperChoices.find((choice) => choice.id === wallpaper)?.name}</small></span>
                  {wallpaperMode === "abstract" && <Check size={16} />}
                </button>
              </div>
              {wallpaperMode === "daily" && (
                <div className="daily-landscape-details">
                  <span aria-label={`${dailyLandscape.place}, ${dailyLandscape.country}`} className="daily-landscape-thumb" role="img" style={{ backgroundImage: `url("${dailyLandscape.image}")` }} />
                  <div className="daily-landscape-copy">
                    <strong>{dailyLandscape.place}, {dailyLandscape.country}</strong>
                    <small>Photo : {dailyLandscape.author} · {dailyLandscape.license}</small>
                    <a href={dailyLandscape.source} rel="noreferrer" target="_blank">Voir la source Wikimedia Commons</a>
                  </div>
                  <button className="secondary-button" onClick={onNextLandscape} type="button">Paysage suivant</button>
                </div>
              )}
              {wallpaperMode === "custom" && (
                <div className="wallpaper-import-row">
                  <label className="wallpaper-upload-button" htmlFor="wallpaper-photo-upload"><Upload size={15} /> Importer une photo</label>
                  <input accept="image/*" className="wallpaper-file-input" id="wallpaper-photo-upload" onChange={importWallpaper} type="file" />
                  <span>JPG, PNG, WebP · 20 Mo max, optimisée localement</span>
                </div>
              )}
              {wallpaperMode === "abstract" && (
                <div aria-label="Fonds abstraits" className="wallpaper-grid">
                  {wallpaperChoices.map((choice) => (
                    <button aria-pressed={wallpaper === choice.id} className={`wallpaper-choice${wallpaper === choice.id ? " selected" : ""}`} key={choice.id} onClick={() => onWallpaperChange(choice.id)} type="button">
                      <span className="wallpaper-preview" style={{ backgroundImage: choice.background }}>
                        {wallpaper === choice.id && <i><Check size={16} /></i>}
                      </span>
                      <span>{choice.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {wallpaperMessage && <p className="settings-feedback" role="status">{wallpaperMessage}</p>}
              {error && <p className="settings-error" role="alert">{error}</p>}
              <div className="settings-section-heading system-settings-heading">
                <h2>Apparence et affichage</h2>
                <p>Les changements sont appliqués immédiatement à tout le bureau.</p>
              </div>
              <div className="system-settings-list">
                <div className="system-setting-card">
                  <label className="system-setting-label" htmlFor="settings-brightness">
                    <span className="system-setting-icon"><Zap size={17} /></span>
                    <span><strong>Luminosité logicielle</strong><small>Réglez la luminosité de l’ensemble de l’écran.</small></span>
                    <strong className="system-setting-value">{systemSettings.brightness}%</strong>
                  </label>
                  <input
                    className="system-setting-range"
                    id="settings-brightness"
                    max="100"
                    min="40"
                    onChange={(event) => updateSystemSettings({ brightness: Number(event.target.value) })}
                    type="range"
                    value={systemSettings.brightness}
                  />
                </div>
                <SystemSettingToggle
                  checked={systemSettings.nightLight}
                  description="Applique une teinte chaude à tout l’écran."
                  icon={<Moon size={17} />}
                  label="Lumière nocturne"
                  onChange={(checked) => updateSystemSettings({ nightLight: checked })}
                />
                <div className="system-setting-card">
                  <div className="system-setting-label">
                    <span className="system-setting-icon"><SlidersHorizontal size={17} /></span>
                    <span><strong>Taille des icônes du bureau</strong><small>Choisissez la taille des raccourcis.</small></span>
                  </div>
                  <div aria-label="Taille des icônes du bureau" className="settings-segmented-control" role="group">
                    {([
                      ["small", "Petite"],
                      ["normal", "Normale"],
                      ["large", "Grande"],
                    ] as const).map(([size, label]) => (
                      <button
                        aria-pressed={systemSettings.desktopIconSize === size}
                        className={systemSettings.desktopIconSize === size ? "selected" : ""}
                        key={size}
                        onClick={() => updateSystemSettings({ desktopIconSize: size })}
                        type="button"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <SystemSettingToggle
                  checked={systemSettings.glassmorphism}
                  description="Transparence et flou des fenêtres et menus."
                  icon={<Palette size={17} />}
                  label="Effet de flou (Glassmorphism)"
                  onChange={(checked) => updateSystemSettings({ glassmorphism: checked })}
                />
              </div>
              <div className="settings-section-heading notification-settings-heading">
                <h2>Sons et notifications</h2>
                <p>Personnalisez les alertes du système.</p>
              </div>
              <div className="system-settings-list">
                <SystemSettingToggle
                  checked={systemSettings.systemSounds}
                  description="Petit son à l’ouverture, au verrouillage et aux alertes."
                  icon={<Volume2 size={17} />}
                  label="Sons système"
                  onChange={(checked) => updateSystemSettings({ systemSounds: checked })}
                />
                <SystemSettingToggle
                  checked={systemSettings.doNotDisturb}
                  description="Masque les notifications temporaires."
                  icon={<ShieldCheck size={17} />}
                  label="Ne pas déranger"
                  onChange={(checked) => updateSystemSettings({ doNotDisturb: checked })}
                />
              </div>
              {systemMessage && <p className="settings-error" role="alert">{systemMessage}</p>}
            </>
          )}

          {activeTab === "account" && (
            <>
              <div className="settings-section-heading">
                <h2>Compte et sécurité</h2>
                <p>Votre nom et votre code restent enregistrés sur cet appareil.</p>
              </div>
              <form className="settings-form" onSubmit={saveName}>
                <label htmlFor="settings-user-name">Nom d’utilisateur</label>
                <div className="settings-input-row">
                  <input
                    autoComplete="name"
                    id="settings-user-name"
                    maxLength={32}
                    onChange={(event) => setNameDraft(event.target.value)}
                    value={nameDraft}
                  />
                  <button className="secondary-button" type="submit"><Check size={15} /> Enregistrer</button>
                </div>
              </form>
              <form className="settings-form" onSubmit={savePin}>
                <label htmlFor="settings-lock-pin">Nouveau code PIN à 4 chiffres</label>
                <div className="settings-input-row">
                  <input
                    autoComplete="new-password"
                    id="settings-lock-pin"
                    inputMode="numeric"
                    maxLength={4}
                    onChange={(event) => setPinDraft(event.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    type="password"
                    value={pinDraft}
                  />
                  <button className="secondary-button" disabled={isSavingPin} type="submit">
                    <LockKeyhole size={15} /> {isSavingPin ? "Enregistrement…" : "Changer le PIN"}
                  </button>
                </div>
              </form>
              <div className="settings-section-heading account-security-heading">
                <h2>Verrouillage automatique</h2>
                <p>Verrouillez Megasoft après une période d’inactivité.</p>
              </div>
              <label className="system-setting-card auto-lock-setting" htmlFor="settings-auto-lock">
                <span className="system-setting-icon"><LockKeyhole size={17} /></span>
                <span><strong>Délai avant verrouillage</strong><small>Le décompte redémarre à chaque activité.</small></span>
                <select
                  id="settings-auto-lock"
                  onChange={(event) => {
                    const delay = event.currentTarget.value;
                    if (delay === "never" || delay === "1" || delay === "5") {
                      updateSystemSettings({ autoLock: delay });
                    }
                  }}
                  value={systemSettings.autoLock}
                >
                  <option value="never">Jamais</option>
                  <option value="1">1 min</option>
                  <option value="5">5 min</option>
                </select>
              </label>
              <div className="settings-danger-zone">
                <div>
                  <strong>Réinitialiser Megasoft</strong>
                  <small>Efface les préférences, fichiers, applications et identifiants locaux.</small>
                </div>
                <button
                  className="settings-reset-button"
                  onClick={() => {
                    if (!window.confirm("Réinitialiser Megasoft ? Tous les fichiers, préférences et identifiants Megasoft enregistrés sur cet appareil seront supprimés.")) return;
                    if (!onFactoryReset()) setSystemMessage("Impossible de réinitialiser Megasoft sur cet appareil.");
                  }}
                  type="button"
                >
                  <RotateCcw size={15} /> Remise à zéro d’usine
                </button>
              </div>
              {systemMessage && <p className="settings-error" role="alert">{systemMessage}</p>}
              {accountMessage && <p className="settings-feedback" role="status">{accountMessage}</p>}
              {error && <p className="settings-error" role="alert">{error}</p>}
            </>
          )}

          {activeTab === "about" && (
            <>
              <div className="settings-section-heading">
                <h2>À propos de Megasoft OS</h2>
                <p>Informations sur cette session et cet appareil.</p>
              </div>
              <div className="about-brand-card">
                <span className="about-brand-icon">M</span>
                <span><strong>Megasoft OS 1.0</strong><small>Votre espace de travail moderne</small></span>
              </div>
              <div className="about-status-list">
                <div>
                  {online ? <Wifi size={17} /> : <WifiOff size={17} />}
                  <span><strong>Réseau</strong><small>{online ? "En ligne" : "Hors-ligne"}</small></span>
                  <i className={online ? "online" : "offline"} />
                </div>
                <div>
                  <Zap size={17} />
                  <span><strong>Batterie</strong><small>
                    {battery.status === "loading"
                      ? "Vérification…"
                      : battery.status === "unavailable"
                        ? "Indisponible sur cet appareil"
                        : `${battery.level}%${battery.charging ? " · En charge" : ""}`}
                  </small></span>
                  {battery.status === "ready" && <span className="battery-level">{battery.level}%</span>}
                </div>
              </div>
              <p className="about-privacy-note"><ShieldCheck size={15} /> Les préférences sont conservées localement dans votre navigateur.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function SystemSettingToggle({
  checked,
  description,
  icon,
  label,
  onChange,
}: {
  checked: boolean;
  description: string;
  icon: ReactNode;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="system-setting-card system-setting-toggle-row">
      <span className="system-setting-icon">{icon}</span>
      <span className="system-setting-copy"><strong>{label}</strong><small>{description}</small></span>
      <button
        aria-checked={checked}
        aria-label={label}
        className={`settings-switch${checked ? " on" : ""}`}
        onClick={() => onChange(!checked)}
        role="switch"
        type="button"
      >
        <span />
      </button>
    </div>
  );
}

function SettingsTabButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-current={active ? "page" : undefined}
      className={`settings-navigation-button${active ? " active" : ""}`}
      onClick={onClick}
      type="button"
    >
      {icon}<span>{label}</span>
    </button>
  );
}
