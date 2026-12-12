"use client";

import {
  Code2,
  Download,
  FileText,
  Folder,
  Grid2X2,
  HardDrive,
  Pencil,
  Sheet,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { OsFile } from "@/components/osStorage";

type FilesAppProps = {
  files: OsFile[];
  error?: string;
  onDelete: (file: OsFile) => void;
  onDownload: (file: OsFile) => void;
  onOpen: (file: OsFile) => void;
};

const folders = [
  { id: "desktop", label: "Bureau", icon: HardDrive },
  { id: "documents", label: "Documents", icon: Folder },
  { id: "studio", label: "Projets Studio", icon: Code2 },
] as const;

type FolderId = (typeof folders)[number]["id"];

function folderForFile(file: OsFile): FolderId {
  if (file.kind === "document") return "documents";
  if (file.kind === "studio") return "studio";
  return "desktop";
}

function fileIcon(file: OsFile) {
  if (file.kind === "document") return FileText;
  if (file.kind === "studio") return Code2;
  return Sheet;
}

function fileExtension(file: OsFile) {
  if (file.kind === "document") return ".txt";
  if (file.kind === "studio") return ".html";
  return ".csv";
}

function formatUpdatedAt(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function FilesApp({
  files,
  error = "",
  onDelete,
  onDownload,
  onOpen,
}: FilesAppProps) {
  const [activeFolder, setActiveFolder] = useState<FolderId>("desktop");
  const visibleFiles = files
    .filter((file) => folderForFile(file) === activeFolder)
    .sort((left, right) => right.updatedAt - left.updatedAt);

  return (
    <div className="app-workspace files-app">
      <header className="files-app-heading">
        <div>
          <p className="eyebrow">ESPACE DE TRAVAIL</p>
          <h1>Explorateur de fichiers</h1>
          <p className="files-app-description">Retrouvez et gérez vos créations Megasoft.</p>
        </div>
        <span className="files-device-badge"><HardDrive size={15} /> Cet appareil</span>
      </header>

      <div className="files-window">
        <aside aria-label="Dossiers" className="files-sidebar">
          <p className="files-sidebar-label">EMPLACEMENTS</p>
          {folders.map(({ id, label, icon: Icon }) => {
            const count = files.filter((file) => folderForFile(file) === id).length;
            return (
              <button
                aria-current={activeFolder === id ? "page" : undefined}
                className={`files-folder${activeFolder === id ? " active" : ""}`}
                key={id}
                onClick={() => setActiveFolder(id)}
                type="button"
              >
                <Icon size={17} />
                <span>{label}</span>
                <small>{count}</small>
              </button>
            );
          })}
          <div className="files-sidebar-note"><Grid2X2 size={14} /> Stockage local</div>
        </aside>

        <section aria-label={`Contenu : ${folders.find((folder) => folder.id === activeFolder)?.label}`} className="files-content">
          <div className="files-toolbar">
            <div className="files-breadcrumb">
              <Folder size={16} />
              <span>Megasoft</span>
              <span className="files-breadcrumb-separator">/</span>
              <strong>{folders.find((folder) => folder.id === activeFolder)?.label}</strong>
            </div>
            <span>{visibleFiles.length} élément{visibleFiles.length === 1 ? "" : "s"}</span>
          </div>

          {error ? (
            <p className="files-error" role="alert">{error}</p>
          ) : visibleFiles.length ? (
            <div className="files-list">
              <div className="files-list-heading">
                <span>Nom</span><span>Type</span><span>Modifié</span><span aria-hidden="true" />
              </div>
              {visibleFiles.map((file) => {
                const Icon = fileIcon(file);
                return (
                  <article className="files-row" key={file.id}>
                    <button className="files-open" onClick={() => onOpen(file)} type="button">
                      <span className={`files-type-icon ${file.kind}`}><Icon size={18} /></span>
                      <span className="files-name">
                        <strong>{file.name || "Sans titre"}{fileExtension(file)}</strong>
                        <small>{file.kind === "document" ? "Megasoft Docs" : file.kind === "studio" ? "Megasoft Studio" : "Megasoft Sheets"}</small>
                      </span>
                    </button>
                    <span className="files-kind-label">{file.kind === "document" ? "Document" : file.kind === "studio" ? "Projet" : "Tableur"}</span>
                    <time dateTime={new Date(file.updatedAt).toISOString()}>{formatUpdatedAt(file.updatedAt)}</time>
                    <div className="files-actions">
                      <button aria-label={`Ouvrir ${file.name}`} onClick={() => onOpen(file)} title="Ouvrir" type="button"><Pencil size={15} /></button>
                      <button aria-label={`Télécharger ${file.name}`} onClick={() => onDownload(file)} title="Télécharger" type="button"><Download size={15} /></button>
                      <button aria-label={`Supprimer ${file.name}`} onClick={() => onDelete(file)} title="Supprimer" type="button"><Trash2 size={15} /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="files-empty">
              <span><Folder size={24} /></span>
              <strong>Ce dossier est vide</strong>
              <p>Les fichiers enregistrés dans Megasoft OS apparaîtront ici.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
