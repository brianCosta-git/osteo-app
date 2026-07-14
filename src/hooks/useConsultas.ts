// =====================================================================
// useConsultas — consultas do terapeuta autenticado num intervalo de datas
// =====================================================================

import { useCallback, useEffect, useState } from "react";
import {
  ajustarDuracaoConsulta,
  criarConsulta,
  listarConsultas,
  type IntervaloDatas,
  type NovaConsultaInput,
} from "../supabase/consultas";
import type { ConsultaRow } from "../supabase/database.types";
import { useAuth } from "./useAuth";

export function useConsultas(intervalo: IntervaloDatas) {
  const { user } = useAuth();
  const [consultas, setConsultas] = useState<ConsultaRow[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      setConsultas(await listarConsultas(intervalo));
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar consultas.");
    } finally {
      setCarregando(false);
    }
  }, [intervalo.desde, intervalo.ate]);

  useEffect(() => {
    if (user) void recarregar();
  }, [user, recarregar]);

  const agendar = useCallback(
    async (input: NovaConsultaInput) => {
      if (!user) throw new Error("Sem sessão ativa.");
      const nova = await criarConsulta(user.id, input);
      setConsultas((atual) => [...atual, nova]);
      return nova;
    },
    [user]
  );

  /** Prolonga/encurta uma consulta já agendada (ex: consulta em curso). */
  const alterarDuracao = useCallback(async (consultaId: string, duracaoMinutos: number) => {
    const atualizada = await ajustarDuracaoConsulta(consultaId, duracaoMinutos);
    setConsultas((atual) => atual.map((c) => (c.id === consultaId ? atualizada : c)));
    return atualizada;
  }, []);

  return { consultas, carregando, erro, recarregar, agendar, alterarDuracao };
}
