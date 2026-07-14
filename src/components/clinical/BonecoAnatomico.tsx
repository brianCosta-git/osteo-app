// =====================================================================
// BonecoAnatomico.tsx
// -----------------------------------------------------------------------
// Diagrama anatómico simplificado (vista de frente, SVG) com zonas
// clicáveis. As zonas selecionadas ficam destacadas visualmente.
// As lateralidades ("direito"/"esquerdo") referem-se sempre ao lado do
// PRÓPRIO PACIENTE — por isso aparecem trocadas em relação ao ecrã
// (o ombro direito do paciente fica do lado esquerdo do desenho).
// =====================================================================

import type { ZonaCorporal } from "../../types/clinical";

interface ZonaHotspot {
  id: ZonaCorporal;
  label: string;
  cx: number;
  cy: number;
}

const ZONAS: ZonaHotspot[] = [
  { id: "cervical", label: "Cervical", cx: 100, cy: 50 },
  { id: "ombro_direito", label: "Ombro direito", cx: 64, cy: 80 },
  { id: "ombro_esquerdo", label: "Ombro esquerdo", cx: 136, cy: 80 },
  { id: "dorsal", label: "Dorsal", cx: 100, cy: 100 },
  { id: "cotovelo_direito", label: "Cotovelo direito", cx: 36, cy: 150 },
  { id: "cotovelo_esquerdo", label: "Cotovelo esquerdo", cx: 164, cy: 150 },
  { id: "lombar", label: "Lombar", cx: 100, cy: 158 },
  { id: "punho_direito", label: "Punho direito", cx: 24, cy: 207 },
  { id: "punho_esquerdo", label: "Punho esquerdo", cx: 176, cy: 207 },
  { id: "anca_direita", label: "Anca direita", cx: 82, cy: 192 },
  { id: "anca_esquerda", label: "Anca esquerda", cx: 118, cy: 192 },
  { id: "joelho_direito", label: "Joelho direito", cx: 80, cy: 292 },
  { id: "joelho_esquerdo", label: "Joelho esquerdo", cx: 120, cy: 292 },
  { id: "tornozelo_direito", label: "Tornozelo direito", cx: 78, cy: 372 },
  { id: "tornozelo_esquerdo", label: "Tornozelo esquerdo", cx: 122, cy: 372 },
];

export interface BonecoAnatomicoProps {
  value: ZonaCorporal[];
  onChange: (value: ZonaCorporal[]) => void;
}

export default function BonecoAnatomico({ value, onChange }: BonecoAnatomicoProps) {
  function alternar(zona: ZonaCorporal) {
    onChange(value.includes(zona) ? value.filter((z) => z !== zona) : [...value, zona]);
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
      {/* Diagrama SVG */}
      <svg
        viewBox="0 0 200 400"
        className="w-48 shrink-0 select-none sm:w-56"
        role="img"
        aria-label="Diagrama anatómico de frente para seleção de zonas corporais"
      >
        {/* Silhueta simplificada */}
        <g fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
          <line x1="72" y1="80" x2="36" y2="150" />
          <line x1="36" y1="150" x2="24" y2="207" />
          <line x1="128" y1="80" x2="164" y2="150" />
          <line x1="164" y1="150" x2="176" y2="207" />
          <line x1="84" y1="182" x2="80" y2="292" />
          <line x1="80" y1="292" x2="78" y2="372" />
          <line x1="116" y1="182" x2="120" y2="292" />
          <line x1="120" y1="292" x2="122" y2="372" />
        </g>
        <rect x="70" y="58" width="60" height="128" rx="18" fill="#e2e8f0" />
        <circle cx="100" cy="28" r="17" fill="#e2e8f0" />

        {/* Hotspots clicáveis */}
        {ZONAS.map((zona) => {
          const ativa = value.includes(zona.id);
          return (
            <g
              key={zona.id}
              onClick={() => alternar(zona.id)}
              className="cursor-pointer"
              role="button"
              aria-pressed={ativa}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  alternar(zona.id);
                }
              }}
            >
              <title>{zona.label}</title>
              {/* Área de toque alargada (invisível) */}
              <circle cx={zona.cx} cy={zona.cy} r={14} fill="transparent" />
              <circle
                cx={zona.cx}
                cy={zona.cy}
                r={ativa ? 10 : 8}
                fill={ativa ? "#0d9488" : "#ffffff"}
                stroke={ativa ? "#0f766e" : "#94a3b8"}
                strokeWidth={ativa ? 2 : 1.5}
                className="transition-all"
              />
            </g>
          );
        })}
      </svg>

      {/* Lista de apoio — mesma seleção, mais fácil de tocar em ecrãs pequenos */}
      <div className="grid w-full grid-cols-2 gap-1.5 sm:grid-cols-1">
        {ZONAS.map((zona) => {
          const ativa = value.includes(zona.id);
          return (
            <button
              key={zona.id}
              type="button"
              onClick={() => alternar(zona.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                ativa
                  ? "border-teal-600 bg-teal-50 text-teal-700"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
              }`}
            >
              {zona.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
