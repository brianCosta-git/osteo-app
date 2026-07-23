// =====================================================================
// Tipos do Módulo "Exames do Utente"
// =====================================================================

import type { ResumoExame } from "../lib/analiseExames";

export interface ExameUtente {
  id: string;
  pacienteId: string;
  nomeFicheiro: string;
  tamanho: number;
  tipoMime: string;
  criadoEm: string; // ISO
  /** URL local de pré-visualização, só para ficheiros de imagem. */
  previewUrl?: string;
  aAnalisar: boolean;
  resumo?: ResumoExame;
}
