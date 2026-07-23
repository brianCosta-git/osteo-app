// =====================================================================
// Tipos do Módulo Clínico — Anamnese
// =====================================================================

/**
 * Zonas corporais prevalentes, selecionáveis por clique no boneco anatómico.
 * Cervical/ombro/cotovelo/punho/anca/joelho/tornozelo aparecem nas duas vistas
 * (frente e costas). Peito/abdominal/quadricep só existem na vista de frente;
 * dorsal/lombar/cóccix só existem na vista de costas — ver BonecoAnatomico.tsx.
 */
export type ZonaCorporal =
  | "cervical"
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
  | "tornozelo_esquerdo"
  // Exclusivas da vista de frente
  | "peito"
  | "abdominal"
  | "quadricep_direito"
  | "quadricep_esquerdo"
  // Exclusivas da vista de costas
  | "dorsal"
  | "lombar"
  | "coccix";

/** Vista do boneco anatómico em que a zona foi assinalada. */
export type VistaAnatomica = "frente" | "costas";

/** Zona de dor escrita manualmente pelo terapeuta (clique fora das zonas prevalentes). */
export interface ZonaPersonalizada {
  id: string;
  descricao: string;
  vista: VistaAnatomica;
  /** Posição relativa (0-1) no diagrama clicado, só para mostrar o alfinete — não é dado clínico. */
  x: number;
  y: number;
}

/** Tipo de dor referido pelo paciente (seleção rápida, múltipla escolha). */
export type TipoDor = "pontada" | "queimadura" | "espasmo" | "dormencia" | "desconforto" | "outro";

/** Fatores que agravam a sintomatologia (checkboxes rápidos). */
export type FatorAgravamento =
  | "sentar"
  | "estar_de_pe"
  | "movimento"
  | "esforco"
  | "fim_do_dia"
  | "frio"
  | "outro";

/** Fatores que aliviam a sintomatologia (checkboxes rápidos). */
export type FatorAlivio = "calor" | "repouso" | "movimento" | "medicacao" | "alongamento" | "outro";

/** Payload completo da Anamnese, preenchido no fluxo rápido pelo terapeuta. */
export interface Anamnese {
  pacienteId: string;
  consultaId: string;
  /** Como ocorreu a lesão — tipo de movimento, trauma ou acontecimento que desencadeou a dor. */
  mecanismoLesao?: string;
  /** Sintomas referidos pelo paciente em linguagem simples (chips/inputs rápidos). */
  sintomasPrincipais: string[];
  /** Zonas prevalentes selecionadas no boneco anatómico. */
  zonasCorporais: ZonaCorporal[];
  /** Zonas escritas manualmente (clique fora das zonas prevalentes). */
  zonasPersonalizadas: ZonaPersonalizada[];
  /** Intensidade da dor (0 = sem dor, 10 = dor máxima imaginável). */
  intensidadeDor: number;
  /** Se a dor é referida como irradiada para outra zona. */
  dorIrradiada: boolean;
  /** Para onde irradia, texto livre curto (só relevante se dorIrradiada = true). */
  dorIrradiadaPara?: string;
  /** Tipo(s) de dor descritos pelo paciente. */
  tipoDor: TipoDor[];
  /** Texto livre, só relevante se tipoDor incluir "outro". */
  tipoDorOutro?: string;
  /** Fatores que agravam a sintomatologia. */
  fatoresAgravamento: FatorAgravamento[];
  /** Texto livre, só relevante se fatoresAgravamento incluir "outro". */
  fatorAgravamentoOutro?: string;
  /** Fatores que aliviam a sintomatologia. */
  fatoresAlivio: FatorAlivio[];
  /** Texto livre, só relevante se fatoresAlivio incluir "outro". */
  fatorAlivioOutro?: string;
  /** Observações livres adicionais do terapeuta (opcional). */
  observacoes?: string;
  /** Recomendações/exercícios/notas de tratamento a partilhar com o paciente. */
  notasTratamento?: string;
}

/** Estrutura persistida em `anamneses_testes_carga.dados_teste_carga` (JSONB). */
export type DadosTesteCargaJSON = ZonaCorporal[];
