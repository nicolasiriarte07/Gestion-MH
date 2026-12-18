"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ContentType, MarketingFormat, MarketingResponsible } from "@/lib/types";

export type MarketingPostInput = {
  concept: string;
  description: string | null;
  business_unit_id: string | null;
  publish_date: string;
  content_type: ContentType | null;
  is_scheduled: boolean;
  is_published: boolean;
  investment_ars: number;
  responsible: MarketingResponsible | null;
  format: MarketingFormat | null;
  piece_url: string | null;
};

export async function createMarketingPost(input: MarketingPostInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marketing_posts")
    .insert(input)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/marketing");
  return { data };
}

export async function updateMarketingPost(
  id: string,
  patch: Partial<MarketingPostInput>
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marketing_posts")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/marketing");
  return { data };
}

export async function deleteMarketingPost(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("marketing_posts")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/marketing");
  return { data: true };
}

// Única escritura permitida sobre competitor_alerts: marcar una alerta
// como leída o no leída. El resto de Competencia es de solo lectura.
export async function setCompetitorAlertRead(id: string, isRead: boolean) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("competitor_alerts")
    .update({ is_read: isRead })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/marketing");
  return { data };
}
