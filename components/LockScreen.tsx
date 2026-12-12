"use client";

import { ArrowRight, Delete, LockKeyhole, MapPin, RotateCw, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import MegasoftLogo from "@/components/MegasoftLogo";
import {
  hashLockCredential,
  isStoredLockCredential,
  LOCK_CREDENTIAL_STORAGE_KEY,
  type StoredLockCredential,
  type WorldLandscape,
} from "@/components/osStorage";

const UNLOCK_ANIMATION_MS = 680;

type CredentialMode = "pin" | "password";
type CredentialStatus = "loading" | "none" | "ready" | "error";

type LockScreenProps = {
  backgroundImage: string;
  locked: boolean;
  userName: string;
  dailyLandscape?: WorldLandscape;
  onNextLandscape?: () => void;
  onUnlock: () => void;
  onUserNameChange: (name: string) => boolean;
};

export default function LockScreen({
  backgroundImage,
  locked,
  userName,
  dailyLandscape,
  onNextLandscape,
  onUnlock,
  onUserNameChange,
}: LockScreenProps) {
  const [now, setNow] = useState<Date | null>(null);
  const [credential, setCredential] = useState<StoredLockCredential | null>(null);
  const [credentialStatus, setCredentialStatus] = useState<CredentialStatus>("loading");
  const [credentialMode, setCredentialMode] = useState<CredentialMode>("pin");
  const [credentialInput, setCredentialInput] = useState("");
  const [setupName, setSetupName] = useState<string | null>(null);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState("");
  const unlockTimer = useRef<number | null>(null);

  useEffect(() => {
    function loadCredential() {
      try {
        const saved = window.localStorage.getItem(LOCK_CREDENTIAL_STORAGE_KEY);
        if (!saved) {
          setCredentialStatus("none");
          return;
        }

        const parsed: unknown = JSON.parse(saved);
        if (!isStoredLockCredential(parsed)) {
          setCredentialStatus("error");
          setError("Les identifiants locaux sont illisibles. Supprimez-les du stockage du navigateur pour les réinitialiser.");
          return;
        }
        setCredential(parsed);
        setCredentialMode(parsed.mode);
        setCredentialStatus("ready");
      } catch {
        setCredentialStatus("error");
        setError("Impossible de lire les identifiants dans le stockage local du navigateur.");
      }
    }

    loadCredential();
    const clockTimer = window.setInterval(() => setNow(new Date()), 1_000);
    return () => {
      window.clearInterval(clockTimer);
      if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current);
    };
  }, []);

  function appendDigit(digit: string) {
    setCredentialInput((value) =>
      credentialMode === "pin"
        ? `${value}${digit}`.slice(0, 4)
        : `${value}${digit}`,
    );
    setError("");
  }

  function startUnlock() {
    setIsUnlocking(true);
    setCredentialInput("");
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : UNLOCK_ANIMATION_MS;
    unlockTimer.current = window.setTimeout(() => {
      setIsUnlocking(false);
      onUnlock();
    }, delay);
  }

  async function submitCredential(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (credentialStatus === "none") {
      if (credentialMode === "pin" && !/^\d{4}$/.test(credentialInput)) {
        setError("Le code PIN doit contenir exactement 4 chiffres.");
        return;
      }
      if (credentialMode === "password" && credentialInput.length < 6) {
        setError("Le mot de passe doit contenir au moins 6 caractères.");
        return;
      }

      const cleanName = (setupName ?? userName).trim();
      if (!cleanName) {
        setError("Saisissez un nom d’utilisateur.");
        return;
      }

      try {
        const newCredential: StoredLockCredential = {
          version: 1,
          mode: credentialMode,
          digest: await hashLockCredential(credentialInput),
        };
        window.localStorage.setItem(
          LOCK_CREDENTIAL_STORAGE_KEY,
          JSON.stringify(newCredential),
        );
        if (!onUserNameChange(cleanName)) {
          window.localStorage.removeItem(LOCK_CREDENTIAL_STORAGE_KEY);
          setError("Impossible d’enregistrer le nom d’utilisateur sur cet appareil.");
          return;
        }
        setCredential(newCredential);
        setCredentialStatus("ready");
        setIsSettingUp(false);
        setCredentialInput("");
        startUnlock();
      } catch {
        setError("Impossible d’enregistrer le code sur cet appareil.");
      }
      return;
    }

    if (!credential || credentialStatus !== "ready") return;
    if (!credentialInput) {
      setError("Saisissez votre code pour déverrouiller.");
      return;
    }

    try {
      const submittedDigest = await hashLockCredential(credentialInput);
      if (submittedDigest !== credential.digest) {
        setCredentialInput("");
        setError("Code incorrect. Réessayez.");
        return;
      }
      startUnlock();
    } catch {
      setError("La vérification du code a échoué. Vérifiez les paramètres de votre navigateur.");
    }
  }

  function enterWithoutCredential() {
    if (credentialStatus !== "none") return;
    const cleanName = (setupName ?? userName).trim();
    if (cleanName && cleanName !== userName) {
      if (!onUserNameChange(cleanName)) {
        setError("Impossible d’enregistrer le nom d’utilisateur sur cet appareil.");
        return;
      }
    }
    startUnlock();
  }

  if (!locked) return null;

  const formattedTime = now
    ? new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(now)
    : "—:—";
  const formattedDate = now
    ? new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now)
    : "";
  const displayName = userName || "Utilisateur";
  const canUseKeypad = credentialStatus === "none"
    ? credentialMode === "pin"
    : credential?.mode === "pin";

  return (
    <section
      aria-label="Écran de verrouillage"
      aria-modal="true"
      className={`lock-screen${isUnlocking ? " is-unlocking" : ""}`}
      role="dialog"
      style={{ backgroundImage }}
    >
      <div className="lock-screen-orb lock-screen-orb-one" />
      <div className="lock-screen-orb lock-screen-orb-two" />
      <div className="lock-screen-top">
        <MegasoftLogo />
        <span className="lock-screen-local"><ShieldCheck size={14} /> Session locale</span>
      </div>

      <div className="lock-screen-content">
        <div className="lock-screen-clock" aria-label={`Il est ${formattedTime}`}>
          {formattedTime}
        </div>
        <p className="lock-screen-date">{formattedDate}</p>

        <div className="lock-screen-card">
          <div className="lock-screen-avatar" aria-hidden="true">
            {displayName.trim().charAt(0).toLocaleUpperCase("fr-FR") || "U"}
          </div>
          <h1>{isSettingUp ? "Bienvenue dans Megasoft" : displayName}</h1>
          <p className="lock-screen-subtitle">
            {isSettingUp
              ? "Personnalisez votre session et choisissez un code."
              : credentialStatus === "none"
                ? "Votre session est prête."
                : "Déverrouillez votre session pour continuer."}
          </p>

          {credentialStatus === "loading" ? (
            <p className="lock-screen-loading" role="status">Préparation de votre session…</p>
          ) : isSettingUp ? (
            <form className="lock-screen-form" onSubmit={submitCredential}>
              <label className="lock-screen-label" htmlFor="lock-screen-name">
                Nom d’utilisateur
              </label>
              <input
                autoComplete="name"
                className="lock-screen-input"
                id="lock-screen-name"
                maxLength={32}
                onChange={(event) => setSetupName(event.target.value)}
                placeholder="Votre nom"
                value={setupName ?? userName}
              />
              <div aria-label="Type de code" className="lock-screen-mode" role="group">
                <button
                  aria-pressed={credentialMode === "pin"}
                  className={credentialMode === "pin" ? "selected" : ""}
                  onClick={() => { setCredentialMode("pin"); setCredentialInput(""); setError(""); }}
                  type="button"
                >
                  Code PIN
                </button>
                <button
                  aria-pressed={credentialMode === "password"}
                  className={credentialMode === "password" ? "selected" : ""}
                  onClick={() => { setCredentialMode("password"); setCredentialInput(""); setError(""); }}
                  type="button"
                >
                  Mot de passe
                </button>
              </div>
              <label className="lock-screen-label" htmlFor="lock-screen-code">
                {credentialMode === "pin" ? "Choisissez votre PIN à 4 chiffres" : "Choisissez votre mot de passe"}
              </label>
              <input
                autoComplete="new-password"
                className="lock-screen-input"
                id="lock-screen-code"
                inputMode={credentialMode === "pin" ? "numeric" : "text"}
                maxLength={credentialMode === "pin" ? 4 : 128}
                onChange={(event) => {
                  const value = event.target.value;
                  setCredentialInput(credentialMode === "pin" ? value.replace(/\D/g, "").slice(0, 4) : value);
                  setError("");
                }}
                placeholder={credentialMode === "pin" ? "••••" : "6 caractères minimum"}
                type="password"
                value={credentialInput}
              />
              {canUseKeypad && <NumericKeypad onDigit={appendDigit} onDelete={() => setCredentialInput((value) => value.slice(0, -1))} />}
              {error && <p className="lock-screen-error" role="alert">{error}</p>}
              <button className="lock-screen-submit" type="submit">
                Configurer et démarrer <ArrowRight size={17} />
              </button>
              <button className="lock-screen-text-button" onClick={() => setIsSettingUp(false)} type="button">
                Annuler
              </button>
            </form>
          ) : credentialStatus === "ready" ? (
            <form className="lock-screen-form" onSubmit={submitCredential}>
              <label className="sr-only" htmlFor="lock-screen-unlock-code">
                {credential?.mode === "pin" ? "Code PIN" : "Mot de passe"}
              </label>
              <input
                autoComplete="current-password"
                className="lock-screen-input lock-screen-unlock-input"
                id="lock-screen-unlock-code"
                inputMode={credential?.mode === "pin" ? "numeric" : "text"}
                maxLength={credential?.mode === "pin" ? 4 : 128}
                onChange={(event) => {
                  const value = event.target.value;
                  setCredentialInput(credential?.mode === "pin" ? value.replace(/\D/g, "").slice(0, 4) : value);
                  setError("");
                }}
                placeholder={credential?.mode === "pin" ? "Entrez votre code PIN" : "Entrez votre mot de passe"}
                type="password"
                value={credentialInput}
              />
              {canUseKeypad && <NumericKeypad onDigit={appendDigit} onDelete={() => setCredentialInput((value) => value.slice(0, -1))} />}
              {error && <p className="lock-screen-error" role="alert">{error}</p>}
              <button className="lock-screen-submit" type="submit">
                Déverrouiller <ArrowRight size={17} />
              </button>
            </form>
          ) : credentialStatus === "none" ? (
            <div className="lock-screen-actions">
              <button className="lock-screen-submit" onClick={() => { setIsSettingUp(true); setError(""); }} type="button">
                <LockKeyhole size={17} /> Configurer mon code
              </button>
              <button className="lock-screen-text-button" onClick={enterWithoutCredential} type="button">
                Entrer sans mot de passe
              </button>
              {error && <p className="lock-screen-error" role="alert">{error}</p>}
            </div>
          ) : (
            <p className="lock-screen-error" role="alert">
              {error || "Le verrouillage ne peut pas être vérifié."}
            </p>
          )}
        </div>
      </div>
      <p className="lock-screen-footnote">Le code est conservé sur cet appareil.</p>
      {dailyLandscape && onNextLandscape && (
        <aside aria-label="Paysage du jour" className="daily-wallpaper-badge lock-screen-wallpaper-badge">
          <span><MapPin size={14} /> {dailyLandscape.place}, {dailyLandscape.country}</span>
          <button onClick={onNextLandscape} type="button"><RotateCw size={13} /> Changer de paysage</button>
        </aside>
      )}
    </section>
  );
}

function NumericKeypad({
  onDigit,
  onDelete,
}: {
  onDigit: (digit: string) => void;
  onDelete: () => void;
}) {
  return (
    <div aria-label="Clavier numérique" className="lock-screen-keypad">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
        <button key={digit} onClick={() => onDigit(digit)} type="button">{digit}</button>
      ))}
      <span />
      <button onClick={() => onDigit("0")} type="button">0</button>
      <button aria-label="Effacer le dernier chiffre" onClick={onDelete} type="button"><Delete size={17} /></button>
    </div>
  );
}
