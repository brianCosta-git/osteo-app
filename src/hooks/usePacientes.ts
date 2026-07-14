// =====================================================================
// usePacientes — lista de pacientes do terapeuta autenticado
// =====================================================================

import { useCallback, useEffect, useState } from "react";
import { criarPaciente, listarPacientes, type NovoPacienteInput } from "../supabase/pacientes";
import type { PacienteRow } from "../supabase/database.types";
import { useAuth } from "./useAuth";

export function usePacientes() {
  const { user } = useAuth();
  const [pacientes, setPacientes] = useState<PacienteRow[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      setPacientes(await listarPacientes());
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar pacientes.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (user) void recarregar();
  }, [user, recarregar]);

  const adicionarPaciente = useCallback(
    async (input: NovoPacienteInput) => {
      if (!user) throw new Error("Sem sessão ativa.");
      const novo = await criarPaciente(user.id, input);
      setPacientes((atual) => [...atual, novo].sort((a, b) => a.nome_completo.localeCompare(b.nome_completo)));
      return novo;
    },
    [user]
  );

  return { pacientes, carregando, erro, recarregar, adicionarPaciente };
}
