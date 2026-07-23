// =====================================================================
// TratamentosCuidados.tsx
// -----------------------------------------------------------------------
// Recomendações, exercícios ou notas de tratamento a partilhar com o
// utente — diretamente por Email (mailto:) ou WhatsApp
// (api.whatsapp.com/send). O texto fica também gravado na Anamnese
// (ver campo `notasTratamento` em src/types/clinical.ts).
// =====================================================================

export interface TratamentosCuidadosProps {
  value: string;
  onChange: (value: string) => void;
  nomePaciente?: string;
  emailPaciente?: string;
  telefonePaciente?: string;
}

/**
 * Normaliza um contacto telefónico português para o formato internacional
 * que a API do WhatsApp espera (só dígitos, com indicativo de país).
 * Assume Portugal (+351) quando o número tem o formato local de 9 dígitos.
 */
function paraNumeroWhatsapp(telefone?: string): string | undefined {
  const digitos = telefone?.replace(/\D/g, "");
  if (!digitos) return undefined;
  if (digitos.length === 9) return `351${digitos}`;
  return digitos;
}

export default function TratamentosCuidados({
  value,
  onChange,
  nomePaciente,
  emailPaciente,
  telefonePaciente,
}: TratamentosCuidadosProps) {
  const podeEnviar = value.trim().length > 0;
  const numeroWhatsapp = paraNumeroWhatsapp(telefonePaciente);

  const assunto = `Recomendações de tratamento${nomePaciente ? ` — ${nomePaciente}` : ""}`;
  const hrefEmail =
    podeEnviar && emailPaciente
      ? `mailto:${encodeURIComponent(emailPaciente)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(value.trim())}`
      : undefined;
  const hrefWhatsapp =
    podeEnviar && numeroWhatsapp
      ? `https://api.whatsapp.com/send?phone=${numeroWhatsapp}&text=${encodeURIComponent(value.trim())}`
      : undefined;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-1 text-sm font-semibold text-slate-700">Tratamentos e Outros Cuidados</h3>
      <p className="mb-3 text-xs text-slate-500">Recomendações, exercícios ou notas de tratamento para o utente.</p>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Ex: Aplicar calor local 15 min, 2x/dia. Alongamento de isquiotibiais antes de dormir..."
        className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a
          href={hrefEmail}
          onClick={(e) => {
            if (!hrefEmail) e.preventDefault();
          }}
          aria-disabled={!hrefEmail}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
            hrefEmail
              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
              : "cursor-not-allowed bg-slate-50 text-slate-300"
          }`}
        >
          ✉ Enviar por Email
        </a>
        <a
          href={hrefWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!hrefWhatsapp) e.preventDefault();
          }}
          aria-disabled={!hrefWhatsapp}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
            hrefWhatsapp
              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              : "cursor-not-allowed bg-slate-50 text-slate-300"
          }`}
        >
          ⬤ Enviar por WhatsApp
        </a>
      </div>

      {podeEnviar && !emailPaciente && !numeroWhatsapp && (
        <p className="mt-2 text-xs text-slate-400">
          Sem email ou contacto telefónico do utente registado — os botões de envio ficam desativados.
        </p>
      )}
    </div>
  );
}
