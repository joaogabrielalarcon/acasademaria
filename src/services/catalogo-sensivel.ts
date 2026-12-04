import { supabase } from "@/integrations/supabase/client";

/**
 * Catalog prices and supplier contacts are not readable straight from the tables.
 * They come from caller-authorized functions that return nothing for roles outside
 * the access matrix, so screens keep working and simply show no price/contact.
 */
export type CatalogoTipo = "insumo" | "planta";

export interface FornecedorContato {
  id: string;
  cnpj: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  endereco: string | null;
}

const CHUNK = 500;

function chunks(ids: readonly string[]): string[][] {
  const unicos = Array.from(new Set(ids.filter(Boolean)));
  const out: string[][] = [];
  for (let i = 0; i < unicos.length; i += CHUNK) out.push(unicos.slice(i, i + CHUNK));
  return out;
}

export async function fetchPrecosCatalogo(tipo: CatalogoTipo, ids: readonly string[]): Promise<Map<string, number | null>> {
  const map = new Map<string, number | null>();
  for (const part of chunks(ids)) {
    const { data, error } = await supabase.rpc("catalogo_precos", { p_tipo: tipo, p_ids: part });
    if (error) throw error;
    for (const row of (data ?? []) as { id: string; preco_unitario: number | null }[]) map.set(row.id, row.preco_unitario);
  }
  return map;
}

export async function withPrecos<T extends { id: string }>(tipo: CatalogoTipo, rows: T[]): Promise<(T & { preco_unitario: number | null })[]> {
  if (rows.length === 0) return [];
  const precos = await fetchPrecosCatalogo(tipo, rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, preco_unitario: precos.get(r.id) ?? null }));
}

export async function fetchContatosFornecedores(ids: readonly string[]): Promise<Map<string, FornecedorContato>> {
  const map = new Map<string, FornecedorContato>();
  for (const part of chunks(ids)) {
    const { data, error } = await supabase.rpc("fornecedor_contatos", { p_ids: part });
    if (error) throw error;
    for (const row of (data ?? []) as FornecedorContato[]) map.set(row.id, row);
  }
  return map;
}

const CONTATO_VAZIO = { cnpj: null, telefone: null, whatsapp: null, email: null, endereco: null };

export async function withContatos<T extends { id: string }>(rows: T[]): Promise<(T & Omit<FornecedorContato, "id">)[]> {
  if (rows.length === 0) return [];
  const contatos = await fetchContatosFornecedores(rows.map((r) => r.id));
  return rows.map((r) => {
    const c = contatos.get(r.id);
    return { ...r, ...CONTATO_VAZIO, ...(c ? { cnpj: c.cnpj, telefone: c.telefone, whatsapp: c.whatsapp, email: c.email, endereco: c.endereco } : {}) };
  });
}
