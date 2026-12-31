"use server";

import { createClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/auth";
import type { IatsiCliente, IatsiCtacteMovimiento } from "@/lib/types";

const MOVEMENTS_PAGE_SIZE = 50;

// Todas las acciones de acá vuelven a chequear isAdmin server-side (no
// solo confiar en que la UI no las llame): son la única forma de traer
// datos "a demanda" de un cliente puntual para el drawer de Cobranza.
async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!isAdminUser(user)) throw new Error("No autorizado.");
  return supabase;
}

export async function getIatsiClienteInfo(codigo: string): Promise<IatsiCliente | null> {
  const supabase = await assertAdmin();
  const { data } = await supabase.from("iatsi_clientes").select("*").eq("codigo", codigo).maybeSingle();
  return (data as IatsiCliente) ?? null;
}

export async function getIatsiClienteCuotasPendientes(codigo: string): Promise<IatsiCtacteMovimiento[]> {
  const supabase = await assertAdmin();
  const { data } = await supabase
    .from("iatsi_ctacte")
    .select("*")
    .eq("codigo_cliente", codigo)
    .gt("saldo", 0.01)
    .order("fecha_vencimiento", { ascending: true });
  return (data ?? []) as IatsiCtacteMovimiento[];
}

export async function getIatsiClienteMovimientos(
  codigo: string,
  page: number
): Promise<{ rows: IatsiCtacteMovimiento[]; hasMore: boolean }> {
  const supabase = await assertAdmin();
  const from = page * MOVEMENTS_PAGE_SIZE;
  const to = from + MOVEMENTS_PAGE_SIZE - 1;
  const { data } = await supabase
    .from("iatsi_ctacte")
    .select("*")
    .eq("codigo_cliente", codigo)
    .order("fecha_ingreso", { ascending: false })
    .range(from, to);
  const rows = (data ?? []) as IatsiCtacteMovimiento[];
  return { rows, hasMore: rows.length === MOVEMENTS_PAGE_SIZE };
}
