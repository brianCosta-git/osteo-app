// =====================================================================
// ResetPasswordScreen — mostrado quando useAuth().emRecuperacaoPassword
// é true (o utilizador chegou aqui a partir do link de recuperação
// enviado por email). Define a nova password com campo de confirmação
// e chama atualizarPassword() (Supabase auth.updateUser).
// =====================================================================

import { useState, type FormEvent } from "react";
import Logo from "../layout/Logo";

interface ResetPasswordScreenProps {
  onAtualizarPassword: (novaPassword: string) => Promise<void>;
  onConcluido: () => void;
}

export default function ResetPasswordScreen({ onAtualizarPassword, onConcluido }: ResetPasswordScreenProps) {
  const [password, setPassword] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [concluido, setConcluido] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (password.length < 6) {
      setErro("A nova password deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmacao) {
      setErro("As passwords não coincidem.");
      return;
    }

    setAGuardar(true);
    try {
      await onAtualizarPassword(password);
      setConcluido(true);
    } catch {
      setErro("Não foi possível atualizar a password. O link pode ter expirado — pede um novo.");
    } finally {
      setAGuardar(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm">
        <div className="flex justify-center">
          <Logo />
        </div>

        {concluido ? (
          <>
            <h1 className="mt-4 text-center text-lg font-semibold text-slate-900">Password atualizada</h1>
            <p className="mt-2 text-center text-sm text-slate-600">
              A tua password foi alterada com sucesso. Já podes continuar a usar a app.
            </p>
            <button
              type="button"
              onClick={onConcluido}
              className="mt-5 w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Continuar
            </button>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-center text-lg font-semibold text-slate-900">Definir nova password</h1>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="reset-password" className="block text-sm font-medium text-slate-700">
                  Nova palavra-passe
                </label>
                <input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="reset-confirmacao" className="block text-sm font-medium text-slate-700">
                  Confirmar nova palavra-passe
                </label>
                <input
                  id="reset-confirmacao"
                  type="password"
                  autoComplete="new-password"
                  value={confirmacao}
                  onChange={(e) => setConfirmacao(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="••••••••"
                />
              </div>

              {erro && <p className="text-sm text-red-600">{erro}</p>}

              <button
                type="submit"
                disabled={aGuardar}
                className="w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {aGuardar ? "A guardar…" : "Guardar nova password"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
