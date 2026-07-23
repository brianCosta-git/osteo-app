-- =====================================================================
-- Migração 0005 — Mecanismo da lesão na Anamnese + tipos de consulta
-- deixam de ser um ENUM fixo e passam a catálogo aberto (o terapeuta
-- pode criar tipos personalizados, ex: "Acupuntura", na aplicação).
-- Corre isto se já executaste uma versão anterior de schema.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Anamneses: mecanismo da lesão (primeiro campo do formulário)
-- ---------------------------------------------------------------------
alter table public.anamneses_testes_carga
  add column if not exists mecanismo_lesao text;

comment on column public.anamneses_testes_carga.mecanismo_lesao is 'Como ocorreu a lesão — tipo de movimento, trauma ou acontecimento que desencadeou a dor.';

-- ---------------------------------------------------------------------
-- 2. tipo_consulta: de ENUM fixo para TEXT livre + FK para tipos_consulta
-- ---------------------------------------------------------------------

-- 2.1. Muda o tipo da coluna nas duas tabelas que usavam o enum.
alter table public.tipos_consulta alter column tipo type text using tipo::text;
alter table public.consultas alter column tipo type text using tipo::text;

-- 2.2. Garante integridade referencial: toda a consulta tem de apontar
--      para um tipo existente no catálogo (evita "tipos fantasma").
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'consultas_tipo_fkey'
  ) then
    alter table public.consultas
      add constraint consultas_tipo_fkey foreign key (tipo) references public.tipos_consulta (tipo);
  end if;
end $$;

-- 2.3. O enum antigo deixa de ser necessário — remove-o (falha em
--      segurança se alguma coisa inesperada ainda o referenciar).
drop type if exists tipo_consulta;

-- =====================================================================
-- Fim da migração 0005
-- =====================================================================
