// =====================================================================
// Cliente Supabase — instância única partilhada por toda a app.
// Lê as chaves de src/vite-env.d.ts / .env.local (nunca committed).
// =====================================================================

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Faltam VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Cria um ficheiro .env.local a partir de .env.local.example."
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
