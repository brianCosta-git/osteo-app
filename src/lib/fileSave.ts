// =====================================================================
// fileSave.ts
// -----------------------------------------------------------------------
// Guarda ficheiros diretamente no computador do utilizador, abrindo a
// janela nativa "Guardar como" do sistema operativo quando o browser
// suporta a File System Access API (Chrome/Edge). Nos browsers sem
// suporte (Firefox, Safari), recorre ao descarregamento automático
// padrão do browser para a pasta de Transferências.
// =====================================================================

interface FicheiroGravavel {
  write(dados: Blob): Promise<void>;
  close(): Promise<void>;
}

interface AtalhoFicheiroLocal {
  createWritable(): Promise<FicheiroGravavel>;
}

type FuncaoGuardarComo = (opcoes?: {
  suggestedName?: string;
  types?: { description: string; accept: Record<string, string[]> }[];
}) => Promise<AtalhoFicheiroLocal>;

declare global {
  interface Window {
    showSaveFilePicker?: FuncaoGuardarComo;
  }
}

export interface OpcoesGuardarLocal {
  mimeType?: string;
  /** Descrição do tipo de ficheiro mostrada no seletor nativo (ex: "Relatório de texto"). */
  descricaoTipo?: string;
}

/**
 * Guarda `conteudo` no computador do utilizador com o nome sugerido
 * `nomeSugerido`. Devolve `true` se o ficheiro foi gravado e `false` se
 * o utilizador cancelou a janela nativa "Guardar como".
 */
export async function guardarFicheiroLocal(
  nomeSugerido: string,
  conteudo: string | Blob,
  opcoes: OpcoesGuardarLocal = {}
): Promise<boolean> {
  const mimeType = opcoes.mimeType ?? "text/plain";
  const blob = conteudo instanceof Blob ? conteudo : new Blob([conteudo], { type: mimeType });

  if (typeof window !== "undefined" && window.showSaveFilePicker) {
    try {
      const extensao = nomeSugerido.includes(".") ? `.${nomeSugerido.split(".").pop()}` : "";
      const atalho = await window.showSaveFilePicker({
        suggestedName: nomeSugerido,
        types: extensao
          ? [{ description: opcoes.descricaoTipo ?? "Ficheiro", accept: { [mimeType]: [extensao] } }]
          : undefined,
      });
      const gravavel = await atalho.createWritable();
      await gravavel.write(blob);
      await gravavel.close();
      return true;
    } catch (erro) {
      // Utilizador fechou/cancelou a janela nativa — não é um erro a reportar.
      if (erro instanceof DOMException && erro.name === "AbortError") return false;
      throw erro;
    }
  }

  // Fallback (Firefox, Safari, ou contexto sem suporte à File System Access API):
  // descarrega automaticamente para a pasta de Transferências do sistema.
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeSugerido;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return true;
}

/** True se o browser atual suporta a janela nativa "Guardar como" (Chrome/Edge desktop). */
export function suportaGuardarComo(): boolean {
  return typeof window !== "undefined" && Boolean(window.showSaveFilePicker);
}
