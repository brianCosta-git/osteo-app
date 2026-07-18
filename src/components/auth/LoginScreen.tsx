// =====================================================================
// LoginScreen — email pessoal + password, com link "Esqueci-me da
// password" que abre o ForgotPasswordModal. Logótipo Sched centrado no
// topo, consistente com o AppHeader do resto da app.
// =====================================================================

import { useState, type FormEvent } from "react";
import Logo from "../layout/Logo";
import ForgotPasswordModal from "./ForgotPasswordModal";

interface LoginScreenProps {
  onEntrar: (email: string, password: string) => Promise<void>;
  onPedirRecuperacao: (email: string) => Promise<void>;
}

export default function LoginScreen({ onEntrar, onPedirRecuperacao }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aEntrar, setAEntrar] = useState(false);
  const [mostrarRecuperacao, setMostrarRecuperacao] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErro("Insere um email válido.");
      return;
    }
    if (password.length < 6) {
      setErro("A password deve ter pelo menos 6 caracteres.");
      return;
    }

    setAEntrar(true);
    try {
      await onEntrar(email, password);
    } catch {
      setErro("Email ou password incorretos.");
    } finally {
      setAEntrar(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm">
        <div className="flex justify-center">
          <Logo />
        </div>

        <h1 className="mt-4 text-center text-lg font-semibold text-slate-900">Entrar</h1>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
              Email pessoal
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="nome@exemplo.com"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
              Palavra-passe
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="••••••••"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <button
            type="submit"
            disabled={aEntrar}
            className="w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {aEntrar ? "A entrar…" : "Entrar"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMostrarRecuperacao(true)}
          className="mt-4 w-full text-center text-sm font-medium text-brand-700 hover:underline"
        >
          Esqueci-me da password
        </button>
      </div>

      {mostrarRecuperacao && (
        <ForgotPasswordModal
          onPedirRecuperacao={onPedirRecuperacao}
          onFechar={() => setMostrarRecuperacao(false)}
        />
      )}
    </div>
  );
}
