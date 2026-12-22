import type { User } from "@supabase/supabase-js";

// Dueño del negocio, autorizado como admin aunque todavía no tenga el
// claim app_metadata.role seteado en Supabase Auth.
const FALLBACK_ADMIN_EMAIL = "nicolasiriarte07@gmail.com";

// Única fuente de verdad del front para "es admin": nunca mirar
// user_metadata (lo puede editar el propio usuario desde el cliente).
// La autorización real además está reforzada por RLS en Supabase.
export function isAdminUser(user: Pick<User, "app_metadata" | "email"> | null | undefined): boolean {
  if (!user) return false;
  return user.app_metadata?.role === "admin" || user.email?.toLowerCase() === FALLBACK_ADMIN_EMAIL;
}
