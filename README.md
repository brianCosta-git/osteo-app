# Osteo-App

Aplicação web/mobile (PWA) para Osteopatas, Fisioterapeutas e Massagistas, com dois módulos principais:

1. **Módulo Clínico** — Anamnese com boneco anatómico interativo (zonas a tratar), intensidade/tipo/irradiação da dor e fatores de agravamento/alívio, com geração automática de relatório clínico formal em Português de Portugal.
2. **Módulo de Gestão de Agendas** — Calendário mensal com histórico de consultas por dia, marcação por tipologia (com duração padrão sempre ajustável) e criação rápida de utente sem sair do ecrã.

## Stack

- **Frontend:** React 19 (Vite) + TypeScript + Tailwind CSS, mobile/tablet-first.
- **Backend & Auth:** Supabase (PostgreSQL + Row Level Security).
- **Motor de relatórios:** TypeScript local, sem dependências externas (`src/lib/reportEngine.ts`).
- **PWA:** `vite-plugin-pwa` (service worker + manifest, instalável em telemóvel/tablet).

## Arrancar em desenvolvimento

```bash
npm install
cp .env.local.example .env.local   # preencher com as chaves do teu projeto Supabase
npm run dev
```

- `npm run build` — build de produção (inclui `tsc -b` + geração do service worker).
- `npm run preview` — pré-visualiza o build de produção localmente.

Sem `.env.local` preenchido, `src/supabase/client.ts` lança um erro explícito ao arrancar — o `App.tsx` de demonstração não chama o Supabase diretamente (usa dados de demonstração em memória), por isso a UI funciona mesmo sem chaves configuradas.

## Estrutura

Ver `docs/PASSO1-GIT-ESTRUTURA.md` para a árvore de pastas completa e os comandos Git de arranque.

## Passos incluídos neste repositório

| Passo | Ficheiro |
|---|---|
| 1. Git & estrutura de pastas | `docs/PASSO1-GIT-ESTRUTURA.md`, `.gitignore` |
| 2. Schema Supabase (SQL + RLS) | `supabase/schema.sql`, `supabase/migrations/0002_anamnese_utentes_update.sql` |
| 3. Motor de relatórios (PT-PT) | `src/lib/reportEngine.ts`, `src/types/clinical.ts` |
| 4. Ligação ao Supabase | `src/supabase/client.ts`, `src/supabase/{pacientes,consultas,anamneses}.ts`, `src/hooks/{useAuth,usePacientes,useConsultas}.ts` |
| 5. Anamnese (boneco anatómico + dor) | `src/components/clinical/{Anamnese,BonecoAnatomico,RelatorioPreview}.tsx` |
| 6. Agendamento + criação rápida de utente | `src/components/scheduling/AppointmentForm.tsx` |
| 7. Calendário mensal + histórico diário | `src/components/scheduling/CalendarioAgendamento.tsx` |
| 8. PWA (manifest + service worker + ícones) | `vite.config.ts`, `public/icons/` |

### Notas sobre o boneco anatómico

`BonecoAnatomico.tsx` é um SVG simplificado (vista de frente) com 15 zonas clicáveis (cervical, dorsal, lombar + ombro/cotovelo/punho/anca/joelho/tornozelo, cada um esquerdo/direito). A lateralidade refere-se sempre ao **lado do próprio paciente** — por isso o ombro direito do paciente aparece do lado esquerdo do ecrã (convenção médica de vista de frente). Junto ao diagrama há sempre uma lista de apoio com os mesmos botões, para seleção precisa em ecrãs pequenos.

### Notas sobre o SQL

Se já correste uma versão anterior de `schema.sql` num projeto Supabase real, usa `supabase/migrations/0002_anamnese_utentes_update.sql` (idempotente, `add column if not exists`) em vez de recorrer ao `schema.sql`. Para projetos novos, `schema.sql` já inclui todas as colunas atualizadas.

## Próximos passos sugeridos

- Ecrã de autenticação (login por password ou magic link) usando `useAuth()`.
- Ligar `Anamnese`, `AppointmentForm` e `CalendarioAgendamento` às queries reais do Supabase (os pontos de integração já estão comentados em cada componente — atualmente usam estado local em memória).
- Vista semanal/diária no calendário (o mensal já está implementado).
- Gerar tipos Supabase a partir do schema real (`supabase gen types typescript --linked`) para substituir `src/supabase/database.types.ts`.
