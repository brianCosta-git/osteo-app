// =====================================================================
// Tipos do Módulo de Gestão de Agendas
// =====================================================================

export type TipoConsulta =
  | "primeira_consulta"
  | "manutencao"
  | "osteopatia"
  | "massagem";

export type EstadoConsulta =
  | "agendada"
  | "confirmada"
  | "em_curso"
  | "concluida"
  | "cancelada"
  | "faltou";

/** Catálogo de tipologias com a respetiva duração padrão (em minutos). */
export interface TipoConsultaConfig {
  tipo: TipoConsulta;
  nomeApresentacao: string;
  duracaoPadraoMinutos: number;
}

export const TIPOS_CONSULTA: TipoConsultaConfig[] = [
  { tipo: "primeira_consulta", nomeApresentacao: "Primeira Consulta", duracaoPadraoMinutos: 60 },
  { tipo: "manutencao", nomeApresentacao: "Consulta de Manutenção", duracaoPadraoMinutos: 30 },
  { tipo: "osteopatia", nomeApresentacao: "Osteopatia", duracaoPadraoMinutos: 45 },
  { tipo: "massagem", nomeApresentacao: "Massagem", duracaoPadraoMinutos: 60 },
];

export interface Consulta {
  id: string;
  terapeutaId: string;
  pacienteId: string;
  tipo: TipoConsulta;
  dataHoraInicio: string; // ISO 8601
  duracaoMinutos: number; // sempre explícito e editável
  estado: EstadoConsulta;
  notas?: string;
}
