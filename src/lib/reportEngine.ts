// =====================================================================
// Motor de Relatórios Clínicos (PT-PT)
// -----------------------------------------------------------------------
// Converte os dados simples do "Teste de Carga" (cliques rápidos) num
// relatório clínico formal, em Português de Portugal, com terminologia
// médica/osteopática. Corre 100% no cliente (sem chamadas externas).
// =====================================================================

import type {
  AnamneseExpress,
  GrauLimitacao,
  RegiaoCorporal,
  TesteCargaRegiao,
  TipoRestricao,
} from "../types/clinical";

// ---------------------------------------------------------------------
// 1. Dicionários de terminologia
// ---------------------------------------------------------------------

/** Nome clínico da região, usado em frases descritivas ("a coluna lombar"). */
const NOME_REGIAO: Record<RegiaoCorporal, string> = {
  cervical: "coluna cervical",
  dorsal: "coluna dorsal",
  lombar: "coluna lombar",
  membro_superior_direito: "membro superior direito",
  membro_superior_esquerdo: "membro superior esquerdo",
  membro_inferior_direito: "membro inferior direito",
  membro_inferior_esquerdo: "membro inferior esquerdo",
};

/** Substantivo "-algia" para regiões da coluna (usado quando há dor associada). */
const ALGIA_REGIAO: Partial<Record<RegiaoCorporal, string>> = {
  cervical: "cervicalgia",
  dorsal: "dorsalgia",
  lombar: "lombalgia",
};

/** Adjetivo clínico correspondente ao grau de limitação. */
const ADJETIVO_GRAU: Record<GrauLimitacao, string> = {
  sem: "sem limitação funcional relevante",
  ligeira: "com ligeira limitação funcional",
  moderada: "com moderada limitação funcional",
  severa: "com limitação funcional severa",
};

/** Terminologia formal para cada tipo de restrição identificado. */
const TERMO_RESTRICAO: Record<TipoRestricao, string> = {
  articular: "disfunção biomecânica segmentar",
  muscular: "hipertonia compensatória",
  fascial: "restrição de mobilidade fascial",
  neural: "componente de tensão neural adaptativa",
  mista: "padrão disfuncional misto (articular, muscular e fascial)",
};

// ---------------------------------------------------------------------
// 2. Helpers
// ---------------------------------------------------------------------

/** Classifica a intensidade da dor (0-10) em descritor clínico. */
function classificarEscalaDor(escala: number): string {
  if (escala <= 0) return "ausência de dor referida";
  if (escala <= 2) return "dor de intensidade ligeira";
  if (escala <= 5) return "dor de intensidade moderada";
  if (escala <= 8) return "dor de intensidade intensa";
  return "dor de intensidade muito intensa/incapacitante";
}

/** Junta uma lista de termos em português com vírgulas e "e" antes do último. */
function juntarComE(termos: string[]): string {
  if (termos.length === 0) return "";
  if (termos.length === 1) return termos[0];
  return `${termos.slice(0, -1).join(", ")} e ${termos[termos.length - 1]}`;
}

/**
 * Gera a frase clínica para uma única região testada.
 * Exemplo: região "lombar", grau "moderada", restrições ["articular","muscular"]
 *  -> "Ao nível da coluna lombar, identifica-se lombalgia mecânica com moderada
 *      limitação funcional, associada a disfunção biomecânica segmentar e
 *      hipertonia compensatória."
 */
function gerarFraseRegiao(item: TesteCargaRegiao): string | null {
  if (item.grau === "sem" && item.tiposRestricao.length === 0) {
    return `Ao nível ${prep(item)}, não se identificam alterações relevantes ao Teste de Carga.`;
  }

  const nomeRegiao = NOME_REGIAO[item.regiao];
  const algia = ALGIA_REGIAO[item.regiao];
  const ladoTexto = item.lado && item.lado !== "bilateral" ? ` ${item.lado}` : "";

  const termosRestricao = item.tiposRestricao.map((t) => TERMO_RESTRICAO[t]);
  const restricaoTexto = termosRestricao.length > 0
    ? `, associada a ${juntarComE(termosRestricao)}`
    : "";

  if (algia) {
    // Regiões da coluna: usa nomenclatura "-algia mecânica"
    return `Ao nível da ${nomeRegiao}, identifica-se ${algia} mecânica ${ADJETIVO_GRAU[item.grau]}${restricaoTexto}.`;
  }

  // Membros: frase genérica com lateralidade
  return `Ao nível do ${nomeRegiao}${ladoTexto}, observa-se quadro ${ADJETIVO_GRAU[item.grau]}${restricaoTexto}.`;
}

/** Preposição + nome de região para frases sem alterações. */
function prep(item: TesteCargaRegiao): string {
  const nome = NOME_REGIAO[item.regiao];
  return nome.startsWith("membro") ? `do ${nome}` : `da ${nome}`;
}

// ---------------------------------------------------------------------
// 3. Função principal — exportada
// ---------------------------------------------------------------------

export interface OpcoesRelatorio {
  /** Nome do paciente, se se pretender incluir no cabeçalho. */
  nomePaciente?: string;
  /** Data da avaliação (ISO ou já formatada); default: data atual. */
  data?: string;
}

/**
 * Recebe os dados rápidos do Teste de Carga (+ Anamnese Express) e
 * devolve um relatório clínico formal, em PT-PT, pronto a inserir
 * no processo do paciente ou a exportar para PDF.
 */
export function gerarRelatorioClinico(
  dados: AnamneseExpress,
  opcoes: OpcoesRelatorio = {}
): string {
  const dataRelatorio =
    opcoes.data ?? new Date().toLocaleDateString("pt-PT", { year: "numeric", month: "long", day: "numeric" });

  const linhas: string[] = [];

  linhas.push("RELATÓRIO DE AVALIAÇÃO CLÍNICA — TESTE DE CARGA");
  if (opcoes.nomePaciente) linhas.push(`Paciente: ${opcoes.nomePaciente}`);
  linhas.push(`Data da avaliação: ${dataRelatorio}`);
  linhas.push("");

  // Queixa principal
  if (dados.sintomasPrincipais.length > 0) {
    linhas.push(
      `Queixa principal: o paciente refere ${juntarComE(dados.sintomasPrincipais.map((s) => s.toLowerCase()))}.`
    );
  }

  // Escala de dor
  linhas.push(
    `Escala de dor (EVA): ${dados.escalaDor}/10 — ${classificarEscalaDor(dados.escalaDor)}.`
  );
  linhas.push("");

  // Achados do Teste de Carga
  linhas.push("Achados do Teste de Carga:");
  const frasesRegioes = dados.regioesTeste
    .map(gerarFraseRegiao)
    .filter((f): f is string => Boolean(f));

  if (frasesRegioes.length === 0) {
    linhas.push("Sem registo de alterações nas regiões avaliadas.");
  } else {
    frasesRegioes.forEach((frase) => linhas.push(`- ${frase}`));
  }
  linhas.push("");

  // Observações adicionais
  if (dados.observacoes?.trim()) {
    linhas.push(`Observações adicionais: ${dados.observacoes.trim()}`);
    linhas.push("");
  }

  // Impressão clínica global (resumo automático)
  const regioesAlteradas = dados.regioesTeste.filter((r) => r.grau !== "sem");
  if (regioesAlteradas.length > 0) {
    const nomesRegioes = juntarComE(regioesAlteradas.map((r) => NOME_REGIAO[r.regiao]));
    linhas.push(
      `Impressão clínica: quadro disfuncional compatível com os achados objetivados em ${nomesRegioes}, ` +
        `compatível com a sintomatologia referida. Recomenda-se plano de intervenção manual dirigido às ` +
        `regiões identificadas, com reavaliação da escala de dor e da amplitude funcional em consulta subsequente.`
    );
  } else {
    linhas.push(
      "Impressão clínica: Teste de Carga sem alterações funcionais relevantes nas regiões avaliadas."
    );
  }

  return linhas.join("\n");
}

// ---------------------------------------------------------------------
// 4. Exemplo de utilização (referência — remover/mover para testes)
// ---------------------------------------------------------------------
//
// const relatorio = gerarRelatorioClinico(
//   {
//     pacienteId: "uuid-paciente",
//     consultaId: "uuid-consulta",
//     sintomasPrincipais: ["dor lombar", "rigidez matinal"],
//     escalaDor: 6,
//     regioesTeste: [
//       { regiao: "lombar", grau: "moderada", tiposRestricao: ["articular", "muscular"] },
//       { regiao: "membro_inferior_direito", grau: "ligeira", tiposRestricao: ["fascial"], lado: "direito" },
//     ],
//     observacoes: "Agravamento ao fim do dia, melhora com movimento.",
//   },
//   { nomePaciente: "Ana Silva" }
// );
// console.log(relatorio);
