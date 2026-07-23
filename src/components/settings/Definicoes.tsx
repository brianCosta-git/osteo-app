// =====================================================================
// Definicoes — página de Configurações. Secção "Alterar Password":
// o utilizador autenticado insere a nova password (com confirmação) e,
// para aplicar a alteração de forma segura, o Supabase envia um email de
// confirmação para o email pessoal — só depois de clicar no link (que
// leva ao ResetPasswordScreen já existente no fluxo de login) é que a
// nova password fica ativa. Ver nota no README sobre porque a password
// tem de ser reintroduzida nesse passo (nunca fica guardada em texto
// simples à espera de confirmação).
// =====================================================================

import { useState, type FormEvent } from "react";

interface DefinicoesProps {
  userEmail: string;
  onPedirAlteracaoPassword: (email: string) => Promise<void>;
  onVoltar: () => void;
}

export default function Definicoes({ userEmail, onPedirAlteracaoPassword, onVoltar }: DefinicoesProps) {
  const [password, setPassword] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);
  const [emailEnviado, setEmailEnviado] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setEmailEnviado(false);

    if (password.length < 6) {
      setErro("A nova password deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmacao) {
      setErro("As passwords não coincidem.");
      return;
    }

    setAEnviar(true);
    try {
      await onPedirAlteracaoPassword(userEmail);
      setEmailEnviado(true);
      setPassword("");
      setConfirmacao("");
    } catch {
      setErro("Não foi possível enviar o email de confirmação. Tenta novamente.");
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <button type="button" onClick={onVoltar} className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← Voltar
      </button>

      <h1 className="mt-3 text-xl font-semibold text-slate-900">Definições</h1>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">Alterar password</h2>
        <p className="mt-1 text-sm text-slate-500">
          Conta: <span className="font-medium text-slate-700">{userEmail}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="def-password" className="block text-sm font-medium text-slate-700">
              Nova palavra-passe
            </label>
            <input
              id="def-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label htmlFor="def-confirmacao" className="block text-sm font-medium text-slate-700">
              Confirmação da palavra-passe
            </label>
            <input
              id="def-confirmacao"
              type="password"
              autoComplete="new-password"
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="••••••••"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}
          {emailEnviado && (
            <p className="text-sm text-brand-700">
              Enviámos um email de confirmação para <strong>{userEmail}</strong>. Abre o link e volta a definir a
              nova password para a aplicares em definitivo.
            </p>
          )}

          <button
            type="submit"
            disabled={aEnviar}
            className="w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
          >
            {aEnviar ? "A enviar…" : "Enviar email de confirmação"}
          </button>
        </form>
      </section>
    </div>
  );
}
