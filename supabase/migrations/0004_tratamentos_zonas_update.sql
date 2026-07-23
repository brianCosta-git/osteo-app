-- =====================================================================
-- Migração 0004 — Novas zonas do boneco (peito/abdominal/quadricep na
-- frente; cóccix nas costas — dorsal/lombar passam a ser exclusivas das
-- costas) e coluna notas_tratamento para a secção "Tratamentos e Outros
-- Cuidados". Corre isto se já executaste uma versão anterior de schema.sql.
--
-- Nota: dados_teste_carga é jsonb (texto livre), por isso as novas zonas
-- não exigem alteração de schema — só passam a ser aceites pelo
-- frontend (ver src/types/clinical.ts e BonecoAnatomico.tsx).
-- =====================================================================

alter table public.anamneses_testes_carga
  add column if not exists notas_tratamento text;

comment on column public.anamneses_testes_carga.notas_tratamento is 'Recomendações/exercícios/notas de tratamento, partilháveis com o paciente por email/WhatsApp.';

-- =====================================================================
-- Fim da migração 0004
-- =====================================================================
