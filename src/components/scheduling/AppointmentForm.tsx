// =====================================================================
// AppointmentForm.tsx
// -----------------------------------------------------------------------
// Componente de marcação de consulta com duração totalmente flexível.
// A escolha do "Tipo de Consulta" define uma duração padrão, mas o
// terapeuta pode sempre ajustar livremente (slider + input numérico),
// tanto ao marcar como para prolongar uma consulta em curso.
//
// Suporta também a criação rápida de um novo utente sem sair do ecrã
// (alterna entre "Utente existente" e "+ Novo Utente").
// =====================================================================

import { useState } from "react";
import { TIPOS_CONSULTA, type TipoConsulta, type TipoConsultaConfig } from "../../types/scheduling";

// Duração mínima/máxima permitida no ajuste manual (minutos)
const DURACAO_MIN = 15;
const DURACAO_MAX = 180;
const DURACAO_STEP = 5;

export interface PacienteOption {
  id: string;
  nome: string;
  telefone?: string;
  email?: string;
}

/** Dados de um utente criado na hora, diretamente no fluxo de agendamento. */
export interface NovoUtenteInline {
  nomeCompleto: string;
  idade?: number;
  telefone?: string;
  email?: string;
  profissao?: string;
}

export interface NovaConsultaPayload {
  /** Presente quando se está a editar uma consulta já existente (em vez de criar uma nova). */
  id?: string;
  /** Preenchido quando se escolhe um utente já existente. */
  pacienteId?: string;
  /** Preenchido quando se cria um novo utente sem sair do ecrã. */
  novoUtente?: NovoUtenteInline;
  tipo: TipoConsulta;
  data: string; // yyyy-mm-dd
  hora: string; // HH:mm
  duracaoMinutos: number;
  notas: string;
}

/** Valores de uma consulta já agendada, para pré-preencher o formulário em modo de edição. */
export interface ConsultaParaEditar {
  id: string;
  pacienteId: string;
  tipo: TipoConsulta;
  data: string;
  hora: string;
  duracaoMinutos: number;
  notas?: string;
}

export interface AppointmentFormProps {
  /** Lista de pacientes do terapeuta (para o select). Tem um valor de demonstração por omissão. */
  pacientes?: PacienteOption[];
  /** Data pré-preenchida (yyyy-mm-dd) — útil ao abrir a partir de um dia do calendário. */
  initialDate?: string;
  /** Hora pré-preenchida (HH:mm). */
  initialHora?: string;
  /** Catálogo de tipos disponíveis (base + personalizados, ver useConfiguracaoTipos). Sem isto, usa TIPOS_CONSULTA. */
  tiposDisponiveis?: TipoConsultaConfig[];
  /** Quando definido, o formulário abre em modo de edição, pré-preenchido com estes valores. */
  consultaParaEditar?: ConsultaParaEditar;
  /** Callback chamado com os dados da consulta ao submeter o formulário. */
  onSubmit?: (payload: NovaConsultaPayload) => void;
  /** Callback chamado ao cancelar (usado quando o formulário está num modal). */
  onCancelar?: () => void;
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
  initialDate,
  initialHora,
  tiposDisponiveis,
  consultaParaEditar,
  onSubmit,
  onCancelar,
}: AppointmentFormProps) {
  const aEditar = Boolean(consultaParaEditar);
  const catalogoTipos = tiposDisponiveis ?? TIPOS_CONSULTA;

  /** Duração padrão configurada para um tipo, com fallback ao catálogo estático. */
  function duracaoPadraoDe(tipoConsulta: TipoConsulta): number {
    return catalogoTipos.find((t) => t.tipo === tipoConsulta)?.duracaoPadraoMinutos ?? 45;
  }

  const tipoPorDefeito =
    consultaParaEditar?.tipo ??
    catalogoTipos.find((t) => t.tipo === "osteopatia")?.tipo ??
    catalogoTipos[0]?.tipo ??
    "osteopatia";

  const [modoUtente, setModoUtente] = useState<"existente" | "novo">("existente");
  const [tipo, setTipo] = useState<TipoConsulta>(tipoPorDefeito);
  const [duracaoMinutos, setDuracaoMinutos] = useState<number>(
    () => consultaParaEditar?.duracaoMinutos ?? duracaoPadraoDe(tipoPorDefeito)
  );
  const [pacienteId, setPacienteId] = useState<string>(consultaParaEditar?.pacienteId ?? pacientes[0]?.id ?? "");
  const [data, setData] = useState<string>(
    consultaParaEditar?.data ?? initialDate ?? (() => new Date().toISOString().slice(0, 10))()
  );
  const [hora, setHora] = useState<string>(consultaParaEditar?.hora ?? initialHora ?? "09:00");
  const [notas, setNotas] = useState<string>(consultaParaEditar?.notas ?? "");

  // Campos do novo utente (criação inline)
  const [novoNome, setNovoNome] = useState("");
  const [novaIdade, setNovaIdade] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novaProfissao, setNovaProfissao] = useState("");

  const podeSubmeter = modoUtente === "existente" ? Boolean(pacienteId) : novoNome.trim().length > 0;

  /** Ao trocar o tipo de consulta, repõe a duração padrão (configurável) desse tipo. */
  function handleTipoChange(novoTipo: TipoConsulta) {
    setTipo(novoTipo);
    setDuracaoMinutos(duracaoPadraoDe(novoTipo));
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
    if (!podeSubmeter) return;

    const payload: NovaConsultaPayload = {
      ...(consultaParaEditar ? { id: consultaParaEditar.id } : {}),
      tipo,
      data,
      hora,
      duracaoMinutos,
      notas,
      ...(modoUtente === "existente"
        ? { pacienteId }
        : {
            novoUtente: {
              nomeCompleto: novoNome.trim(),
              idade: novaIdade ? Number(novaIdade) : undefined,
              telefone: novoTelefone.trim() || undefined,
              email: novoEmail.trim() || undefined,
              profissao: novaProfissao.trim() || undefined,
            },
          }),
    };

    // --- Exemplo de integração com Supabase (descomentar e ajustar) ---
    // let idParaConsulta = payload.pacienteId;
    // if (payload.novoUtente) {
    //   const novo = await criarPaciente(user.id, payload.novoUtente);
    //   idParaConsulta = novo.id;
    // }
    // await criarConsulta(user.id, {
    //   pacienteId: idParaConsulta!,
    //   tipo: payload.tipo,
    //   dataHoraInicio: `${payload.data}T${payload.hora}:00`,
    //   duracaoMinutos: payload.duracaoMinutos,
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
        <h2 className="text-lg font-semibold text-slate-900">{aEditar ? "Editar Consulta" : "Agendar Consulta"}</h2>
        <p className="text-sm text-slate-500">Escolha o tipo e ajuste a duração livremente.</p>
      </div>

      {/* Utente — existente ou criado na hora */}
      <div>
        <div className="mb-2 flex gap-1 rounded-lg bg-slate-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => setModoUtente("existente")}
            className={`flex-1 rounded-md py-1.5 font-medium transition ${
              modoUtente === "existente" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"
            }`}
          >
            Utente existente
          </button>
          <button
            type="button"
            onClick={() => setModoUtente("novo")}
            className={`flex-1 rounded-md py-1.5 font-medium transition ${
              modoUtente === "novo" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"
            }`}
          >
            + Novo Utente
          </button>
        </div>

        {modoUtente === "existente" ? (
          <select
            id="paciente"
            value={pacienteId}
            onChange={(e) => setPacienteId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            {pacientes.length === 0 && <option value="">Sem utentes registados</option>}
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
                {p.telefone ? ` — ${p.telefone}` : ""}
              </option>
            ))}
          </select>
        ) : (
          <div className="space-y-2 rounded-lg border border-dashed border-teal-300 bg-teal-50/40 p-3">
            <input
              type="text"
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              placeholder="Nome completo *"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                max={130}
                value={novaIdade}
                onChange={(e) => setNovaIdade(e.target.value)}
                placeholder="Idade"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <input
                type="tel"
                value={novoTelefone}
                onChange={(e) => setNovoTelefone(e.target.value)}
                placeholder="Contacto telefónico"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <input
              type="email"
              value={novoEmail}
              onChange={(e) => setNovoEmail(e.target.value)}
              placeholder="Email (opcional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <input
              type="text"
              value={novaProfissao}
              onChange={(e) => setNovaProfissao(e.target.value)}
              placeholder="Profissão/atividade"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        )}
      </div>

      {/* Tipo de consulta — grelha de opções tocáveis (mobile-first) */}
      <div>
        <span className="mb-1 block text-sm font-medium text-slate-700">Tipo de Consulta</span>
        <div className="grid grid-cols-2 gap-2">
          {catalogoTipos.map((opcao) => {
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
                <span className="block text-xs text-slate-400">{duracaoPadraoDe(opcao.tipo)} min (padrão)</span>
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

      <div className="flex gap-2">
        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={!podeSubmeter}
          className="flex-1 rounded-lg bg-teal-600 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {aEditar ? "Guardar Alterações" : "Confirmar Agendamento"}
        </button>
      </div>
    </form>
  );
}
