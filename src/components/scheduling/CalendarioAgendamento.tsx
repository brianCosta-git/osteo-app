// =====================================================================
// CalendarioAgendamento.tsx
// -----------------------------------------------------------------------
// Calendário mensal interativo: navega por qualquer dia do ano, mostra
// o histórico de consultas do dia selecionado (ordenadas por hora) e
// abre o formulário de marcação (com criação de utente integrada) a
// partir de um botão "Novo Agendamento" ou de um dia vazio.
// =====================================================================

import { useMemo, useState } from "react";
import { TIPOS_CONSULTA, type TipoConsulta } from "../../types/scheduling";
import AppointmentForm, { type NovaConsultaPayload, type PacienteOption } from "./AppointmentForm";

export interface ConsultaAgendada {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  tipo: TipoConsulta;
  data: string; // yyyy-mm-dd
  hora: string; // HH:mm
  duracaoMinutos: number;
  notas?: string;
}

export interface CalendarioAgendamentoProps {
  /** Lista de pacientes conhecidos (para o select do formulário). */
  pacientes?: PacienteOption[];
  /** Consultas já agendadas, usadas para semear a demo (substituir por useConsultas() ligado ao Supabase). */
  consultasIniciais?: ConsultaAgendada[];
}

const DIAS_SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function paraISO(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function adicionarDias(data: Date, n: number): Date {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + n);
  return nova;
}

/** Grelha de 42 dias (6 semanas), semana a começar à segunda-feira. */
function gerarGrelhaMes(ano: number, mesIndex: number): Date[] {
  const primeiroDia = new Date(ano, mesIndex, 1);
  const offsetSegunda = (primeiroDia.getDay() + 6) % 7; // 0 = segunda
  const inicioGrelha = adicionarDias(primeiroDia, -offsetSegunda);
  return Array.from({ length: 42 }, (_, i) => adicionarDias(inicioGrelha, i));
}

function horaFim(hora: string, duracaoMinutos: number): string {
  const [h, m] = hora.split(":").map(Number);
  const base = new Date(2000, 0, 1, h, m);
  const fim = new Date(base.getTime() + duracaoMinutos * 60_000);
  return fim.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

// Dados de demonstração — substituir por useConsultas()/usePacientes() ligados ao Supabase
const PACIENTES_DEMO: PacienteOption[] = [
  { id: "demo-1", nome: "Ana Silva" },
  { id: "demo-2", nome: "João Pereira" },
  { id: "demo-3", nome: "Marta Costa" },
];

function consultasDemo(): ConsultaAgendada[] {
  const hoje = paraISO(new Date());
  return [
    { id: "c1", pacienteId: "demo-1", pacienteNome: "Ana Silva", tipo: "osteopatia", data: hoje, hora: "09:00", duracaoMinutos: 45 },
    { id: "c2", pacienteId: "demo-2", pacienteNome: "João Pereira", tipo: "manutencao", data: hoje, hora: "10:30", duracaoMinutos: 30 },
    { id: "c3", pacienteId: "demo-3", pacienteNome: "Marta Costa", tipo: "primeira_consulta", data: hoje, hora: "15:00", duracaoMinutos: 60 },
  ];
}

export default function CalendarioAgendamento({
  pacientes: pacientesIniciais = PACIENTES_DEMO,
  consultasIniciais,
}: CalendarioAgendamentoProps) {
  const hoje = useMemo(() => new Date(), []);
  const [pacientes, setPacientes] = useState<PacienteOption[]>(pacientesIniciais);
  const [consultas, setConsultas] = useState<ConsultaAgendada[]>(consultasIniciais ?? consultasDemo());
  const [mesReferencia, setMesReferencia] = useState<Date>(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [diaSelecionado, setDiaSelecionado] = useState<string>(paraISO(hoje));
  const [modalAberto, setModalAberto] = useState(false);

  const grelha = useMemo(
    () => gerarGrelhaMes(mesReferencia.getFullYear(), mesReferencia.getMonth()),
    [mesReferencia]
  );

  const consultasPorDia = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const c of consultas) mapa.set(c.data, (mapa.get(c.data) ?? 0) + 1);
    return mapa;
  }, [consultas]);

  const consultasDoDia = useMemo(
    () =>
      consultas
        .filter((c) => c.data === diaSelecionado)
        .sort((a, b) => a.hora.localeCompare(b.hora)),
    [consultas, diaSelecionado]
  );

  function mudarMes(delta: number) {
    setMesReferencia((atual) => new Date(atual.getFullYear(), atual.getMonth() + delta, 1));
  }

  function selecionarDia(data: Date) {
    setDiaSelecionado(paraISO(data));
    if (data.getMonth() !== mesReferencia.getMonth()) {
      setMesReferencia(new Date(data.getFullYear(), data.getMonth(), 1));
    }
  }

  function abrirNovoAgendamento() {
    setModalAberto(true);
  }

  function handleNovaConsulta(payload: NovaConsultaPayload) {
    let pacienteId = payload.pacienteId;
    let pacienteNome = pacientes.find((p) => p.id === pacienteId)?.nome ?? "Utente";

    if (payload.novoUtente) {
      const novoId = crypto.randomUUID();
      pacienteId = novoId;
      pacienteNome = payload.novoUtente.nomeCompleto;
      setPacientes((atual) => [...atual, { id: novoId, nome: pacienteNome }]);

      // --- Exemplo de integração com Supabase ---
      // const novo = await criarPaciente(user.id, payload.novoUtente);
      // pacienteId = novo.id;
    }

    if (!pacienteId) return;

    const novaConsulta: ConsultaAgendada = {
      id: crypto.randomUUID(),
      pacienteId,
      pacienteNome,
      tipo: payload.tipo,
      data: payload.data,
      hora: payload.hora,
      duracaoMinutos: payload.duracaoMinutos,
      notas: payload.notas || undefined,
    };

    // --- Exemplo de integração com Supabase ---
    // await criarConsulta(user.id, { pacienteId, tipo: payload.tipo, dataHoraInicio: `${payload.data}T${payload.hora}:00`, duracaoMinutos: payload.duracaoMinutos, notas: payload.notas });

    setConsultas((atual) => [...atual, novaConsulta]);
    setDiaSelecionado(payload.data);
    setModalAberto(false);
  }

  const nomeMes = mesReferencia.toLocaleDateString("pt-PT", { month: "long", year: "numeric" });
  const dataSelecionadaFormatada = new Date(`${diaSelecionado}T00:00:00`).toLocaleDateString("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      {/* Calendário mensal */}
      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => mudarMes(-1)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Mês anterior"
          >
            ‹
          </button>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold capitalize text-slate-900">{nomeMes}</h2>
            <button
              type="button"
              onClick={() => {
                setMesReferencia(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
                setDiaSelecionado(paraISO(hoje));
              }}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-200"
            >
              Hoje
            </button>
          </div>
          <button
            type="button"
            onClick={() => mudarMes(1)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Mês seguinte"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400">
          {DIAS_SEMANA.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grelha.map((dataCelula) => {
            const iso = paraISO(dataCelula);
            const foraDoMes = dataCelula.getMonth() !== mesReferencia.getMonth();
            const eHoje = iso === paraISO(hoje);
            const selecionado = iso === diaSelecionado;
            const numConsultas = consultasPorDia.get(iso) ?? 0;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => selecionarDia(dataCelula)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${
                  selecionado
                    ? "bg-teal-600 font-semibold text-white"
                    : eHoje
                      ? "bg-teal-50 font-semibold text-teal-700"
                      : foraDoMes
                        ? "text-slate-300 hover:bg-slate-50"
                        : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {dataCelula.getDate()}
                {numConsultas > 0 && (
                  <span
                    className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                      selecionado ? "bg-white" : "bg-teal-500"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Consultas do dia selecionado */}
      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold capitalize text-slate-800">{dataSelecionadaFormatada}</h3>
          <button
            type="button"
            onClick={abrirNovoAgendamento}
            className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
          >
            + Novo Agendamento
          </button>
        </div>

        {consultasDoDia.length === 0 ? (
          <button
            type="button"
            onClick={abrirNovoAgendamento}
            className="w-full rounded-xl border border-dashed border-slate-300 py-6 text-sm text-slate-400 hover:border-teal-400 hover:text-teal-600"
          >
            Sem consultas agendadas. Toque para agendar a primeira.
          </button>
        ) : (
          <ul className="space-y-2">
            {consultasDoDia.map((c) => {
              const tipoInfo = TIPOS_CONSULTA.find((t) => t.tipo === c.tipo);
              return (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{c.pacienteNome}</p>
                    <p className="text-xs text-slate-500">
                      {tipoInfo?.nomeApresentacao ?? c.tipo} · {c.duracaoMinutos} min
                    </p>
                  </div>
                  <div className="text-right text-xs font-medium text-teal-700">
                    {c.hora} – {horaFim(c.hora, c.duracaoMinutos)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Modal de marcação */}
      {modalAberto && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4"
          onClick={() => setModalAberto(false)}
        >
          <div
            className="max-h-[92svh] w-full max-w-md overflow-y-auto rounded-t-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <AppointmentForm
              pacientes={pacientes}
              initialDate={diaSelecionado}
              onSubmit={handleNovaConsulta}
              onCancelar={() => setModalAberto(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
