# Passo 1 — Repositório Git & Estrutura de Pastas

## 1.1 Comandos de inicialização

```bash
# Criar a pasta do projeto (se ainda não existir) e entrar nela
mkdir osteo-app && cd osteo-app

# Inicializar o projeto Vite + React + TypeScript
npm create vite@latest . -- --template react-ts

# Instalar dependências base
npm install
npm install @supabase/supabase-js
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Inicializar o repositório Git
git init
git branch -M main

# Primeiro commit
git add .
git commit -m "chore: estrutura inicial do projeto (Vite + React + TS + Tailwind)"

# Ligar ao repositório remoto no GitHub (criar o repo vazio no GitHub primeiro)
git remote add origin https://github.com/<utilizador>/osteo-app.git
git push -u origin main
```

### Fluxo de trabalho sugerido (branches)

```bash
git checkout -b feature/modulo-clinico
# ... trabalho ...
git add .
git commit -m "feat(clinico): motor de relatorio do teste de carga"
git push -u origin feature/modulo-clinico
# Abrir Pull Request para main
```

## 1.2 `.gitignore`

Ficheiro `.gitignore` incluído na raiz do projeto (ver `osteo-app/.gitignore`). Cobre Node/Vite, variáveis de ambiente (chaves Supabase) e ficheiros de IDE/OS.

## 1.3 Estrutura de pastas sugerida

```
osteo-app/
├── .gitignore
├── README.md
├── package.json
├── tailwind.config.ts
├── vite.config.ts
├── tsconfig.json
├── docs/
│   └── PASSO1-GIT-ESTRUTURA.md
├── supabase/
│   ├── schema.sql              # Script SQL completo (Passo 2)
│   └── migrations/             # Migrações incrementais futuras
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                # Diretivas Tailwind
    ├── types/
    │   ├── clinical.ts          # Tipos do Teste de Carga / Anamnese
    │   └── scheduling.ts        # Tipos de consultas/agendamento
    ├── lib/
    │   └── reportEngine.ts      # Motor de geração de relatórios PT-PT (Passo 3)
    ├── supabase/
    │   ├── client.ts            # Inicialização do cliente Supabase
    │   ├── pacientes.ts         # Queries de pacientes
    │   ├── consultas.ts         # Queries de consultas/agendamento
    │   └── anamneses.ts         # Queries do teste de carga
    ├── hooks/
    │   ├── useAuth.ts
    │   ├── usePacientes.ts
    │   └── useConsultas.ts
    ├── data/
    │   └── tiposConsulta.ts     # Catálogo de tipologias e duração padrão
    └── components/
        ├── ui/                  # Botões, inputs, cartões genéricos
        ├── clinical/
        │   ├── AnamneseExpressForm.tsx
        │   ├── TesteCargaSelector.tsx
        │   └── RelatorioPreview.tsx
        └── scheduling/
            └── AppointmentForm.tsx   # Componente do Passo 4
```

**Nota:** as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` devem ficar num ficheiro `.env.local` (nunca commitado — já coberto pelo `.gitignore`).
