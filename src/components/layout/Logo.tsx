// =====================================================================
// Logo — marca "Sched", usada no canto superior esquerdo da app (ver
// AppHeader.tsx e LoginScreen.tsx). O símbolo reutiliza o mesmo desenho
// de public/icons/icon-source.svg para manter a marca consistente com o
// ícone da PWA. Substitui o <svg> abaixo por um <img src="/logo.svg" />
// se vieres a ter um ficheiro de logótipo definitivo do design.
// =====================================================================

interface LogoProps {
  /** Esconde o texto "Sched" e mostra apenas o símbolo (ex: ecrãs muito estreitos). */
  compact?: boolean;
  className?: string;
}

export default function Logo({ compact = false, className = "" }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 512 512"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Sched"
        className="shrink-0"
      >
        <rect width="512" height="512" rx="96" fill="#0d9488" />
        <path
          d="M256 120c-13 0-24 11-24 24v88h-88c-13 0-24 11-24 24s11 24 24 24h88v88c0 13 11 24 24 24s24-11 24-24v-88h88c13 0 24-11 24-24s-11-24-24-24h-88v-88c0-13-11-24-24-24z"
          fill="#f0fdfa"
        />
      </svg>
      {!compact && <span className="text-lg font-bold tracking-tight text-slate-900">Sched</span>}
    </div>
  );
}
