// =====================================================================
// Queries de Pacientes — CRUD com RLS (só pacientes do terapeuta autenticado)
// =====================================================================

import { supabase } from "./client";
import type { PacienteRow } from "./database.types";

export async function listarPacientes(): Promise<PacienteRow[]> {
  const { data, error } = await supabase
    .from("pacientes")
    .select("*")
    .order("nome_completo", { ascending: true });

  if (error) throw error;
  return data;
}

export async function obterPaciente(id: string): Promise<PacienteRow | null> {
  const { data, error } = await supabase.from("pacientes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export interface NovoPacienteInput {
  nomeCompleto: string;
  dataNascimento?: string;
  /** Idade em anos — preenchimento rápido alternativo a dataNascimento (ex: criação inline no agendamento). */
  idade?: number;
  telefone?: string;
  email?: string;
  /** Profissão/atividade — relevante para o diagnóstico físico. */
  profissao?: string;
  notasGerais?: string;
}

export async function criarPaciente(terapeutaId: string, input: NovoPacienteInput): Promise<PacienteRow> {
  const { data, error } = await supabase
    .from("pacientes")
    .insert({
      terapeuta_id: terapeutaId,
      nome_completo: input.nomeCompleto,
      data_nascimento: input.dataNascimento ?? null,
      idade: input.idade ?? null,
      telefone: input.telefone ?? null,
      email: input.email ?? null,
      profissao: input.profissao ?? null,
      notas_gerais: input.notasGerais ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
