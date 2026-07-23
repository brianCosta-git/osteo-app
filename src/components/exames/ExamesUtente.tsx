// =====================================================================
// ExamesUtente.tsx
// -----------------------------------------------------------------------
// Módulo "Exames do Utente": upload de exames (PDF/imagem) por
// utente, com deteção automática de conclusões e explicação de
// termos técnicos (ver src/lib/analiseExames.ts). Todo o processamento
// corre no browser — os ficheiros nunca são enviados para um servidor.
// =====================================================================

import { useRef, useState } from "react";
import { analisarExame } from "../../lib/analiseExames";
import type { PacienteOption } from "../scheduling/AppointmentForm";
import type { ExameUtente } from "../../types/exames";
import ResumoExameCard from "./ResumoExameCard";

export interface ExamesUtenteProps {
  /** Lista de pacientes do terapeuta (para o seletor). Tem um valor de demonstração por omissão. */
  pacientes?: PacienteOption[];
}

const PACIENTES_DEMO: PacienteOption[] = [
  { id: "demo-1", nome: "Ana Silva" },
  { id: "demo-2", nome: "João Pereira" },
  { id: "demo-3", nome: "Marta Costa" },
];

function formatarTamanho(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ExamesUtente({ pacientes = PACIENTES_DEMO }: ExamesUtenteProps) {
  const [pacienteId, setPacienteId] = useState<string>(pacientes[0]?.id ?? "");
  const [examesPorPaciente, setExamesPorPaciente] = useState<Record<string, ExameUtente[]>>({});
  const [arrastando, setArrastando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const exames = examesPorPaciente[pacienteId] ?? [];

  function atualizarExame(id: string, patch: Partial<ExameUtente>) {
    setExamesPorPaciente((atual) => ({
      ...atual,
      [pacienteId]: (atual[pacienteId] ?? []).map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }

  async function adicionarFicheiros(lista: FileList | null) {
    if (!lista || lista.length === 0) return;

    for (const ficheiro of Array.from(lista)) {
      const id = crypto.randomUUID();
      const novo: ExameUtente = {
        id,
        pacienteId,
        nomeFicheiro: ficheiro.name,
        tamanho: ficheiro.size,
        tipoMime: ficheiro.type,
        criadoEm: new Date().toISOString(),
        previewUrl: ficheiro.type.startsWith("image/") ? URL.createObjectURL(ficheiro) : undefined,
        aAnalisar: true,
      };

      setExamesPorPaciente((atual) => ({ ...atual, [pacienteId]: [...(atual[pacienteId] ?? []), novo] }));

      try {
        const resumo = await analisarExame(ficheiro);
        atualizarExame(id, { resumo, aAnalisar: false });
      } catch {
        atualizarExame(id, {
          aAnalisar: false,
          resumo: {
            conclusao: null,
            termosEncontrados: [],
            textoExtraido: "",
            aviso: "Não foi possível processar este ficheiro.",
          },
        });
      }
    }
  }

  function removerExame(id: string) {
    const alvo = exames.find((e) => e.id === id);
    if (alvo?.previewUrl) URL.revokeObjectURL(alvo.previewUrl);
    setExamesPorPaciente((atual) => ({ ...atual, [pacienteId]: (atual[pacienteId] ?? []).filter((e) => e.id !== id) }));
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Exames do Utente</h2>
        <p className="mb-4 text-sm text-slate-500">
          Upload de exames em PDF — a app deteta automaticamente a conclusão do relatório e explica termos técnicos
          comuns. Processamento local: os ficheiros nunca saem do teu computador.
        </p>

        <label htmlFor="paciente-exames" className="mb-1.5 block text-sm font-medium text-slate-700">
          Utente
        </label>
        <select
          id="paciente-exames"
          value={pacienteId}
          onChange={(e) => setPacienteId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          {pacientes.length === 0 && <option value="">Sem utentes registados</option>}
          {pacientes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastando(false);
            void adicionarFicheiros(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={`cursor-pointer rounded-xl border border-dashed px-4 py-6 text-center text-sm transition ${
            arrastando
              ? "border-teal-500 bg-teal-50 text-teal-700"
              : "border-slate-300 text-slate-400 hover:border-teal-400 hover:text-teal-600"
          }`}
        >
          Arraste um exame para aqui, ou toque para escolher (PDF ou imagem)
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void adicionarFicheiros(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {exames.length === 0 ? (
          <p className="mt-3 text-center text-xs text-slate-400">Ainda sem exames anexados para este utente.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {exames.map((e) => (
              <li key={e.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex items-center gap-3">
                  {e.previewUrl ? (
                    <img src={e.previewUrl} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-slate-200 text-[10px] font-semibold text-slate-500">
                      PDF
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{e.nomeFicheiro}</p>
                    <p className="text-xs text-slate-400">{formatarTamanho(e.tamanho)}</p>
                  </div>
                  {e.aAnalisar && <span className="shrink-0 text-xs font-medium text-teal-600">A analisar…</span>}
                  <button
                    type="button"
                    onClick={() => removerExame(e.id)}
                    aria-label={`Remover ${e.nomeFicheiro}`}
                    className="shrink-0 px-1 text-lg leading-none text-slate-300 hover:text-red-500"
                  >
                    ×
                  </button>
                </div>

                {e.resumo && <ResumoExameCard resumo={e.resumo} />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
