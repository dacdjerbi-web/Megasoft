"use client";

import {
  Check,
  Info,
  LockKeyhole,
  Palette,
  ShieldCheck,
  UserRound,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import {
  type WallpaperId,
  wallpaperChoices,
} from "@/components/osStorage";

type SettingsAppProps = {
  error?: string;
  online: boolean;
  onSavePin: (pin: string) => Promise<boolean>;
  onSaveUserName: (name: string) => boolean;
  onWallpaperChange: (wallpaper: WallpaperId) => boolean;
  userName: string;
  wallpaper: WallpaperId;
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
  userName,
  wallpaper,
}: SettingsAppProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("display");
  const [nameDraft, setNameDraft] = useState(userName);
  const [pinDraft, setPinDraft] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [battery, setBattery] = useState<BatteryState>({ status: "loading" });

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
              <div aria-label="Fonds d’écran" className="wallpaper-grid">
                {wallpaperChoices.map((choice) => (
                  <button
                    aria-pressed={wallpaper === choice.id}
                    className={`wallpaper-choice${wallpaper === choice.id ? " selected" : ""}`}
                    key={choice.id}
                    onClick={() => onWallpaperChange(choice.id)}
                    type="button"
                  >
                    <span className="wallpaper-preview" style={{ backgroundImage: choice.background }}>
                      {wallpaper === choice.id && <i><Check size={16} /></i>}
                    </span>
                    <span>{choice.name}</span>
                  </button>
                ))}
              </div>
              {error && <p className="settings-error" role="alert">{error}</p>}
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
