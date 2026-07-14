// =====================================================================
// Queries de Anamneses / Teste de Carga
// =====================================================================

import { supabase } from "./client";
import type { AnamneseTesteCargaRow } from "./database.types";
import type { Anamnese } from "../types/clinical";

export async function obterAnamnesePorConsulta(consultaId: string): Promise<AnamneseTesteCargaRow | null> {
  const { data, error } = await supabase
    .from("anamneses_testes_carga")
    .select("*")
    .eq("consulta_id", consultaId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/** Grava a Anamnese (boneco anatómico + descritores de dor) + relatório já gerado (ver src/lib/reportEngine.ts). */
export async function guardarAnamnese(
  terapeutaId: string,
  dados: Anamnese,
  relatorioGerado: string
): Promise<AnamneseTesteCargaRow> {
  const { data, error } = await supabase
    .from("anamneses_testes_carga")
    .insert({
      terapeuta_id: terapeutaId,
      paciente_id: dados.pacienteId,
      consulta_id: dados.consultaId,
      sintomas_principais: dados.sintomasPrincipais,
      escala_dor: dados.intensidadeDor,
      dados_teste_carga: dados.zonasCorporais,
      dor_irradiada: dados.dorIrradiada,
      dor_irradiada_para: dados.dorIrradiadaPara ?? null,
      tipo_dor: dados.tipoDor,
      fatores_agravamento: dados.fatoresAgravamento,
      fatores_alivio: dados.fatoresAlivio,
      relatorio_gerado: relatorioGerado,
      observacoes: dados.observacoes ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
