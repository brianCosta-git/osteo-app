-- =====================================================================
-- Migração 0002 — Anamnese (boneco anatómico + dor) e criação rápida
-- de utente. Corre isto se já executaste supabase/schema.sql
-- anteriormente num projeto existente (senão, usa a versão já
-- atualizada de schema.sql para instalações novas).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Pacientes: idade rápida + profissão/atividade
-- ---------------------------------------------------------------------
alter table public.pacientes
  add column if not exists idade smallint check (idade between 0 and 130),
  add column if not exists profissao text;

comment on column public.pacientes.idade is 'Idade em anos — preenchimento rápido no fluxo de agendamento (alternativa a data_nascimento).';
comment on column public.pacientes.profissao is 'Profissão/atividade do paciente — relevante para o diagnóstico físico.';

-- ---------------------------------------------------------------------
-- 2. Anamneses: descritores rápidos de dor (irradiação, tipo, fatores)
-- ---------------------------------------------------------------------
alter table public.anamneses_testes_carga
  add column if not exists dor_irradiada boolean not null default false,
  add column if not exists dor_irradiada_para text,
  add column if not exists tipo_dor text[] not null default '{}',
  add column if not exists fatores_agravamento text[] not null default '{}',
  add column if not exists fatores_alivio text[] not null default '{}';

comment on column public.anamneses_testes_carga.dor_irradiada is 'Se o paciente refere irradiação da dor.';
comment on column public.anamneses_testes_carga.dor_irradiada_para is 'Texto livre: para onde irradia (só relevante se dor_irradiada = true).';
comment on column public.anamneses_testes_carga.tipo_dor is 'Valores esperados: moinha | pontada | queimadura | espasmo | dormencia.';
comment on column public.anamneses_testes_carga.fatores_agravamento is 'Valores esperados: sentar | estar_de_pe | movimento | esforco | fim_do_dia | frio.';
comment on column public.anamneses_testes_carga.fatores_alivio is 'Valores esperados: calor | repouso | movimento | medicacao | alongamento.';

comment on column public.anamneses_testes_carga.dados_teste_carga is 'Zonas corporais assinaladas no boneco anatómico (ver src/types/clinical.ts — ZonaCorporal[]). Exemplo: ["cervical", "ombro_direito", "joelho_esquerdo"]';

-- =====================================================================
-- Fim da migração 0002
-- =====================================================================
