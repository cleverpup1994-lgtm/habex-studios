// Simple abuse guard so the public demo can't burn through the free Gemini quota.
// Per-IP: 25 messages/day. Whole site: DAILY_CAP (default 300) messages/day.
// In-memory per server instance, which is enough for a portfolio demo.

const g = globalThis as unknown as {
  __rgcLimits?: { day: string; total: number; perIp: Map<string, number> };
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function checkLimit(ip: string): { ok: boolean; reason?: string } {
  const cap = Number(process.env.DAILY_CAP || 300);
  const perIpCap = Number(process.env.PER_IP_CAP || 25);
  if (!g.__rgcLimits || g.__rgcLimits.day !== today()) {
    g.__rgcLimits = { day: today(), total: 0, perIp: new Map() };
  }
  const L = g.__rgcLimits;
  const used = L.perIp.get(ip) ?? 0;
  if (L.total >= cap) return { ok: false, reason: "site" };
  if (used >= perIpCap) return { ok: false, reason: "ip" };
  L.total += 1;
  L.perIp.set(ip, used + 1);
  return { ok: true };
}
