// =====================================================================
// Tipos do Módulo Clínico — Anamnese Express & Teste de Carga
// =====================================================================

/** Regiões do corpo disponíveis no Teste de Carga. */
export type RegiaoCorporal =
  | "cervical"
  | "dorsal"
  | "lombar"
  | "membro_superior_direito"
  | "membro_superior_esquerdo"
  | "membro_inferior_direito"
  | "membro_inferior_esquerdo";

/** Grau de limitação funcional observado na região testada. */
export type GrauLimitacao = "sem" | "ligeira" | "moderada" | "severa";

/** Tipo(s) de restrição identificados (pode ser seleção múltipla). */
export type TipoRestricao =
  | "articular"
  | "muscular"
  | "fascial"
  | "neural"
  | "mista";

/** Lateralidade, aplicável sobretudo a membros. */
export type Lateralidade = "esquerdo" | "direito" | "bilateral" | null;

/** Resultado do Teste de Carga para uma única região corporal. */
export interface TesteCargaRegiao {
  regiao: RegiaoCorporal;
  grau: GrauLimitacao;
  /** Um ou mais tipos de restrição associados a esta região. */
  tiposRestricao: TipoRestricao[];
  lado?: Lateralidade;
}

/** Payload completo submetido pelo terapeuta no fluxo de preenchimento rápido. */
export interface AnamneseExpress {
  pacienteId: string;
  consultaId: string;
  /** Sintomas referidos pelo paciente em linguagem simples (chips/inputs rápidos). */
  sintomasPrincipais: string[];
  /** Escala de dor (0 = sem dor, 10 = dor máxima imaginável). */
  escalaDor: number;
  /** Resultado do Teste de Carga, uma entrada por região avaliada. */
  regioesTeste: TesteCargaRegiao[];
  /** Observações livres adicionais do terapeuta (opcional). */
  observacoes?: string;
}

/** Estrutura persistida em `anamneses_testes_carga.dados_teste_carga` (JSONB). */
export type DadosTesteCargaJSON = TesteCargaRegiao[];
