-- =====================================================================
-- Migração 0003 — Boneco frente/costas com zonas personalizadas, opção
-- "Outro" em tipo de dor e fatores de agravamento/alívio, e duração
-- padrão da Massagem alterada para 45 minutos.
-- Corre isto se já executaste uma versão anterior de schema.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Duração padrão da Massagem: 60 -> 45 minutos
-- ---------------------------------------------------------------------
update public.tipos_consulta
  set duracao_padrao_minutos = 45
  where tipo = 'massagem';

-- ---------------------------------------------------------------------
-- 2. Anamneses: zonas escritas manualmente + campos "outro"
-- ---------------------------------------------------------------------
alter table public.anamneses_testes_carga
  add column if not exists zonas_personalizadas jsonb not null default '[]'::jsonb,
  add column if not exists tipo_dor_outro text,
  add column if not exists fator_agravamento_outro text,
  add column if not exists fator_alivio_outro text;

comment on column public.anamneses_testes_carga.zonas_personalizadas is 'Zonas de dor escritas manualmente (clique fora das zonas prevalentes do boneco). Ex: [{ "id": "...", "descricao": "face lateral da coxa", "vista": "frente", "x": 0.42, "y": 0.55 }]';
comment on column public.anamneses_testes_carga.tipo_dor is 'Valores esperados: pontada | queimadura | espasmo | dormencia | desconforto | outro. "moinha" foi removido.';
comment on column public.anamneses_testes_carga.tipo_dor_outro is 'Texto livre, só relevante se tipo_dor incluir "outro".';
comment on column public.anamneses_testes_carga.fatores_agravamento is 'Valores esperados: sentar | estar_de_pe | movimento | esforco | fim_do_dia | frio | outro.';
comment on column public.anamneses_testes_carga.fator_agravamento_outro is 'Texto livre, só relevante se fatores_agravamento incluir "outro".';
comment on column public.anamneses_testes_carga.fatores_alivio is 'Valores esperados: calor | repouso | movimento | medicacao | alongamento | outro.';
comment on column public.anamneses_testes_carga.fator_alivio_outro is 'Texto livre, só relevante se fatores_alivio incluir "outro".';

-- =====================================================================
-- Fim da migração 0003
-- =====================================================================
