// =====================================================================
// Catálogo de tipologias de consulta — espelha public.tipos_consulta
// (fonte de verdade fica em supabase/schema.sql; isto evita um round-trip
// à base de dados só para preencher o seletor no formulário de agendamento)
// =====================================================================

export { TIPOS_CONSULTA, type TipoConsulta, type TipoConsultaConfig } from "../types/scheduling";
