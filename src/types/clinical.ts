// =====================================================================
// Tipos do Módulo Clínico — Anamnese
// =====================================================================

/** Zonas corporais selecionáveis no boneco anatómico (vista de frente). */
export type ZonaCorporal =
  | "cervical"
  | "dorsal"
  | "lombar"
  | "ombro_direito"
  | "ombro_esquerdo"
  | "cotovelo_direito"
  | "cotovelo_esquerdo"
  | "punho_direito"
  | "punho_esquerdo"
  | "anca_direita"
  | "anca_esquerda"
  | "joelho_direito"
  | "joelho_esquerdo"
  | "tornozelo_direito"
  | "tornozelo_esquerdo";

/** Tipo de dor referido pelo paciente (seleção rápida, múltipla escolha). */
export type TipoDor = "moinha" | "pontada" | "queimadura" | "espasmo" | "dormencia";

/** Fatores que agravam a sintomatologia (checkboxes rápidos). */
export type FatorAgravamento = "sentar" | "estar_de_pe" | "movimento" | "esforco" | "fim_do_dia" | "frio";

/** Fatores que aliviam a sintomatologia (checkboxes rápidos). */
export type FatorAlivio = "calor" | "repouso" | "movimento" | "medicacao" | "alongamento";

/** Payload completo da Anamnese, preenchido no fluxo rápido pelo terapeuta. */
export interface Anamnese {
  pacienteId: string;
  consultaId: string;
  /** Sintomas referidos pelo paciente em linguagem simples (chips/inputs rápidos). */
  sintomasPrincipais: string[];
  /** Zonas selecionadas no boneco anatómico. */
  zonasCorporais: ZonaCorporal[];
  /** Intensidade da dor (0 = sem dor, 10 = dor máxima imaginável). */
  intensidadeDor: number;
  /** Se a dor é referida como irradiada para outra zona. */
  dorIrradiada: boolean;
  /** Para onde irradia, texto livre curto (só relevante se dorIrradiada = true). */
  dorIrradiadaPara?: string;
  /** Tipo(s) de dor descritos pelo paciente. */
  tipoDor: TipoDor[];
  /** Fatores que agravam a sintomatologia. */
  fatoresAgravamento: FatorAgravamento[];
  /** Fatores que aliviam a sintomatologia. */
  fatoresAlivio: FatorAlivio[];
  /** Observações livres adicionais do terapeuta (opcional). */
  observacoes?: string;
}

/** Estrutura persistida em `anamneses_testes_carga.dados_teste_carga` (JSONB). */
export type DadosTesteCargaJSON = ZonaCorporal[];
