// =====================================================================
// Tipos das tabelas Supabase — espelham supabase/schema.sql
// Nota: se instalares a Supabase CLI, substitui este ficheiro por
// `supabase gen types typescript --linked` para tipos sempre em sincronia.
// =====================================================================

import type { DadosTesteCargaJSON, ZonaPersonalizada } from "../types/clinical";
import type { EstadoConsulta, TipoConsulta } from "../types/scheduling";

export type EspecialidadeTerapeuta = "osteopata" | "fisioterapeuta" | "massagista";

// Nota: usamos `type` (não `interface`) para os *Row — em TS 6, um `interface`
// nomeado não satisfaz o check estrutural `extends Record<string, unknown>`
// que o supabase-js usa internamente para inferir os tipos de `.from(...)`.
export type PerfilTerapeutaRow = {
  id: string;
  nome_completo: string;
  especialidade: EspecialidadeTerapeuta;
  cedula_profissional: string | null;
  clinica_nome: string | null;
  telefone: string | null;
  email: string | null;
  criado_em: string;
  atualizado_em: string;
};

export type PacienteRow = {
  id: string;
  terapeuta_id: string;
  nome_completo: string;
  data_nascimento: string | null;
  idade: number | null;
  telefone: string | null;
  email: string | null;
  profissao: string | null;
  notas_gerais: string | null;
  criado_em: string;
  atualizado_em: string;
};

export type ConsultaRow = {
  id: string;
  terapeuta_id: string;
  paciente_id: string;
  tipo: TipoConsulta;
  data_hora_inicio: string;
  duracao_minutos: number;
  data_hora_fim: string;
  estado: EstadoConsulta;
  notas: string | null;
  criado_em: string;
  atualizado_em: string;
};

export type AnamneseTesteCargaRow = {
  id: string;
  consulta_id: string;
  paciente_id: string;
  terapeuta_id: string;
  mecanismo_lesao: string | null;
  sintomas_principais: string[] | null;
  escala_dor: number | null;
  dados_teste_carga: DadosTesteCargaJSON;
  zonas_personalizadas: ZonaPersonalizada[];
  dor_irradiada: boolean;
  dor_irradiada_para: string | null;
  tipo_dor: string[];
  tipo_dor_outro: string | null;
  fatores_agravamento: string[];
  fator_agravamento_outro: string | null;
  fatores_alivio: string[];
  fator_alivio_outro: string | null;
  relatorio_gerado: string | null;
  observacoes: string | null;
  notas_tratamento: string | null;
  criado_em: string;
};

export type Database = {
  public: {
    Tables: {
      perfis_terapeutas: {
        Row: PerfilTerapeutaRow;
        Insert: Partial<PerfilTerapeutaRow> & Pick<PerfilTerapeutaRow, "id" | "nome_completo" | "especialidade">;
        Update: Partial<PerfilTerapeutaRow>;
        Relationships: [];
      };
      pacientes: {
        Row: PacienteRow;
        Insert: Partial<PacienteRow> & Pick<PacienteRow, "terapeuta_id" | "nome_completo">;
        Update: Partial<PacienteRow>;
        Relationships: [];
      };
      consultas: {
        Row: ConsultaRow;
        Insert: Partial<ConsultaRow> &
          Pick<ConsultaRow, "terapeuta_id" | "paciente_id" | "tipo" | "data_hora_inicio" | "duracao_minutos">;
        Update: Partial<ConsultaRow>;
        Relationships: [];
      };
      anamneses_testes_carga: {
        Row: AnamneseTesteCargaRow;
        Insert: Partial<AnamneseTesteCargaRow> &
          Pick<AnamneseTesteCargaRow, "consulta_id" | "paciente_id" | "terapeuta_id">;
        Update: Partial<AnamneseTesteCargaRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
