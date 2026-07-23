// =====================================================================
// useConfiguracaoTipos — catálogo de tipos de consulta (nome + duração
// padrão), editável e extensível pelo terapeuta, persistido em
// localStorage. Inclui os 4 tipos base e quaisquer tipos personalizados
// criados na aplicação (ex: "Acupuntura").
// -----------------------------------------------------------------------
// Quando o Supabase estiver ligado, isto pode ler/escrever diretamente
// na tabela `tipos_consulta` (ver supabase/schema.sql) em vez de
// localStorage — a forma (TipoConsultaConfig[]) mantém-se.
// =====================================================================

import { useCallback, useEffect, useState } from "react";
import { TIPOS_CONSULTA, type TipoConsulta, type TipoConsultaConfig } from "../types/scheduling";

const CHAVE_ARMAZENAMENTO = "osteo-app:tipos-consulta";

function catalogoPorDefeito(): TipoConsultaConfig[] {
  return TIPOS_CONSULTA.map((t) => ({ ...t }));
}

function lerArmazenamento(): TipoConsultaConfig[] {
  if (typeof window === "undefined") return catalogoPorDefeito();
  try {
    const guardado = window.localStorage.getItem(CHAVE_ARMAZENAMENTO);
    if (!guardado) return catalogoPorDefeito();
    const lista = JSON.parse(guardado) as TipoConsultaConfig[];
    return Array.isArray(lista) && lista.length > 0 ? lista : catalogoPorDefeito();
  } catch {
    return catalogoPorDefeito();
  }
}

/** Gera um id estável a partir do nome (minúsculas, sem acentos, underscores). */
function gerarIdTipoConsulta(nome: string): string {
  const base =
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "tipo";
  return base;
}

export function useConfiguracaoTipos() {
  const [tipos, setTipos] = useState<TipoConsultaConfig[]>(() => lerArmazenamento());

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(tipos));
  }, [tipos]);

  const atualizarDuracao = useCallback((tipo: TipoConsulta, minutos: number) => {
    setTipos((atual) => atual.map((t) => (t.tipo === tipo ? { ...t, duracaoPadraoMinutos: minutos } : t)));
  }, []);

  /** Cria um novo tipo de consulta personalizado e devolve o id gerado. */
  const criarTipo = useCallback((nome: string, duracaoMinutos: number): string => {
    let idGerado = "";
    setTipos((atual) => {
      let id = gerarIdTipoConsulta(nome);
      let sufixo = 2;
      while (atual.some((t) => t.tipo === id)) {
        id = `${gerarIdTipoConsulta(nome)}_${sufixo}`;
        sufixo += 1;
      }
      idGerado = id;
      return [...atual, { tipo: id, nomeApresentacao: nome.trim(), duracaoPadraoMinutos: duracaoMinutos }];
    });
    return idGerado;
  }, []);

  /** Remove um tipo personalizado — os 4 tipos base nunca são removidos. */
  const removerTipoPersonalizado = useCallback((tipo: TipoConsulta) => {
    const eTipoBase = TIPOS_CONSULTA.some((base) => base.tipo === tipo);
    if (eTipoBase) return;
    setTipos((atual) => atual.filter((t) => t.tipo !== tipo));
  }, []);

  const reporPadroes = useCallback(() => {
    setTipos(catalogoPorDefeito());
  }, []);

  return { tipos, atualizarDuracao, criarTipo, removerTipoPersonalizado, reporPadroes };
}
