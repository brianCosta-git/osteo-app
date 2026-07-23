// =====================================================================
// BonecoAnatomico.tsx
// -----------------------------------------------------------------------
// Diagrama anatómico simplificado (SVG), frente e costas lado a lado.
// Os nomes das zonas NÃO aparecem no ecrã por padrão — só depois de
// selecionadas (na lista de resumo por baixo). Clicar num alfinete
// prevalente alterna a seleção; clicar em qualquer outro ponto do
// boneco abre um campo de texto livre para descrever a zona.
//
// Lateralidade é sempre do lado do PRÓPRIO UTENTE: na vista de
// frente o boneco fica "espelhado" em relação ao ecrã (convenção
// médica), na vista de costas não — por isso as coordenadas da vista
// de costas são o espelho horizontal das da vista de frente.
// =====================================================================

import { useState } from "react";
import type { VistaAnatomica, ZonaCorporal, ZonaPersonalizada } from "../../types/clinical";

interface ZonaHotspot {
  id: ZonaCorporal;
  label: string;
  cx: number;
  cy: number;
}

// Zonas visíveis/palpáveis nas duas vistas (membros e cervical) — coordenadas
// definidas para a vista de frente; a vista de costas usa o espelho horizontal.
const ZONAS_COMUNS: ZonaHotspot[] = [
  { id: "cervical", label: "Cervical", cx: 100, cy: 50 },
  { id: "ombro_direito", label: "Ombro direito", cx: 64, cy: 80 },
  { id: "ombro_esquerdo", label: "Ombro esquerdo", cx: 136, cy: 80 },
  { id: "cotovelo_direito", label: "Cotovelo direito", cx: 36, cy: 150 },
  { id: "cotovelo_esquerdo", label: "Cotovelo esquerdo", cx: 164, cy: 150 },
  { id: "punho_direito", label: "Punho direito", cx: 24, cy: 207 },
  { id: "punho_esquerdo", label: "Punho esquerdo", cx: 176, cy: 207 },
  { id: "anca_direita", label: "Anca direita", cx: 82, cy: 192 },
  { id: "anca_esquerda", label: "Anca esquerda", cx: 118, cy: 192 },
  { id: "joelho_direito", label: "Joelho direito", cx: 80, cy: 292 },
  { id: "joelho_esquerdo", label: "Joelho esquerdo", cx: 120, cy: 292 },
  { id: "tornozelo_direito", label: "Tornozelo direito", cx: 78, cy: 372 },
  { id: "tornozelo_esquerdo", label: "Tornozelo esquerdo", cx: 122, cy: 372 },
];

// Exclusivas da vista de frente — zonas do tronco anterior.
const ZONAS_EXCLUSIVAS_FRENTE: ZonaHotspot[] = [
  { id: "peito", label: "Peito", cx: 100, cy: 92 },
  { id: "abdominal", label: "Abdominal", cx: 100, cy: 150 },
  { id: "quadricep_direito", label: "Quadricep direito", cx: 82, cy: 240 },
  { id: "quadricep_esquerdo", label: "Quadricep esquerdo", cx: 118, cy: 240 },
];

// Exclusivas da vista de costas — zonas da coluna e bacia posterior.
const ZONAS_EXCLUSIVAS_COSTAS: ZonaHotspot[] = [
  { id: "dorsal", label: "Dorsal", cx: 100, cy: 100 },
  { id: "lombar", label: "Lombar", cx: 100, cy: 158 },
  { id: "coccix", label: "Cóccix", cx: 100, cy: 210 },
];

const ZONAS_FRENTE: ZonaHotspot[] = [...ZONAS_COMUNS, ...ZONAS_EXCLUSIVAS_FRENTE];

// Vista de costas: zonas comuns em espelho horizontal (mesma zona física, ver
// nota acima) + zonas exclusivas da coluna/bacia posterior.
const ZONAS_COSTAS: ZonaHotspot[] = [
  ...ZONAS_COMUNS.map((z) => ({ ...z, cx: 200 - z.cx })),
  ...ZONAS_EXCLUSIVAS_COSTAS,
];

/** Rótulo curto (para os chips de resumo) — junta as três listas para cobrir todas as zonas. */
const LABEL_ZONA: Record<ZonaCorporal, string> = Object.fromEntries(
  [...ZONAS_COMUNS, ...ZONAS_EXCLUSIVAS_FRENTE, ...ZONAS_EXCLUSIVAS_COSTAS].map((z) => [z.id, z.label])
) as Record<ZonaCorporal, string>;

export interface BonecoAnatomicoProps {
  value: ZonaCorporal[];
  onChange: (value: ZonaCorporal[]) => void;
  zonasPersonalizadas: ZonaPersonalizada[];
  onChangeZonasPersonalizadas: (value: ZonaPersonalizada[]) => void;
}

/** Silhueta humanoide simplificada (só o traço de fundo — igual em ambas as vistas). */
function Silhueta({ onClickFundo }: { onClickFundo: (e: React.MouseEvent<SVGElement>) => void }) {
  return (
    <>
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
      <rect x="70" y="58" width="60" height="128" rx="18" fill="#e2e8f0" onClick={onClickFundo} />
      <circle cx="100" cy="28" r="17" fill="#e2e8f0" onClick={onClickFundo} />
      {/* Área de fundo invisível — permite clicar em qualquer ponto do boneco, não só no traço. */}
      <rect x="0" y="0" width="200" height="400" fill="transparent" onClick={onClickFundo} />
    </>
  );
}

interface DiagramaProps {
  vista: VistaAnatomica;
  zonas: ZonaHotspot[];
  value: ZonaCorporal[];
  alternar: (zona: ZonaCorporal) => void;
  marcadores: ZonaPersonalizada[];
  pendente: { vista: VistaAnatomica; x: number; y: number } | null;
  aoClicarFundo: (vista: VistaAnatomica, x: number, y: number) => void;
}

function Diagrama({ vista, zonas, value, alternar, marcadores, pendente, aoClicarFundo }: DiagramaProps) {
  function handleClickFundo(e: React.MouseEvent<SVGElement>) {
    const svg = e.currentTarget.ownerSVGElement ?? (e.currentTarget as unknown as SVGSVGElement);
    const ponto = svg.createSVGPoint();
    ponto.x = e.clientX;
    ponto.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const transformado = ponto.matrixTransform(ctm.inverse());
    aoClicarFundo(vista, transformado.x, transformado.y);
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-medium capitalize text-slate-400">{vista}</span>
      <svg
        viewBox="0 0 200 400"
        className="w-full select-none"
        role="img"
        aria-label={`Diagrama anatómico de ${vista} para seleção de zonas corporais`}
      >
        <Silhueta onClickFundo={handleClickFundo} />

        {/* Alfinetes de zonas personalizadas já adicionadas nesta vista */}
        {marcadores
          .filter((m) => m.vista === vista)
          .map((m) => (
            <circle
              key={m.id}
              cx={m.x * 200}
              cy={m.y * 400}
              r={6}
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth={1.5}
              pointerEvents="none"
            />
          ))}

        {/* Alfinete temporário enquanto se escreve a descrição da nova zona */}
        {pendente && pendente.vista === vista && (
          <circle
            cx={pendente.x}
            cy={pendente.y}
            r={7}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="3 2"
            pointerEvents="none"
          />
        )}

        {/* Hotspots das zonas prevalentes — sem texto visível, só ao clicar/focar */}
        {zonas.map((zona) => {
          const ativa = value.includes(zona.id);
          return (
            <g
              key={zona.id}
              onClick={(e) => {
                e.stopPropagation();
                alternar(zona.id);
              }}
              className="cursor-pointer"
              role="button"
              aria-pressed={ativa}
              aria-label={zona.label}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  alternar(zona.id);
                }
              }}
            >
              <title>{zona.label}</title>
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
    </div>
  );
}

export default function BonecoAnatomico({
  value,
  onChange,
  zonasPersonalizadas,
  onChangeZonasPersonalizadas,
}: BonecoAnatomicoProps) {
  const [pendente, setPendente] = useState<{ vista: VistaAnatomica; x: number; y: number } | null>(null);
  const [textoPendente, setTextoPendente] = useState("");

  function alternar(zona: ZonaCorporal) {
    onChange(value.includes(zona) ? value.filter((z) => z !== zona) : [...value, zona]);
  }

  function iniciarZonaPersonalizada(vista: VistaAnatomica, x: number, y: number) {
    setPendente({ vista, x, y });
    setTextoPendente("");
  }

  function confirmarZonaPersonalizada() {
    if (!pendente || !textoPendente.trim()) {
      setPendente(null);
      return;
    }
    onChangeZonasPersonalizadas([
      ...zonasPersonalizadas,
      {
        id: crypto.randomUUID(),
        descricao: textoPendente.trim(),
        vista: pendente.vista,
        x: pendente.x / 200,
        y: pendente.y / 400,
      },
    ]);
    setPendente(null);
    setTextoPendente("");
  }

  function removerZonaPersonalizada(id: string) {
    onChangeZonasPersonalizadas(zonasPersonalizadas.filter((z) => z.id !== id));
  }

  const zonasSelecionadas = value.map((z) => ({ chave: z, label: LABEL_ZONA[z] }));

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Toque numa zona prevalente para a marcar, ou em qualquer outro ponto do boneco para escrever uma zona
        específica.
      </p>

      <div className="mx-auto grid max-w-[220px] grid-cols-2 gap-2">
        <Diagrama
          vista="frente"
          zonas={ZONAS_FRENTE}
          value={value}
          alternar={alternar}
          marcadores={zonasPersonalizadas}
          pendente={pendente}
          aoClicarFundo={iniciarZonaPersonalizada}
        />
        <Diagrama
          vista="costas"
          zonas={ZONAS_COSTAS}
          value={value}
          alternar={alternar}
          marcadores={zonasPersonalizadas}
          pendente={pendente}
          aoClicarFundo={iniciarZonaPersonalizada}
        />
      </div>

      {/* Campo de texto para a zona personalizada pendente */}
      {pendente && (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 p-2">
          <input
            type="text"
            autoFocus
            value={textoPendente}
            onChange={(e) => setTextoPendente(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                confirmarZonaPersonalizada();
              }
              if (e.key === "Escape") setPendente(null);
            }}
            placeholder="Descreva a zona (ex: face lateral da coxa)"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="button"
            onClick={confirmarZonaPersonalizada}
            className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
          >
            Adicionar
          </button>
          <button
            type="button"
            onClick={() => setPendente(null)}
            className="shrink-0 rounded-lg px-2 py-1.5 text-xs text-slate-400 hover:text-slate-600"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Resumo — os nomes só aparecem aqui, depois de selecionados */}
      {(zonasSelecionadas.length > 0 || zonasPersonalizadas.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {zonasSelecionadas.map((z) => (
            <button
              key={z.chave}
              type="button"
              onClick={() => alternar(z.chave)}
              className="flex items-center gap-1 rounded-full border border-teal-600 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
            >
              {z.label} <span aria-hidden>×</span>
            </button>
          ))}
          {zonasPersonalizadas.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => removerZonaPersonalizada(z.id)}
              className="flex items-center gap-1 rounded-full border border-amber-500 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
            >
              {z.descricao} <span aria-hidden>×</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
