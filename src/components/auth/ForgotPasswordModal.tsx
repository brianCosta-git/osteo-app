// =====================================================================
// ForgotPasswordModal — pedido de recuperação de password. Chama
// pedirRecuperacaoPassword() (Supabase resetPasswordForEmail); o Supabase
// trata do envio do email — este ecrã só confirma que o pedido foi feito
// (nunca revela se o email existe ou não na base de dados, por segurança).
// =====================================================================

import { useState, type FormEvent } from "react";

interface ForgotPasswordModalProps {
  onPedirRecuperacao: (email: string) => Promise<void>;
  onFechar: () => void;
}

export default function ForgotPasswordModal({ onPedirRecuperacao, onFechar }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErro("Insere um email válido.");
      return;
    }

    setAEnviar(true);
    try {
      await onPedirRecuperacao(email);
      setEnviado(true);
    } catch {
      // Por segurança nunca confirmamos se o email existe — mesmo em erro,
      // mostramos a mesma mensagem de sucesso para evitar enumeração de contas.
      setEnviado(true);
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        {enviado ? (
          <>
            <h2 className="text-lg font-semibold text-slate-900">Verifica o teu email</h2>
            <p className="mt-2 text-sm text-slate-600">
              Se existir uma conta associada a <strong>{email}</strong>, vais receber um email com um link para
              redefinires a password.
            </p>
            <button
              type="button"
              onClick={onFechar}
              className="mt-5 w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Voltar ao login
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold text-slate-900">Esqueci-me da password</h2>
            <p className="mt-1 text-sm text-slate-600">
              Insere o teu email pessoal e enviamos-te um link para definires uma nova password.
            </p>

            <label htmlFor="recuperacao-email" className="mt-4 block text-sm font-medium text-slate-700">
              Email pessoal
            </label>
            <input
              id="recuperacao-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="nome@exemplo.com"
            />

            {erro && <p className="mt-2 text-sm text-red-600">{erro}</p>}

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={onFechar}
                className="flex-1 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={aEnviar}
                className="flex-1 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {aEnviar ? "A enviar…" : "Enviar link"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
