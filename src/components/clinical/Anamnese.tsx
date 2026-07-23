// =====================================================================
// Anamnese.tsx
// -----------------------------------------------------------------------
// Fluxo de preenchimento rápido do módulo clínico: boneco anatómico
// (zonas a tratar, frente/costas), intensidade da dor, dor irradiada,
// tipo de dor, fatores de agravamento/alívio e recomendações de
// tratamento. O relatório em PT-PT é gerado em tempo real
// (gerarRelatorioClinico) à medida que o terapeuta clica. "Guardar
// Anamnese" grava o relatório diretamente no computador do terapeuta
// (ver src/lib/fileSave.ts).
// =====================================================================

import { useMemo, useState } from "react";
import { guardarFicheiroLocal } from "../../lib/fileSave";
import { gerarRelatorioClinico } from "../../lib/reportEngine";
import type {
  Anamnese as AnamneseData,
  FatorAgravamento,
  FatorAlivio,
  TipoDor,
  ZonaCorporal,
  ZonaPersonalizada,
} from "../../types/clinical";
import BonecoAnatomico from "./BonecoAnatomico";
import RelatorioPreview from "./RelatorioPreview";
import TratamentosCuidados from "./TratamentosCuidados";

export interface AnamneseProps {
  pacienteId: string;
  consultaId: string;
  nomePaciente?: string;
  /** Email do paciente — usado no botão "Enviar por Email" de Tratamentos e Outros Cuidados. */
  emailPaciente?: string;
  /** Contacto telefónico do paciente — usado no botão "Enviar por WhatsApp". */
  telefonePaciente?: string;
  /** Chamado com os dados da anamnese + relatório já gerado, ao gravar. */
  onGuardar?: (dados: AnamneseData, relatorioGerado: string) => void;
}

const SUGESTOES_SINTOMAS = ["Dor lombar", "Dor cervical", "Rigidez matinal", "Formigueiro", "Tontura", "Cefaleias"];

const TIPOS_DOR: { valor: TipoDor; label: string }[] = [
  { valor: "pontada", label: "Pontada" },
  { valor: "queimadura", label: "Queimadura" },
  { valor: "espasmo", label: "Espasmo" },
  { valor: "dormencia", label: "Dormência" },
  { valor: "desconforto", label: "Desconforto" },
  { valor: "outro", label: "Outro" },
];

const FATORES_AGRAVAMENTO: { valor: FatorAgravamento; label: string }[] = [
  { valor: "sentar", label: "Piora ao sentar" },
  { valor: "estar_de_pe", label: "Piora em pé" },
  { valor: "movimento", label: "Piora em movimento" },
  { valor: "esforco", label: "Piora com esforço" },
  { valor: "fim_do_dia", label: "Piora ao fim do dia" },
  { valor: "frio", label: "Piora com frio" },
  { valor: "outro", label: "Outro" },
];

const FATORES_ALIVIO: { valor: FatorAlivio; label: string }[] = [
  { valor: "calor", label: "Melhora com calor" },
  { valor: "repouso", label: "Melhora em repouso" },
  { valor: "movimento", label: "Melhora em movimento" },
  { valor: "medicacao", label: "Melhora com medicação" },
  { valor: "alongamento", label: "Melhora com alongamento" },
  { valor: "outro", label: "Outro" },
];

export default function Anamnese({
  pacienteId,
  consultaId,
  nomePaciente,
  emailPaciente,
  telefonePaciente,
  onGuardar,
}: AnamneseProps) {
  const [mecanismoLesao, setMecanismoLesao] = useState("");
  const [sintomasPrincipais, setSintomasPrincipais] = useState<string[]>([]);
  const [novoSintoma, setNovoSintoma] = useState("");
  const [zonasCorporais, setZonasCorporais] = useState<ZonaCorporal[]>([]);
  const [zonasPersonalizadas, setZonasPersonalizadas] = useState<ZonaPersonalizada[]>([]);
  const [intensidadeDor, setIntensidadeDor] = useState(0);
  const [dorIrradiada, setDorIrradiada] = useState(false);
  const [dorIrradiadaPara, setDorIrradiadaPara] = useState("");
  const [tipoDor, setTipoDor] = useState<TipoDor[]>([]);
  const [tipoDorOutro, setTipoDorOutro] = useState("");
  const [fatoresAgravamento, setFatoresAgravamento] = useState<FatorAgravamento[]>([]);
  const [fatorAgravamentoOutro, setFatorAgravamentoOutro] = useState("");
  const [fatoresAlivio, setFatoresAlivio] = useState<FatorAlivio[]>([]);
  const [fatorAlivioOutro, setFatorAlivioOutro] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [notasTratamento, setNotasTratamento] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  const dados: AnamneseData = useMemo(
    () => ({
      pacienteId,
      consultaId,
      mecanismoLesao: mecanismoLesao.trim() || undefined,
      sintomasPrincipais,
      zonasCorporais,
      zonasPersonalizadas,
      intensidadeDor,
      dorIrradiada,
      dorIrradiadaPara: dorIrradiada ? dorIrradiadaPara : undefined,
      tipoDor,
      tipoDorOutro: tipoDor.includes("outro") ? tipoDorOutro : undefined,
      fatoresAgravamento,
      fatorAgravamentoOutro: fatoresAgravamento.includes("outro") ? fatorAgravamentoOutro : undefined,
      fatoresAlivio,
      fatorAlivioOutro: fatoresAlivio.includes("outro") ? fatorAlivioOutro : undefined,
      observacoes,
      notasTratamento,
    }),
    [
      pacienteId,
      consultaId,
      mecanismoLesao,
      sintomasPrincipais,
      zonasCorporais,
      zonasPersonalizadas,
      intensidadeDor,
      dorIrradiada,
      dorIrradiadaPara,
      tipoDor,
      tipoDorOutro,
      fatoresAgravamento,
      fatorAgravamentoOutro,
      fatoresAlivio,
      fatorAlivioOutro,
      observacoes,
      notasTratamento,
    ]
  );

  const relatorio = useMemo(() => gerarRelatorioClinico(dados, { nomePaciente }), [dados, nomePaciente]);

  function adicionarSintoma(sintoma: string) {
    const limpo = sintoma.trim();
    if (!limpo || sintomasPrincipais.includes(limpo)) return;
    setSintomasPrincipais((atual) => [...atual, limpo]);
    setNovoSintoma("");
  }

  function removerSintoma(sintoma: string) {
    setSintomasPrincipais((atual) => atual.filter((s) => s !== sintoma));
  }

  function alternarTipoDor(tipo: TipoDor) {
    setTipoDor((atual) => (atual.includes(tipo) ? atual.filter((t) => t !== tipo) : [...atual, tipo]));
  }

  function alternarFatorAgravamento(fator: FatorAgravamento) {
    setFatoresAgravamento((atual) => (atual.includes(fator) ? atual.filter((f) => f !== fator) : [...atual, fator]));
  }

  function alternarFatorAlivio(fator: FatorAlivio) {
    setFatoresAlivio((atual) => (atual.includes(fator) ? atual.filter((f) => f !== fator) : [...atual, fator]));
  }

  async function handleGuardar() {
    setAGuardar(true);
    try {
      const hoje = new Date();
      const dataLocal = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(
        hoje.getDate()
      ).padStart(2, "0")}`;
      const nomeFicheiro = `anamnese-${(nomePaciente ?? "paciente").toLowerCase().replace(/\s+/g, "-")}-${dataLocal}.txt`;
      await guardarFicheiroLocal(nomeFicheiro, relatorio, {
        mimeType: "text/plain",
        descricaoTipo: "Relatório de anamnese",
      });
      onGuardar?.(dados, relatorio);
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Anamnese</h2>
        <p className="mb-4 text-sm text-slate-500">Sintomas, dor e zonas a tratar — tudo por cliques.</p>

        {/* Mecanismo da lesão — primeiro campo, texto livre */}
        <label htmlFor="mecanismo-lesao" className="mb-1.5 block text-sm font-medium text-slate-700">
          Mecanismo da lesão
        </label>
        <textarea
          id="mecanismo-lesao"
          value={mecanismoLesao}
          onChange={(e) => setMecanismoLesao(e.target.value)}
          rows={3}
          placeholder="Como ocorreu a lesão? Ex: movimento de torção ao levantar peso, queda sobre o ombro direito..."
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        />
      </div>

      {/* Zonas a tratar (boneco compacto) + Sintomas principais, lado a lado */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-700">Zonas a tratar</h3>
          <BonecoAnatomico
            value={zonasCorporais}
            onChange={setZonasCorporais}
            zonasPersonalizadas={zonasPersonalizadas}
            onChangeZonasPersonalizadas={setZonasPersonalizadas}
          />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Sintomas principais</span>

          {sintomasPrincipais.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {sintomasPrincipais.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => removerSintoma(s)}
                  className="flex items-center gap-1 rounded-full border border-teal-600 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700"
                >
                  {s} <span aria-hidden>×</span>
                </button>
              ))}
            </div>
          )}

          <div className="mb-2 flex flex-wrap gap-1.5">
            {SUGESTOES_SINTOMAS.filter((s) => !sintomasPrincipais.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => adicionarSintoma(s)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500 hover:border-slate-300"
              >
                + {s}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={novoSintoma}
            onChange={(e) => setNovoSintoma(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                adicionarSintoma(novoSintoma);
              }
            }}
            placeholder="Outro sintoma..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Dor: intensidade, irradiação, tipo */}
      <div className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Intensidade da dor (EVA)</span>
            <span className="text-sm font-semibold text-teal-700">{intensidadeDor}/10</span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={intensidadeDor}
            onChange={(e) => setIntensidadeDor(Number(e.target.value))}
            className="w-full accent-teal-600"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Dor irradiada</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDorIrradiada(false)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                !dorIrradiada
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              Não
            </button>
            <button
              type="button"
              onClick={() => setDorIrradiada(true)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                dorIrradiada
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              Sim
            </button>
          </div>
          {dorIrradiada && (
            <input
              type="text"
              value={dorIrradiadaPara}
              onChange={(e) => setDorIrradiadaPara(e.target.value)}
              placeholder="Para onde irradia? (ex: membro inferior direito)"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Tipo de dor</span>
          <div className="flex flex-wrap gap-1.5">
            {TIPOS_DOR.map((t) => {
              const ativo = tipoDor.includes(t.valor);
              return (
                <button
                  key={t.valor}
                  type="button"
                  onClick={() => alternarTipoDor(t.valor)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    ativo
                      ? "border-teal-600 bg-teal-50 text-teal-700"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          {tipoDor.includes("outro") && (
            <input
              type="text"
              value={tipoDorOutro}
              onChange={(e) => setTipoDorOutro(e.target.value)}
              placeholder="Descreva o tipo de dor"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          )}
        </div>
      </div>

      {/* Fatores de agravamento / alívio */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Fatores de agravamento</span>
          <div className="space-y-1.5">
            {FATORES_AGRAVAMENTO.map((f) => (
              <label key={f.valor} className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={fatoresAgravamento.includes(f.valor)}
                  onChange={() => alternarFatorAgravamento(f.valor)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                {f.label}
              </label>
            ))}
          </div>
          {fatoresAgravamento.includes("outro") && (
            <input
              type="text"
              value={fatorAgravamentoOutro}
              onChange={(e) => setFatorAgravamentoOutro(e.target.value)}
              placeholder="Descreva o fator"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Fatores de alívio</span>
          <div className="space-y-1.5">
            {FATORES_ALIVIO.map((f) => (
              <label key={f.valor} className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={fatoresAlivio.includes(f.valor)}
                  onChange={() => alternarFatorAlivio(f.valor)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                {f.label}
              </label>
            ))}
          </div>
          {fatoresAlivio.includes("outro") && (
            <input
              type="text"
              value={fatorAlivioOutro}
              onChange={(e) => setFatorAlivioOutro(e.target.value)}
              placeholder="Descreva o fator"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          )}
        </div>
      </div>

      {/* Observações livres */}
      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <label htmlFor="observacoes" className="mb-1.5 block text-sm font-medium text-slate-700">
          Observações adicionais (opcional)
        </label>
        <textarea
          id="observacoes"
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          rows={2}
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        />
      </div>

      {/* Tratamentos e Outros Cuidados */}
      <TratamentosCuidados
        value={notasTratamento}
        onChange={setNotasTratamento}
        nomePaciente={nomePaciente}
        emailPaciente={emailPaciente}
        telefonePaciente={telefonePaciente}
      />

      <RelatorioPreview relatorio={relatorio} />

      <button
        type="button"
        onClick={handleGuardar}
        disabled={aGuardar}
        className="w-full rounded-lg bg-teal-600 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
      >
        {aGuardar ? "A guardar…" : "Guardar Anamnese"}
      </button>
    </div>
  );
}
