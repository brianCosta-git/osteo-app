// =====================================================================
// useAuth — sessão Supabase Auth (login por email/password ou magic link)
// =====================================================================

import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../supabase/client";

export interface UseAuthResult {
  user: User | null;
  session: Session | null;
  carregando: boolean;
  entrarComPassword: (email: string, password: string) => Promise<void>;
  entrarComMagicLink: (email: string) => Promise<void>;
  sair: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCarregando(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, novaSessao) => {
      setSession(novaSessao);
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

  const sair = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  return {
    user: session?.user ?? null,
    session,
    carregando,
    entrarComPassword,
    entrarComMagicLink,
    sair,
  };
}
