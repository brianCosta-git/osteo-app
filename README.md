# Osteo-App

Aplicação web/mobile (PWA) para Osteopatas, Fisioterapeutas e Massagistas, com dois módulos principais:

1. **Módulo Clínico** — Anamnese Express + Teste de Carga por região corporal, com geração automática de relatório clínico formal em Português de Portugal.
2. **Módulo de Gestão de Agendas** — Marcação de consultas por tipologia (com duração padrão), sempre ajustável manualmente.

## Stack

- **Frontend:** React (Vite) + TypeScript + Tailwind CSS, mobile/tablet-first.
- **Backend & Auth:** Supabase (PostgreSQL + Row Level Security).
- **Motor de relatórios:** TypeScript local, sem dependências externas (`src/lib/reportEngine.ts`).

## Estrutura

Ver `docs/PASSO1-GIT-ESTRUTURA.md` para a árvore de pastas completa e os comandos Git de arranque.

## Passos incluídos neste repositório

| Passo | Ficheiro |
|---|---|
| 1. Git & estrutura de pastas | `docs/PASSO1-GIT-ESTRUTURA.md`, `.gitignore` |
| 2. Schema Supabase (SQL + RLS) | `supabase/schema.sql` |
| 3. Motor de relatórios (PT-PT) | `src/lib/reportEngine.ts`, `src/types/clinical.ts` |
| 4. Componente de agendamento flexível | `src/components/scheduling/AppointmentForm.tsx`, `src/types/scheduling.ts` |

## Próximos passos sugeridos

- Ligar `src/supabase/client.ts` às variáveis `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
- Construir `AnamneseExpressForm.tsx` e `TesteCargaSelector.tsx` (seleção por cliques de região/grau/tipo de restrição) alimentando `gerarRelatorioClinico()`.
- Configurar o manifest e service worker para tornar a app instalável como PWA.
