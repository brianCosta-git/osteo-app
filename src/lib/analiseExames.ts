// =====================================================================
// analiseExames.ts
// -----------------------------------------------------------------------
// Analisa um exame (PDF de texto) inteiramente no browser — o ficheiro
// nunca sai do computador do terapeuta. Extrai o texto (pdfjs-dist),
// tenta identificar a secção de conclusão/impressão diagnóstica por
// padrões comuns em relatórios PT-PT, e explica termos médicos comuns
// através de um glossário local (ver src/data/glossarioMedico.ts).
//
// Nota importante: isto NÃO é um modelo de IA generativa — é extração
// de texto + correspondência com um dicionário fixo. Isso garante
// privacidade total e custo zero, mas o alcance está limitado aos
// termos do glossário. Para um resumo mais rico (ex: um LLM a
// interpretar achados fora do glossário), o caminho correto é criar
// uma função Supabase Edge que recebe o texto extraído e chama um LLM
// do lado do servidor — NUNCA expor uma chave de API de IA no browser.
// =====================================================================

import { GLOSSARIO_MEDICO } from "../data/glossarioMedico";

export interface TermoEncontrado {
  termo: string;
  explicacao: string;
}

export interface ResumoExame {
  /** Secção de conclusão/impressão identificada no texto, se alguma. */
  conclusao: string | null;
  /** Termos do glossário encontrados no texto, com a respetiva explicação simples. */
  termosEncontrados: TermoEncontrado[];
  /** Texto completo extraído do PDF (para consulta, não mostrado por defeito). */
  textoExtraido: string;
  /** Mensagem a mostrar ao terapeuta quando a análise não é possível/completa. */
  aviso?: string;
}

const PADROES_CONCLUSAO: RegExp[] = [
  /conclus[ãa]o\s*[:\-]\s*([\s\S]{10,700}?)(?:\n\s*\n|$)/i,
  /impress[ãa]o\s*(?:diagn[óo]stica)?\s*[:\-]\s*([\s\S]{10,700}?)(?:\n\s*\n|$)/i,
];

function identificarConclusao(texto: string): string | null {
  for (const padrao of PADROES_CONCLUSAO) {
    const resultado = padrao.exec(texto);
    const grupo = resultado?.[1]?.replace(/\s+/g, " ").trim();
    if (grupo) return grupo;
  }
  return null;
}

function identificarTermos(texto: string): TermoEncontrado[] {
  const textoNormalizado = texto.toLowerCase();
  return GLOSSARIO_MEDICO.filter((item) => textoNormalizado.includes(item.termo.toLowerCase())).map((item) => ({
    termo: item.termo,
    explicacao: item.explicacao,
  }));
}

/** Extrai o texto de um PDF, página a página, usando pdfjs-dist (carregado sob procura). */
async function extrairTextoPdf(ficheiro: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.mjs", import.meta.url).toString();

  const bytes = await ficheiro.arrayBuffer();
  const documento = await pdfjs.getDocument({ data: bytes }).promise;

  const paginas: string[] = [];
  for (let numero = 1; numero <= documento.numPages; numero++) {
    const pagina = await documento.getPage(numero);
    const conteudo = await pagina.getTextContent();
    const linha = conteudo.items.map((item) => ("str" in item ? item.str : "")).join(" ");
    paginas.push(linha);
  }
  return paginas.join("\n\n");
}

/**
 * Analisa um ficheiro de exame e devolve um resumo estruturado.
 * Só ficheiros PDF com texto (não digitalizações sem OCR) produzem
 * resultados — imagens ficam apenas anexadas, sem resumo automático.
 */
export async function analisarExame(ficheiro: File): Promise<ResumoExame> {
  if (ficheiro.type !== "application/pdf") {
    return {
      conclusao: null,
      termosEncontrados: [],
      textoExtraido: "",
      aviso: "A deteção automática só está disponível para ficheiros PDF, por agora. Esta imagem fica anexada, mas sem resumo automático.",
    };
  }

  const texto = await extrairTextoPdf(ficheiro);
  if (!texto.trim()) {
    return {
      conclusao: null,
      termosEncontrados: [],
      textoExtraido: "",
      aviso: "Não foi possível extrair texto deste PDF — pode ser uma digitalização em imagem, sem camada de texto.",
    };
  }

  return {
    conclusao: identificarConclusao(texto),
    termosEncontrados: identificarTermos(texto),
    textoExtraido: texto,
  };
}
