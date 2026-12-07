// Storage for bookings, leads and emergency handoffs.
// Uses Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set,
// otherwise an in-memory store (fine for a demo; resets on redeploy/cold start).
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type RecordKind = "booking" | "lead" | "emergency";

export interface Ticket {
  id: string;
  kind: RecordKind;
  created_at: string;
  name: string;
  phone: string;
  city?: string;
  service?: string;
  preferred_time?: string;
  summary: string;
  language?: string;
  status: string;
}

let sb: SupabaseClient | null = null;
function supa(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!sb) sb = createClient(url, key, { auth: { persistSession: false } });
  return sb;
}

const g = globalThis as unknown as { __rgcTickets?: Ticket[] };
function mem(): Ticket[] {
  if (!g.__rgcTickets) {
    const now = Date.now();
    g.__rgcTickets = [
      {
        id: "seed-1", kind: "booking", created_at: new Date(now - 3600e3 * 5).toISOString(),
        name: "María G. (sample)", phone: "(956) 555-0101", city: "Mission", service: "Seasonal tune-up",
        preferred_time: "Thursday morning", summary: "Wants AC tune-up before guests arrive. Spanish speaker.",
        language: "es", status: "new",
      },
      {
        id: "seed-2", kind: "lead", created_at: new Date(now - 3600e3 * 26).toISOString(),
        name: "Tom R. (sample)", phone: "(956) 555-0188", city: "McAllen", service: "New AC system install",
        summary: "15-year-old unit, asking about financing and a free install estimate.",
        language: "en", status: "new",
      },
    ];
  }
  return g.__rgcTickets;
}

export function storageMode() {
  return supa() ? "supabase" : "memory";
}

export async function saveTicket(t: Omit<Ticket, "id" | "created_at" | "status">): Promise<Ticket> {
  const client = supa();
  if (client) {
    const { data, error } = await client
      .from("tickets")
      .insert({ ...t, status: "new" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Ticket;
  }
  const rec: Ticket = {
    ...t,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    status: "new",
  };
  mem().unshift(rec);
  if (mem().length > 200) mem().length = 200;
  return rec;
}

export async function listTickets(): Promise<Ticket[]> {
  const client = supa();
  if (client) {
    const { data, error } = await client
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []) as Ticket[];
  }
  return mem();
}

export async function setStatus(id: string, status: string) {
  const client = supa();
  if (client) {
    const { error } = await client.from("tickets").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const t = mem().find((x) => x.id === id);
  if (t) t.status = status;
}
