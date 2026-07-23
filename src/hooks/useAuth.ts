// =====================================================================
// useAuth — sessão Supabase Auth (login por email/password ou magic link,
// recuperação e alteração de palavra-passe)
// =====================================================================

import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../supabase/client";

export interface UseAuthResult {
  user: User | null;
  session: Session | null;
  carregando: boolean;
  /**
   * true quando a sessão atual resulta de um link de recuperação de password
   * (evento Supabase "PASSWORD_RECOVERY") — a app deve mostrar o ecrã de
   * redefinição em vez do conteúdo normal enquanto isto for true.
   */
  emRecuperacaoPassword: boolean;
  entrarComPassword: (email: string, password: string) => Promise<void>;
  entrarComMagicLink: (email: string) => Promise<void>;
  /** Envia o email de recuperação de password ("Esqueci-me da password"). */
  pedirRecuperacaoPassword: (email: string) => Promise<void>;
  /** Define a nova password da sessão atual (login normal ou de recuperação). */
  atualizarPassword: (novaPassword: string) => Promise<void>;
  sair: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [emRecuperacaoPassword, setEmRecuperacaoPassword] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCarregando(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, novaSessao) => {
      setSession(novaSessao);
      if (event === "PASSWORD_RECOVERY") {
        setEmRecuperacaoPassword(true);
      }
      if (event === "SIGNED_OUT") {
        setEmRecuperacaoPassword(false);
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const entrarComPassword = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const entrarComMagicLink = useCallback(async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) throw error;
  }, []);

  const pedirRecuperacaoPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  }, []);

  const atualizarPassword = useCallback(async (novaPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: novaPassword });
    if (error) throw error;
    setEmRecuperacaoPassword(false);
  }, []);

  const sair = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setEmRecuperacaoPassword(false);
  }, []);

  return {
    user: session?.user ?? null,
    session,
    carregando,
    emRecuperacaoPassword,
    entrarComPassword,
    entrarComMagicLink,
    pedirRecuperacaoPassword,
    atualizarPassword,
    sair,
  };
}
