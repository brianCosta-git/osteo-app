// =====================================================================
// AppointmentForm.tsx
// -----------------------------------------------------------------------
// Componente de marcação de consulta com duração totalmente flexível.
// A escolha do "Tipo de Consulta" define uma duração padrão, mas o
// terapeuta pode sempre ajustar livremente (slider + input numérico),
// tanto ao marcar como para prolongar uma consulta em curso.
// =====================================================================

import { useState } from "react";
import { TIPOS_CONSULTA, type TipoConsulta } from "../../types/scheduling";

// Duração mínima/máxima permitida no ajuste manual (minutos)
const DURACAO_MIN = 15;
const DURACAO_MAX = 180;
const DURACAO_STEP = 5;

export interface PacienteOption {
  id: string;
  nome: string;
}

export interface NovaConsultaPayload {
  pacienteId: string;
  tipo: TipoConsulta;
  data: string; // yyyy-mm-dd
  hora: string; // HH:mm
  duracaoMinutos: number;
  notas: string;
}

export interface AppointmentFormProps {
  /** Lista de pacientes do terapeuta (para o select). Tem um valor de demonstração por omissão. */
  pacientes?: PacienteOption[];
  /** Callback chamado com os dados da consulta ao submeter o formulário. */
  onSubmit?: (payload: NovaConsultaPayload) => void;
}

// Dados de demonstração — substituir por `usePacientes()` ligado ao Supabase
const PACIENTES_DEMO: PacienteOption[] = [
  { id: "demo-1", nome: "Ana Silva" },
  { id: "demo-2", nome: "João Pereira" },
  { id: "demo-3", nome: "Marta Costa" },
];

function horaFim(data: string, hora: string, duracaoMinutos: number): string {
  if (!data || !hora) return "--:--";
  const inicio = new Date(`${data}T${hora}`);
  if (Number.isNaN(inicio.getTime())) return "--:--";
  const fim = new Date(inicio.getTime() + duracaoMinutos * 60_000);
  return fim.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

export default function AppointmentForm({
  pacientes = PACIENTES_DEMO,
  onSubmit,
}: AppointmentFormProps) {
  const [tipo, setTipo] = useState<TipoConsulta>("osteopatia");
  const [duracaoMinutos, setDuracaoMinutos] = useState<number>(
    TIPOS_CONSULTA.find((t) => t.tipo === "osteopatia")?.duracaoPadraoMinutos ?? 45
  );
  const [pacienteId, setPacienteId] = useState<string>(pacientes[0]?.id ?? "");
  const [data, setData] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [hora, setHora] = useState<string>("09:00");
  const [notas, setNotas] = useState<string>("");

  /** Ao trocar o tipo de consulta, repõe a duração padrão desse tipo. */
  function handleTipoChange(novoTipo: TipoConsulta) {
    setTipo(novoTipo);
    const padrao = TIPOS_CONSULTA.find((t) => t.tipo === novoTipo)?.duracaoPadraoMinutos;
    if (padrao) setDuracaoMinutos(padrao);
  }

  /** Ajuste manual da duração — usado tanto pelo slider como pelo input numérico. */
  function handleDuracaoChange(valor: number) {
    const clamped = Math.min(DURACAO_MAX, Math.max(DURACAO_MIN, valor));
    setDuracaoMinutos(clamped);
  }

  /** Atalho para prolongar uma consulta em curso (+15 min) sem sair do slider. */
  function prolongar(minutosExtra: number) {
    handleDuracaoChange(duracaoMinutos + minutosExtra);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: NovaConsultaPayload = { pacienteId, tipo, data, hora, duracaoMinutos, notas };

    // --- Exemplo de integração com Supabase (descomentar e ajustar) ---
    // await supabase.from("consultas").insert({
    //   terapeuta_id: user.id,
    //   paciente_id: payload.pacienteId,
    //   tipo: payload.tipo,
    //   data_hora_inicio: `${payload.data}T${payload.hora}:00`,
    //   duracao_minutos: payload.duracaoMinutos,
    //   notas: payload.notas,
    // });

    onSubmit?.(payload);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md space-y-6 rounded-2xl bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Marcar Consulta</h2>
        <p className="text-sm text-slate-500">Escolha o tipo e ajuste a duração livremente.</p>
      </div>

      {/* Paciente */}
      <div>
        <label htmlFor="paciente" className="mb-1 block text-sm font-medium text-slate-700">
          Paciente
        </label>
        <select
          id="paciente"
          value={pacienteId}
          onChange={(e) => setPacienteId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          {pacientes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
      </div>

      {/* Tipo de consulta — grelha de opções tocáveis (mobile-first) */}
      <div>
        <span className="mb-1 block text-sm font-medium text-slate-700">Tipo de Consulta</span>
        <div className="grid grid-cols-2 gap-2">
          {TIPOS_CONSULTA.map((opcao) => {
            const ativo = opcao.tipo === tipo;
            return (
              <button
                key={opcao.tipo}
                type="button"
                onClick={() => handleTipoChange(opcao.tipo)}
                className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
                  ativo
                    ? "border-teal-600 bg-teal-50 text-teal-800 ring-1 ring-teal-600"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <span className="block font-medium">{opcao.nomeApresentacao}</span>
                <span className="block text-xs text-slate-400">
                  {opcao.duracaoPadraoMinutos} min (padrão)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Data e hora de início */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="data" className="mb-1 block text-sm font-medium text-slate-700">
            Data
          </label>
          <input
            id="data"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
        <div>
          <label htmlFor="hora" className="mb-1 block text-sm font-medium text-slate-700">
            Hora de início
          </label>
          <input
            id="hora"
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Duração — totalmente ajustável, independente do tipo escolhido */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="duracao" className="text-sm font-medium text-slate-700">
            Duração
          </label>
          <span className="text-sm font-semibold text-teal-700">{duracaoMinutos} min</span>
        </div>

        <input
          id="duracao"
          type="range"
          min={DURACAO_MIN}
          max={DURACAO_MAX}
          step={DURACAO_STEP}
          value={duracaoMinutos}
          onChange={(e) => handleDuracaoChange(Number(e.target.value))}
          className="w-full accent-teal-600"
        />

        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            min={DURACAO_MIN}
            max={DURACAO_MAX}
            step={DURACAO_STEP}
            value={duracaoMinutos}
            onChange={(e) => handleDuracaoChange(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
          <span className="text-xs text-slate-400">minutos</span>

          {/* Atalho para prolongar consulta em curso */}
          <button
            type="button"
            onClick={() => prolongar(15)}
            className="ml-auto rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
          >
            +15 min
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Termina às <span className="font-medium text-slate-700">{horaFim(data, hora, duracaoMinutos)}</span>
        </p>
      </div>

      {/* Notas */}
      <div>
        <label htmlFor="notas" className="mb-1 block text-sm font-medium text-slate-700">
          Notas (opcional)
        </label>
        <textarea
          id="notas"
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={2}
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          placeholder="Ex: sessão de reavaliação, trazer exames..."
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-teal-600 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        Confirmar Marcação
      </button>
    </form>
  );
}
