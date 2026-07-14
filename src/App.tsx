// =====================================================================
// App.tsx — demo dos dois módulos (sem ligação ao Supabase; ver
// src/supabase/client.ts + .env.local.example para ligar dados reais).
// =====================================================================

import { useState } from "react";
import Anamnese from "./components/clinical/Anamnese";
import CalendarioAgendamento from "./components/scheduling/CalendarioAgendamento";
import type { Anamnese as AnamneseData } from "./types/clinical";

type Modulo = "clinico" | "agenda";

function App() {
  const [modulo, setModulo] = useState<Modulo>("clinico");

  return (
    <div className="min-h-svh bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <h1 className="text-base font-semibold text-slate-900">Osteo-App</h1>
          <nav className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm">
            <button
              type="button"
              onClick={() => setModulo("clinico")}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                modulo === "clinico" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"
              }`}
            >
              Módulo Clínico
            </button>
            <button
              type="button"
              onClick={() => setModulo("agenda")}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                modulo === "agenda" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"
              }`}
            >
              Agenda
            </button>
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        {modulo === "clinico" ? (
          <Anamnese
            pacienteId="demo-1"
            consultaId="demo-consulta-1"
            nomePaciente="Ana Silva"
            onGuardar={(dados: AnamneseData, relatorio: string) => {
              // Em produção: guardarAnamnese(user.id, dados, relatorio) — ver src/supabase/anamneses.ts
              console.log("Anamnese guardada:", dados, relatorio);
            }}
          />
        ) : (
          <CalendarioAgendamento />
        )}
      </main>
    </div>
  );
}

export default App;
