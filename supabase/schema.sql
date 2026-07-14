-- =====================================================================
-- OSTEO-APP — Schema inicial Supabase (PostgreSQL)
-- Módulo Clínico (Teste de Carga) + Módulo de Gestão de Agendas
-- Correr integralmente no SQL Editor do Supabase (projeto novo/limpo)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Extensões necessárias
-- ---------------------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------
-- 1. Tipos enumerados (ENUMs)
-- ---------------------------------------------------------------------

-- Especialidade do terapeuta
create type especialidade_terapeuta as enum (
  'osteopata',
  'fisioterapeuta',
  'massagista'
);

-- Tipologia de consulta (define duração padrão, ver tabela tipos_consulta)
create type tipo_consulta as enum (
  'primeira_consulta',
  'manutencao',
  'osteopatia',
  'massagem'
);

-- Estado do ciclo de vida da consulta
create type estado_consulta as enum (
  'agendada',
  'confirmada',
  'em_curso',
  'concluida',
  'cancelada',
  'faltou'
);

-- Grau de limitação no Teste de Carga
create type grau_limitacao as enum (
  'sem',
  'ligeira',
  'moderada',
  'severa'
);

-- ---------------------------------------------------------------------
-- 2. Tabela: perfis_terapeutas
--    Ligada 1:1 a auth.users (Supabase Auth)
-- ---------------------------------------------------------------------
create table public.perfis_terapeutas (
  id                    uuid primary key references auth.users (id) on delete cascade,
  nome_completo         text not null,
  especialidade         especialidade_terapeuta not null,
  cedula_profissional   text,
  clinica_nome          text,
  telefone              text,
  email                 text,
  criado_em             timestamptz not null default now(),
  atualizado_em         timestamptz not null default now()
);

comment on table public.perfis_terapeutas is 'Perfil profissional de cada terapeuta (osteopata/fisioterapeuta/massagista), 1:1 com auth.users.';

-- ---------------------------------------------------------------------
-- 3. Tabela: pacientes
-- ---------------------------------------------------------------------
create table public.pacientes (
  id                uuid primary key default gen_random_uuid(),
  terapeuta_id      uuid not null references public.perfis_terapeutas (id) on delete cascade,
  nome_completo     text not null,
  data_nascimento   date,
  -- Idade rápida, para o fluxo de criação de utente sem sair do agendamento
  -- (alternativa a `data_nascimento`, que pode ser preenchida depois).
  idade             smallint check (idade between 0 and 130),
  telefone          text,
  email             text,
  -- Profissão/atividade — relevante para o diagnóstico físico (posturas,
  -- gestos repetitivos, cargas).
  profissao         text,
  notas_gerais      text,
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now()
);

create index idx_pacientes_terapeuta on public.pacientes (terapeuta_id);

-- ---------------------------------------------------------------------
-- 4. Tabela: tipos_consulta (catálogo de duração padrão)
--    Serve para o frontend consultar a duração default por tipo,
--    mas a duração real fica sempre na tabela `consultas` (flexível).
-- ---------------------------------------------------------------------
create table public.tipos_consulta (
  tipo                    tipo_consulta primary key,
  nome_apresentacao       text not null,
  duracao_padrao_minutos  integer not null check (duracao_padrao_minutos > 0)
);

insert into public.tipos_consulta (tipo, nome_apresentacao, duracao_padrao_minutos) values
  ('primeira_consulta', 'Primeira Consulta',        60),
  ('manutencao',        'Consulta de Manutenção',   30),
  ('osteopatia',        'Osteopatia',                45),
  ('massagem',          'Massagem',                  60);

-- ---------------------------------------------------------------------
-- 5. Tabela: consultas
--    Duração é sempre explícita e editável (não depende só do tipo).
-- ---------------------------------------------------------------------
create table public.consultas (
  id                  uuid primary key default gen_random_uuid(),
  terapeuta_id        uuid not null references public.perfis_terapeutas (id) on delete cascade,
  paciente_id         uuid not null references public.pacientes (id) on delete cascade,
  tipo                tipo_consulta not null,
  data_hora_inicio    timestamptz not null,
  duracao_minutos     integer not null check (duracao_minutos > 0),
  -- data_hora_fim calculada automaticamente a partir do início + duração
  data_hora_fim       timestamptz generated always as
                         (data_hora_inicio + (duracao_minutos || ' minutes')::interval) stored,
  estado              estado_consulta not null default 'agendada',
  notas               text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index idx_consultas_terapeuta on public.consultas (terapeuta_id);
create index idx_consultas_paciente on public.consultas (paciente_id);
create index idx_consultas_data on public.consultas (data_hora_inicio);

comment on column public.consultas.duracao_minutos is 'Duração real da consulta, ajustável livremente pelo terapeuta (independente da duração padrão do tipo).';

-- ---------------------------------------------------------------------
-- 6. Tabela: anamneses_testes_carga
--    Ligada à consulta e ao paciente. Guarda as zonas assinaladas no
--    boneco anatómico (JSONB) + os descritores rápidos de dor + o
--    relatório de texto já gerado.
-- ---------------------------------------------------------------------
create table public.anamneses_testes_carga (
  id                      uuid primary key default gen_random_uuid(),
  consulta_id             uuid not null references public.consultas (id) on delete cascade,
  paciente_id             uuid not null references public.pacientes (id) on delete cascade,
  terapeuta_id            uuid not null references public.perfis_terapeutas (id) on delete cascade,
  sintomas_principais     text[],
  escala_dor              smallint check (escala_dor between 0 and 10),
  dados_teste_carga       jsonb not null default '[]'::jsonb,
  -- Exemplo de dados_teste_carga (zonas assinaladas no boneco anatómico):
  -- ["cervical", "ombro_direito", "lombar", "joelho_esquerdo"]
  dor_irradiada           boolean not null default false,
  dor_irradiada_para      text,
  tipo_dor                text[] not null default '{}',
  -- Valores esperados em tipo_dor: moinha | pontada | queimadura | espasmo | dormencia
  fatores_agravamento     text[] not null default '{}',
  -- Valores esperados: sentar | estar_de_pe | movimento | esforco | fim_do_dia | frio
  fatores_alivio          text[] not null default '{}',
  -- Valores esperados: calor | repouso | movimento | medicacao | alongamento
  relatorio_gerado        text,
  observacoes             text,
  criado_em               timestamptz not null default now()
);

create index idx_anamneses_consulta on public.anamneses_testes_carga (consulta_id);
create index idx_anamneses_paciente on public.anamneses_testes_carga (paciente_id);
create index idx_anamneses_terapeuta on public.anamneses_testes_carga (terapeuta_id);

comment on column public.anamneses_testes_carga.dados_teste_carga is 'Zonas corporais assinaladas no boneco anatómico (ver src/types/clinical.ts — ZonaCorporal[]).';

-- ---------------------------------------------------------------------
-- 7. Triggers: manter `atualizado_em` sincronizado
-- ---------------------------------------------------------------------
create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

create trigger trg_perfis_terapeutas_updated
  before update on public.perfis_terapeutas
  for each row execute function public.set_atualizado_em();

create trigger trg_pacientes_updated
  before update on public.pacientes
  for each row execute function public.set_atualizado_em();

create trigger trg_consultas_updated
  before update on public.consultas
  for each row execute function public.set_atualizado_em();

-- =====================================================================
-- 8. ROW LEVEL SECURITY (RLS)
--    Regra geral: cada terapeuta só acede aos seus próprios dados.
-- =====================================================================

alter table public.perfis_terapeutas   enable row level security;
alter table public.pacientes           enable row level security;
alter table public.consultas           enable row level security;
alter table public.anamneses_testes_carga enable row level security;
alter table public.tipos_consulta      enable row level security;

-- perfis_terapeutas: o terapeuta só vê/edita o seu próprio perfil
create policy "perfis_terapeutas: select próprio"
  on public.perfis_terapeutas for select
  using (auth.uid() = id);

create policy "perfis_terapeutas: insert próprio"
  on public.perfis_terapeutas for insert
  with check (auth.uid() = id);

create policy "perfis_terapeutas: update próprio"
  on public.perfis_terapeutas for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- tipos_consulta: catálogo de leitura pública para utilizadores autenticados
create policy "tipos_consulta: leitura autenticada"
  on public.tipos_consulta for select
  using (auth.role() = 'authenticated');

-- pacientes: CRUD apenas sobre pacientes do próprio terapeuta
create policy "pacientes: select próprios"
  on public.pacientes for select
  using (auth.uid() = terapeuta_id);

create policy "pacientes: insert próprios"
  on public.pacientes for insert
  with check (auth.uid() = terapeuta_id);

create policy "pacientes: update próprios"
  on public.pacientes for update
  using (auth.uid() = terapeuta_id)
  with check (auth.uid() = terapeuta_id);

create policy "pacientes: delete próprios"
  on public.pacientes for delete
  using (auth.uid() = terapeuta_id);

-- consultas: CRUD apenas sobre consultas do próprio terapeuta
create policy "consultas: select próprias"
  on public.consultas for select
  using (auth.uid() = terapeuta_id);

create policy "consultas: insert próprias"
  on public.consultas for insert
  with check (auth.uid() = terapeuta_id);

create policy "consultas: update próprias"
  on public.consultas for update
  using (auth.uid() = terapeuta_id)
  with check (auth.uid() = terapeuta_id);

create policy "consultas: delete próprias"
  on public.consultas for delete
  using (auth.uid() = terapeuta_id);

-- anamneses_testes_carga: CRUD apenas sobre registos do próprio terapeuta
create policy "anamneses: select próprias"
  on public.anamneses_testes_carga for select
  using (auth.uid() = terapeuta_id);

create policy "anamneses: insert próprias"
  on public.anamneses_testes_carga for insert
  with check (auth.uid() = terapeuta_id);

create policy "anamneses: update próprias"
  on public.anamneses_testes_carga for update
  using (auth.uid() = terapeuta_id)
  with check (auth.uid() = terapeuta_id);

create policy "anamneses: delete próprias"
  on public.anamneses_testes_carga for delete
  using (auth.uid() = terapeuta_id);

-- =====================================================================
-- Fim do script
-- =====================================================================
