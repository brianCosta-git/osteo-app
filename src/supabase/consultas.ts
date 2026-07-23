// =====================================================================
// Queries de Consultas — agendamento com duração sempre explícita
// =====================================================================

import { supabase } from "./client";
import type { ConsultaRow } from "./database.types";
import type { EstadoConsulta, TipoConsulta } from "../types/scheduling";

export interface IntervaloDatas {
  desde: string; // ISO
  ate: string; // ISO
}

/** Lista consultas do terapeuta autenticado num intervalo (para a vista de agenda). */
export async function listarConsultas({ desde, ate }: IntervaloDatas): Promise<ConsultaRow[]> {
  const { data, error } = await supabase
    .from("consultas")
    .select("*")
    .gte("data_hora_inicio", desde)
    .lte("data_hora_inicio", ate)
    .order("data_hora_inicio", { ascending: true });

  if (error) throw error;
  return data;
}

export interface NovaConsultaInput {
  pacienteId: string;
  tipo: TipoConsulta;
  dataHoraInicio: string; // ISO
  duracaoMinutos: number;
  notas?: string;
}

export async function criarConsulta(terapeutaId: string, input: NovaConsultaInput): Promise<ConsultaRow> {
  const { data, error } = await supabase
    .from("consultas")
    .insert({
      terapeuta_id: terapeutaId,
      paciente_id: input.pacienteId,
      tipo: input.tipo,
      data_hora_inicio: input.dataHoraInicio,
      duracao_minutos: input.duracaoMinutos,
      notas: input.notas ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export interface EdicaoConsultaInput {
  pacienteId: string;
  tipo: TipoConsulta;
  dataHoraInicio: string; // ISO
  duracaoMinutos: number;
  notas?: string;
}

/** Atualiza dia/hora/tipo/duração/utente de uma consulta já agendada (edição a partir da agenda). */
export async function atualizarConsulta(consultaId: string, input: EdicaoConsultaInput): Promise<ConsultaRow> {
  const { data, error } = await supabase
    .from("consultas")
    .update({
      paciente_id: input.pacienteId,
      tipo: input.tipo,
      data_hora_inicio: input.dataHoraInicio,
      duracao_minutos: input.duracaoMinutos,
      notas: input.notas ?? null,
    })
    .eq("id", consultaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Ajusta a duração de uma consulta já agendada (ex: prolongar consulta em curso). */
export async function ajustarDuracaoConsulta(consultaId: string, duracaoMinutos: number): Promise<ConsultaRow> {
  const { data, error } = await supabase
    .from("consultas")
    .update({ duracao_minutos: duracaoMinutos })
    .eq("id", consultaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function atualizarEstadoConsulta(consultaId: string, estado: EstadoConsulta): Promise<ConsultaRow> {
  const { data, error } = await supabase
    .from("consultas")
    .update({ estado })
    .eq("id", consultaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
