// =====================================================================
// AppHeader — barra de topo partilhada por toda a app autenticada.
// Logótipo fixo no canto superior esquerdo (ver Logo.tsx); a navegação
// dos módulos e as ações do utilizador (Definições / Sair) ficam à
// direita, tal como no ecrã de referência partilhado pelo utilizador.
// =====================================================================

import type { ReactNode } from "react";
import Logo from "./Logo";

interface AppHeaderProps {
  /** Navegação entre módulos (ex: os botões "Módulo Clínico" / "Exames" / "Agenda"). */
  nav?: ReactNode;
  userEmail?: string | null;
  onOpenSettings: () => void;
  onSignOut: () => void;
}

export default function AppHeader({ nav, userEmail, onOpenSettings, onSignOut }: AppHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Logo />

        {nav && <nav className="flex flex-1 justify-center">{nav}</nav>}

        <div className="flex items-center gap-2">
          {userEmail && (
            <span className="hidden text-sm text-slate-500 sm:inline" title={userEmail}>
              {userEmail}
            </span>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Definições"
            title="Definições"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
