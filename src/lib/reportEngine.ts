// =====================================================================
// Motor de Relatórios Clínicos (PT-PT)
// -----------------------------------------------------------------------
// Converte os dados simples da Anamnese (cliques rápidos + boneco
// anatómico) num relatório clínico formal, em Português de Portugal.
// Corre 100% no cliente (sem chamadas externas).
// =====================================================================

import type { Anamnese, FatorAgravamento, FatorAlivio, TipoDor, ZonaCorporal } from "../types/clinical";

// ---------------------------------------------------------------------
// 1. Dicionários de terminologia
// ---------------------------------------------------------------------

const NOME_ZONA: Record<ZonaCorporal, string> = {
  cervical: "coluna cervical",
  dorsal: "coluna dorsal",
  lombar: "coluna lombar",
  ombro_direito: "ombro direito",
  ombro_esquerdo: "ombro esquerdo",
  cotovelo_direito: "cotovelo direito",
  cotovelo_esquerdo: "cotovelo esquerdo",
  punho_direito: "punho direito",
  punho_esquerdo: "punho esquerdo",
  anca_direita: "anca direita",
  anca_esquerda: "anca esquerda",
  joelho_direito: "joelho direito",
  joelho_esquerdo: "joelho esquerdo",
  tornozelo_direito: "tornozelo direito",
  tornozelo_esquerdo: "tornozelo esquerdo",
};

const TIPO_DOR_TEXTO: Record<TipoDor, string> = {
  moinha: "tipo moinha (dor surda e contínua)",
  pontada: "tipo pontada (dor aguda e súbita)",
  queimadura: "tipo queimor (sensação de queimadura)",
  espasmo: "tipo espasmo (contração muscular involuntária)",
  dormencia: "acompanhada de dormência/parestesias",
};

// Nota: os textos já incluem a contração "pela/pelo" (por+a / por+o),
// para ligarem diretamente a seguir a "agravada"/"aliviada" sem repetir "por".
const FATOR_AGRAVAMENTO_TEXTO: Record<FatorAgravamento, string> = {
  sentar: "pela posição de sentado",
  estar_de_pe: "pela permanência de pé",
  movimento: "pelo movimento",
  esforco: "pelo esforço físico",
  fim_do_dia: "pelo final do dia",
  frio: "pela exposição ao frio",
};

const FATOR_ALIVIO_TEXTO: Record<FatorAlivio, string> = {
  calor: "pela aplicação de calor",
  repouso: "pelo repouso",
  movimento: "pelo movimento",
  medicacao: "pela medicação",
  alongamento: "pelo alongamento",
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

// ---------------------------------------------------------------------
// 3. Função principal — exportada
// ---------------------------------------------------------------------

export interface OpcoesRelatorio {
  /** Nome do utente, se se pretender incluir no cabeçalho. */
  nomePaciente?: string;
  /** Data da avaliação (ISO ou já formatada); default: data atual. */
  data?: string;
}

/**
 * Recebe os dados rápidos da Anamnese e devolve um relatório clínico
 * formal, em PT-PT, pronto a inserir no processo clínico do utente.
 */
export function gerarRelatorioClinico(dados: Anamnese, opcoes: OpcoesRelatorio = {}): string {
  const dataRelatorio =
    opcoes.data ?? new Date().toLocaleDateString("pt-PT", { year: "numeric", month: "long", day: "numeric" });

  const linhas: string[] = [];

  linhas.push("RELATÓRIO DE AVALIAÇÃO CLÍNICA — ANAMNESE");
  if (opcoes.nomePaciente) linhas.push(`Utente: ${opcoes.nomePaciente}`);
  linhas.push(`Data da avaliação: ${dataRelatorio}`);
  linhas.push("");

  // Queixa principal
  if (dados.sintomasPrincipais.length > 0) {
    linhas.push(
      `Queixa principal: o utente refere ${juntarComE(dados.sintomasPrincipais.map((s) => s.toLowerCase()))}.`
    );
  }

  // Escala de dor + tipo de dor + irradiação
  linhas.push(`Escala de dor (EVA): ${dados.intensidadeDor}/10 — ${classificarEscalaDor(dados.intensidadeDor)}.`);

  if (dados.tipoDor.length > 0) {
    linhas.push(`Caracteriza a dor como ${juntarComE(dados.tipoDor.map((t) => TIPO_DOR_TEXTO[t]))}.`);
  }

  if (dados.dorIrradiada) {
    const destino = dados.dorIrradiadaPara?.trim();
    linhas.push(
      destino
        ? `Refere irradiação da dor para ${destino}.`
        : "Refere dor com irradiação, sem localização precisa especificada."
    );
  }
  linhas.push("");

  // Zonas assinaladas no boneco anatómico
  linhas.push("Zonas identificadas no diagrama corporal:");
  if (dados.zonasCorporais.length === 0) {
    linhas.push("Sem zonas assinaladas.");
  } else {
    linhas.push(`- ${juntarComE(dados.zonasCorporais.map((z) => NOME_ZONA[z]))}.`);
  }
  linhas.push("");

  // Fatores de agravamento / alívio
  if (dados.fatoresAgravamento.length > 0) {
    linhas.push(
      `Fatores de agravamento: sintomatologia agravada ${juntarComE(
        dados.fatoresAgravamento.map((f) => FATOR_AGRAVAMENTO_TEXTO[f])
      )}.`
    );
  }
  if (dados.fatoresAlivio.length > 0) {
    linhas.push(
      `Fatores de alívio: sintomatologia aliviada ${juntarComE(
        dados.fatoresAlivio.map((f) => FATOR_ALIVIO_TEXTO[f])
      )}.`
    );
  }
  if (dados.fatoresAgravamento.length > 0 || dados.fatoresAlivio.length > 0) linhas.push("");

  // Observações adicionais
  if (dados.observacoes?.trim()) {
    linhas.push(`Observações adicionais: ${dados.observacoes.trim()}`);
    linhas.push("");
  }

  // Impressão clínica global (resumo automático)
  if (dados.zonasCorporais.length > 0) {
    const nomesZonas = juntarComE(dados.zonasCorporais.map((z) => NOME_ZONA[z]));
    linhas.push(
      `Impressão clínica: quadro álgico/disfuncional com envolvimento de ${nomesZonas}, compatível com a ` +
        `sintomatologia referida. Recomenda-se plano de intervenção manual dirigido às zonas identificadas, ` +
        `com reavaliação da escala de dor em consulta subsequente.`
    );
  } else {
    linhas.push("Impressão clínica: sem zonas corporais assinaladas; recomenda-se reavaliação clínica dirigida.");
  }

  return linhas.join("\n");
}
