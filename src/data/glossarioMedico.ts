// =====================================================================
// Glossário de termos médicos/imagiológicos comuns em relatórios de
// exames (ortopedia, imagiologia, reumatologia), em Português de
// Portugal, com explicações simples para o paciente. Usado pelo motor
// de análise de exames — ver src/lib/analiseExames.ts.
// =====================================================================

export interface TermoGlossario {
  termo: string;
  explicacao: string;
}

export const GLOSSARIO_MEDICO: TermoGlossario[] = [
  { termo: "hérnia discal", explicacao: "O disco entre duas vértebras saiu do lugar e pode estar a pressionar um nervo." },
  { termo: "protrusão discal", explicacao: "O disco entre vértebras está ligeiramente deslocado, sem chegar a romper." },
  { termo: "abaulamento discal", explicacao: "O disco está mais saliente do que o normal — geralmente uma fase inicial de desgaste." },
  { termo: "osteófitos", explicacao: "Pequenas saliências de osso extra que se formam com o desgaste de uma articulação (\"bico de papagaio\")." },
  { termo: "espondilose", explicacao: "Desgaste geral da coluna vertebral relacionado com a idade." },
  { termo: "espondilolistese", explicacao: "Uma vértebra deslizou ligeiramente sobre a vértebra que está por baixo." },
  { termo: "estenose do canal", explicacao: "Estreitamento do canal por onde passam os nervos da coluna." },
  { termo: "artrose", explicacao: "Desgaste da cartilagem de uma articulação (também chamada osteoartrite)." },
  { termo: "tendinopatia", explicacao: "Lesão ou irritação de um tendão, geralmente por sobrecarga repetida." },
  { termo: "tendinite", explicacao: "Inflamação de um tendão." },
  { termo: "bursite", explicacao: "Inflamação de uma pequena bolsa que amortece o atrito numa articulação." },
  { termo: "fascite plantar", explicacao: "Inflamação do tecido que liga o calcanhar aos dedos do pé — causa frequente de dor no calcanhar." },
  { termo: "edema ósseo", explicacao: "Acumulação de líquido dentro do osso, sinal de sobrecarga ou lesão recente." },
  { termo: "derrame articular", explicacao: "Excesso de líquido acumulado dentro de uma articulação." },
  { termo: "rotura parcial", explicacao: "Parte de um músculo, tendão ou ligamento está rasgada, mas não na totalidade." },
  { termo: "rotura total", explicacao: "Um músculo, tendão ou ligamento está completamente rompido." },
  { termo: "lesão meniscal", explicacao: "Lesão na almofada de cartilagem do joelho (menisco)." },
  { termo: "condropatia", explicacao: "Alteração ou desgaste da cartilagem de uma articulação." },
  { termo: "escoliose", explicacao: "Curvatura lateral anormal da coluna vertebral." },
  { termo: "cifose", explicacao: "Curvatura acentuada da coluna dorsal, popularmente chamada de \"corcunda\"." },
  { termo: "lordose", explicacao: "Curvatura acentuada da coluna, geralmente na zona lombar ou cervical." },
  { termo: "sacroileíte", explicacao: "Inflamação da articulação entre a bacia e a base da coluna." },
  { termo: "discopatia degenerativa", explicacao: "Desgaste progressivo dos discos que ficam entre as vértebras." },
  { termo: "quisto de baker", explicacao: "Acumulação de líquido na parte de trás do joelho." },
  { termo: "impacto femoroacetabular", explicacao: "Atrito anormal entre o osso da anca e o encaixe da bacia." },
  { termo: "síndrome do túnel cárpico", explicacao: "Compressão de um nervo no pulso — causa formigueiro ou dormência na mão." },
  { termo: "epicondilite", explicacao: "Inflamação dos tendões junto ao cotovelo, conhecida como \"cotovelo de tenista\"." },
  { termo: "fibrose", explicacao: "Formação de tecido cicatricial mais rígido do que o tecido normal." },
  { termo: "calcificação", explicacao: "Depósito de cálcio num tecido mole, tornando-o mais rígido." },
  { termo: "subluxação", explicacao: "Deslocação parcial (incompleta) de uma articulação." },
  { termo: "luxação", explicacao: "Deslocação completa de uma articulação, saindo do encaixe normal." },
  { termo: "radiculopatia", explicacao: "Irritação ou compressão da raiz de um nervo, geralmente ao nível da coluna." },
  { termo: "neuropatia", explicacao: "Dano ou mau funcionamento de um ou mais nervos." },
  { termo: "atrofia muscular", explicacao: "Perda de massa ou volume muscular, geralmente por desuso ou lesão." },
  { termo: "hipertrofia", explicacao: "Aumento do volume de um tecido, geralmente muscular." },
  { termo: "instabilidade articular", explicacao: "Uma articulação com mobilidade excessiva e pouco controlo, com maior risco de lesão." },
];
