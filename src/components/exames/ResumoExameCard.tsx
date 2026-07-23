// =====================================================================
// ResumoExameCard.tsx
// -----------------------------------------------------------------------
// Mostra o resumo estruturado de um exame: conclusão/impressão
// identificada no relatório + explicação simples dos termos técnicos
// encontrados (ver src/lib/analiseExames.ts).
// =====================================================================

import type { ResumoExame } from "../../lib/analiseExames";

export interface ResumoExameCardProps {
  resumo: ResumoExame;
}

export default function ResumoExameCard({ resumo }: ResumoExameCardProps) {
  const semNada = !resumo.conclusao && resumo.termosEncontrados.length === 0 && !resumo.aviso;

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
      {resumo.aviso && <p className="text-xs text-amber-600">{resumo.aviso}</p>}

      {resumo.conclusao && (
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-500">Dados principais / conclusão identificada</p>
          <p className="whitespace-pre-wrap text-sm text-slate-700">{resumo.conclusao}</p>
        </div>
      )}

      {resumo.termosEncontrados.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-500">Termos técnicos explicados</p>
          <ul className="space-y-1.5">
            {resumo.termosEncontrados.map((t) => (
              <li key={t.termo} className="text-sm">
                <span className="font-medium capitalize text-teal-700">{t.termo}</span>
                <span className="text-slate-600"> — {t.explicacao}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {semNada && (
        <p className="text-xs text-slate-400">
          Não foram identificados termos do glossário nem uma secção de conclusão neste documento.
        </p>
      )}
    </div>
  );
}
