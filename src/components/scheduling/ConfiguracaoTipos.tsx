// =====================================================================
// ConfiguracaoTipos.tsx
// -----------------------------------------------------------------------
// Área onde o terapeuta define/altera a duração padrão de cada tipo de
// consulta e pode criar novos tipos personalizados (ex: "Acupuntura").
// Componente controlado — o estado vem de useConfiguracaoTipos() numa
// única instância no componente-pai (CalendarioAgendamento), para não
// haver duas cópias do catálogo dessincronizadas entre si.
// =====================================================================

import { useState } from "react";
import type { TipoConsulta, TipoConsultaConfig } from "../../types/scheduling";

export interface ConfiguracaoTiposProps {
  tipos: TipoConsultaConfig[];
  /** Ids dos tipos base, que não podem ser removidos (só a duração é editável). */
  tiposBase: TipoConsulta[];
  onAtualizarDuracao: (tipo: TipoConsulta, minutos: number) => void;
  onCriarTipo: (nome: string, duracaoMinutos: number) => void;
  onRemoverTipo: (tipo: TipoConsulta) => void;
  onReporPadroes: () => void;
  onFechar?: () => void;
}

export default function ConfiguracaoTipos({
  tipos,
  tiposBase,
  onAtualizarDuracao,
  onCriarTipo,
  onRemoverTipo,
  onReporPadroes,
  onFechar,
}: ConfiguracaoTiposProps) {
  const [novoNome, setNovoNome] = useState("");
  const [novaDuracao, setNovaDuracao] = useState("30");

  function handleCriarTipo() {
    if (!novoNome.trim()) return;
    onCriarTipo(novoNome.trim(), Math.max(5, Number(novaDuracao) || 30));
    setNovoNome("");
    setNovaDuracao("30");
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Tipos de consulta</h2>
        <p className="text-sm text-slate-500">Ajusta a duração padrão ou cria novos tipos. Guarda automaticamente.</p>
      </div>

      <div className="space-y-2">
        {tipos.map((t) => {
          const eBase = tiposBase.includes(t.tipo);
          return (
            <div
              key={t.tipo}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
            >
              <span className="min-w-0 truncate text-sm font-medium text-slate-700">{t.nomeApresentacao}</span>
              <div className="flex shrink-0 items-center gap-1.5">
                <input
                  type="number"
                  min={5}
                  max={240}
                  step={5}
                  value={t.duracaoPadraoMinutos}
                  onChange={(e) => onAtualizarDuracao(t.tipo, Math.max(5, Number(e.target.value) || 5))}
                  className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-right text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <span className="text-xs text-slate-400">min</span>
                {!eBase && (
                  <button
                    type="button"
                    onClick={() => onRemoverTipo(t.tipo)}
                    aria-label={`Remover ${t.nomeApresentacao}`}
                    className="px-1 text-lg leading-none text-slate-300 hover:text-red-500"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 p-3">
        <p className="text-xs font-medium text-teal-700">+ Criar novo tipo de consulta</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            placeholder="Ex: Acupuntura"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
          <input
            type="number"
            min={5}
            max={240}
            step={5}
            value={novaDuracao}
            onChange={(e) => setNovaDuracao(e.target.value)}
            className="w-20 shrink-0 rounded-lg border border-slate-300 px-2 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
        <button
          type="button"
          onClick={handleCriarTipo}
          disabled={!novoNome.trim()}
          className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Adicionar tipo
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onReporPadroes}
          className="flex-1 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Repor padrões
        </button>
        {onFechar && (
          <button
            type="button"
            onClick={onFechar}
            className="flex-1 rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Concluído
          </button>
        )}
      </div>
    </div>
  );
}
