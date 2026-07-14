// =====================================================================
// RelatorioPreview.tsx
// -----------------------------------------------------------------------
// Mostra o relatório clínico já gerado (gerarRelatorioClinico) e permite
// copiar o texto para a área de transferência.
// =====================================================================

import { useState } from "react";

export interface RelatorioPreviewProps {
  relatorio: string;
}

export default function RelatorioPreview({ relatorio }: RelatorioPreviewProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(relatorio);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Relatório gerado</h3>
        <button
          type="button"
          onClick={copiar}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
        >
          {copiado ? "Copiado ✓" : "Copiar"}
        </button>
      </div>
      <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">{relatorio}</pre>
    </div>
  );
}
