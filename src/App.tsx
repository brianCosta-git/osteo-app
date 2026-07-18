// =====================================================================
// App.tsx — porta de entrada autenticada (login / recuperação / app) +
// demo dos três módulos (ver src/supabase/client.ts + .env.local.example
// para ligar dados reais aos módulos em si).
// =====================================================================

import { useState } from "react";
import Anamnese from "./components/clinical/Anamnese";
import ExamesUtente from "./components/exames/ExamesUtente";
import CalendarioAgendamento from "./components/scheduling/CalendarioAgendamento";
import AppHeader from "./components/layout/AppHeader";
import Logo from "./components/layout/Logo";
import LoginScreen from "./components/auth/LoginScreen";
import ResetPasswordScreen from "./components/auth/ResetPasswordScreen";
import Definicoes from "./components/settings/Definicoes";
import { useAuth } from "./hooks/useAuth";
import type { Anamnese as AnamneseData } from "./types/clinical";

type Modulo = "clinico" | "exames" | "agenda";

function App() {
  const {
    user,
    carregando,
    emRecuperacaoPassword,
    entrarComPassword,
    pedirRecuperacaoPassword,
    atualizarPassword,
    sair,
  } = useAuth();

  const [modulo, setModulo] = useState<Modulo>("clinico");
  const [mostrarDefinicoes, setMostrarDefinicoes] = useState(false);

  if (carregando) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-100">
        <Logo />
      </div>
    );
  }

  if (emRecuperacaoPassword) {
    return (
      <ResetPasswordScreen
        onAtualizarPassword={atualizarPassword}
        onConcluido={() => window.location.reload()}
      />
    );
  }

  if (!user) {
    return <LoginScreen onEntrar={entrarComPassword} onPedirRecuperacao={pedirRecuperacaoPassword} />;
  }

  if (mostrarDefinicoes) {
    return (
      <div className="min-h-svh bg-slate-100">
        <AppHeader userEmail={user.email} onOpenSettings={() => setMostrarDefinicoes(false)} onSignOut={sair} />
        <Definicoes
          userEmail={user.email ?? ""}
          onPedirAlteracaoPassword={pedirRecuperacaoPassword}
          onVoltar={() => setMostrarDefinicoes(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-slate-100">
      <AppHeader
        userEmail={user.email}
        onOpenSettings={() => setMostrarDefinicoes(true)}
        onSignOut={sair}
        nav={
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm">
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
              onClick={() => setModulo("exames")}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                modulo === "exames" ? "bg-white text-teal-700 shadow-sm" : "text-slate-500"
              }`}
            >
              Exames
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
          </div>
        }
      />

      <main className="px-4 py-6">
        {modulo === "clinico" && (
          <Anamnese
            pacienteId="demo-1"
            consultaId="demo-consulta-1"
            nomePaciente="Ana Silva"
            emailPaciente="ana.silva@example.com"
            telefonePaciente="912345678"
            onGuardar={(dados: AnamneseData, relatorio: string) => {
              // Em produção: guardarAnamnese(user.id, dados, relatorio) — ver src/supabase/anamneses.ts
              console.log("Anamnese guardada:", dados, relatorio);
            }}
          />
        )}
        {modulo === "exames" && <ExamesUtente />}
        {modulo === "agenda" && <CalendarioAgendamento />}
      </main>
    </div>
  );
}

export default App;
