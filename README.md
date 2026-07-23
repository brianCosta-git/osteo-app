# Osteo-App

Aplicação web/mobile (PWA) para Osteopatas, Fisioterapeutas e Massagistas, com três módulos principais:

1. **Módulo Clínico** — Anamnese com mecanismo da lesão, boneco anatómico interativo compacto (frente + costas, zonas clinicamente diferenciadas por vista), intensidade/tipo/irradiação da dor, fatores de agravamento/alívio (todos com opção "Outro" de texto livre), secção de Tratamentos e Outros Cuidados partilhável por Email/WhatsApp, e geração automática de relatório clínico formal em Português de Portugal.
2. **Exames do Utente** — Upload de exames em PDF por paciente, com deteção automática da conclusão do relatório e explicação de termos técnicos comuns através de um glossário local — processamento 100% no browser, sem enviar ficheiros para nenhum servidor.
3. **Módulo de Gestão de Agendas** — Calendário mensal compacto com histórico de consultas por dia (contacto telefónico sempre visível), edição de consultas já marcadas, tipos de consulta totalmente personalizáveis (o terapeuta pode criar novos, ex: "Acupuntura") com duração padrão configurável, e criação rápida de utente sem sair do ecrã.

## Stack

- **Frontend:** React 19 (Vite) + TypeScript + Tailwind CSS, mobile/tablet-first.
- **Backend & Auth:** Supabase (PostgreSQL + Row Level Security).
- **Motor de relatórios:** TypeScript local, sem dependências externas (`src/lib/reportEngine.ts`).
- **Análise de exames:** `pdfjs-dist` (extração de texto no browser) + glossário médico local (`src/lib/analiseExames.ts`, `src/data/glossarioMedico.ts`) — não é IA generativa, é extração + correspondência com dicionário, 100% privado e sem custos.
- **Ficheiros locais:** File System Access API com fallback de download (`src/lib/fileSave.ts`) — "Guardar Anamnese" abre a janela nativa "Guardar como" (Chrome/Edge) ou descarrega para Transferências nos restantes browsers.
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
| 2. Schema Supabase (SQL + RLS) | `supabase/schema.sql`, `supabase/migrations/0002_*.sql` a `0005_*.sql` |
| 3. Motor de relatórios (PT-PT) | `src/lib/reportEngine.ts`, `src/types/clinical.ts` |
| 4. Ligação ao Supabase | `src/supabase/client.ts`, `src/supabase/{pacientes,consultas,anamneses}.ts`, `src/hooks/{useAuth,usePacientes,useConsultas}.ts` |
| 5. Anamnese (mecanismo da lesão + boneco frente/costas compacto) | `src/components/clinical/{Anamnese,BonecoAnatomico,RelatorioPreview}.tsx` |
| 6. Tratamentos e Outros Cuidados (Email/WhatsApp) | `src/components/clinical/TratamentosCuidados.tsx` |
| 7. Análise de exames (PDF + glossário médico) | `src/lib/analiseExames.ts`, `src/data/glossarioMedico.ts` |
| 8. Módulo "Exames do Utente" | `src/components/exames/{ExamesUtente,ResumoExameCard}.tsx` |
| 9. Agendamento + criação rápida de utente + edição | `src/components/scheduling/AppointmentForm.tsx` |
| 10. Calendário mensal compacto + histórico diário + contacto visível | `src/components/scheduling/CalendarioAgendamento.tsx` |
| 11. Tipos de consulta dinâmicos (criar/editar/remover) | `src/hooks/useConfiguracaoTipos.ts`, `src/components/scheduling/ConfiguracaoTipos.tsx` |
| 12. Guardar relatório localmente | `src/lib/fileSave.ts` |
| 13. PWA (manifest + service worker + ícones) | `vite.config.ts`, `public/icons/` |

### Notas sobre o boneco anatómico

`BonecoAnatomico.tsx` mostra duas silhuetas compactas lado a lado — **Frente** e **Costas** — junto da secção "Sintomas principais", no mesmo bloco horizontal (`sm:grid-cols-2`), para caber tudo sem scroll em ecrãs tablet+. As zonas comuns (cervical, ombro, cotovelo, punho, anca, joelho, tornozelo — cada uma esquerda/direita) aparecem nas duas vistas e partilham a seleção: marcar "cervical" numa acende o alfinete na outra também. Cada vista tem também zonas **clinicamente exclusivas**: a frente ganha peito, abdominal e quadricípite (esquerdo/direito); as costas ganham dorsal, lombar e cóccix. Os **nomes das zonas não aparecem no ecrã por defeito** — só surgem como chips na lista de resumo depois de clicadas. Clicar em qualquer outro ponto do boneco abre um campo de texto livre para descrever a zona manualmente.

Lateralidade é sempre do lado do **próprio paciente**: a vista de frente aparece "espelhada" em relação ao ecrã (convenção médica), a de costas não — as coordenadas das zonas comuns na vista de costas são o espelho horizontal das da vista de frente.

### Notas sobre a análise de exames

`analisarExame()` extrai o texto de um PDF com `pdfjs-dist` (carregado sob procura — não entra no bundle principal nem no pré-cache do service worker, só é transferido quando se analisa o primeiro exame), tenta identificar a secção "Conclusão"/"Impressão" por padrões comuns em relatórios PT-PT, e explica termos médicos através do glossário em `src/data/glossarioMedico.ts` (~35 termos). **Não é um modelo de IA generativa** — é extração de texto + correspondência com um dicionário fixo, o que garante que os exames nunca saem do computador do terapeuta (sem custos de API, sem dependência de rede), mas o alcance está limitado aos termos do glossário e a PDFs com texto (digitalizações em imagem sem OCR não são suportadas). Para um resumo mais rico com um LLM real, o caminho correto é criar uma função Supabase Edge que recebe o texto já extraído e chama a API do lado do servidor — nunca expor uma chave de API de IA no browser.

### Notas sobre tipos de consulta dinâmicos

`useConfiguracaoTipos()` gere o catálogo completo (não só durações): os 4 tipos base (Primeira Consulta, Manutenção, Osteopatia, Massagem) mais quaisquer tipos personalizados criados na área "⚙ Tipos de consulta" do calendário. Só existe **uma instância do hook**, em `CalendarioAgendamento.tsx`, passada por props a `AppointmentForm` e `ConfiguracaoTipos` — evita duas cópias do catálogo dessincronizadas entre si. Ao nível da base de dados, `tipo_consulta` deixou de ser um `enum` fixo e passou a `text` com FK para `tipos_consulta.tipo` (ver migração `0005`), precisamente para suportar tipos criados livremente pelo terapeuta.

### Notas sobre "Guardar no computador"

`window.showSaveFilePicker` (janela nativa "Guardar como") só existe em Chrome/Edge desktop. Em Firefox, Safari ou browsers sem suporte, `guardarFicheiroLocal()` recorre automaticamente a um download normal para a pasta de Transferências — a funcionalidade nunca falha, só muda a forma como o ficheiro chega ao disco.

### Notas sobre editar consultas

Clicar em qualquer consulta na lista do dia (em `CalendarioAgendamento.tsx`) abre o mesmo `AppointmentForm` em modo de edição (`consultaParaEditar`), pré-preenchido e com o botão "Guardar Alterações". Também é possível reatribuir a consulta a outro utente existente através do seletor "Utente existente".

### Notas sobre o SQL

Se já correste uma versão anterior de `schema.sql` num projeto Supabase real, aplica as migrações incrementais por ordem: `0002` → `0003` → `0004` → `0005_lesao_tipos_dinamicos.sql` (esta última converte `tipo_consulta` de enum para texto — revê antes de correr num projeto com dados reais). Para projetos novos, `schema.sql` já inclui tudo atualizado — não precisas de correr as migrações à parte.

## Próximos passos sugeridos

- Ecrã de autenticação (login por password ou magic link) usando `useAuth()`.
- Ligar `Anamnese`, `AppointmentForm`, `CalendarioAgendamento` e `ExamesUtente` às queries reais do Supabase (os pontos de integração já estão comentados em cada componente — atualmente usam estado local em memória/localStorage).
- Guardar os exames e os resumos gerados no Supabase Storage/tabela (hoje ficam só em memória durante a sessão).
- Vista semanal/diária no calendário (o mensal já está implementado).
- Função Supabase Edge com um LLM real para um resumo de exames mais rico do que o glossário local permite.
- Gerar tipos Supabase a partir do schema real (`supabase gen types typescript --linked`) para substituir `src/supabase/database.types.ts`.
