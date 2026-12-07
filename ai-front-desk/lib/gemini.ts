// Gemini REST client with model fallback, per-attempt timeouts and diagnostics.
// Free-tier limits are per model, so we rotate through models that each have their
// own daily quota (e.g. 3.5 Flash Lite and 3.1 Flash Lite each allow ~500 req/day).

export type Part = {
  text?: string;
  thought?: boolean;
  functionCall?: { name: string; args?: Record<string, string> };
  functionResponse?: { name: string; response: unknown };
  [k: string]: unknown;
};
export type Content = { role: "user" | "model"; parts: Part[] };
export type Attempt = { model: string; status: number | string; ms: number };

const DEFAULT_MODELS = "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-flash-latest";

export function modelList(): string[] {
  const raw = process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || DEFAULT_MODELS;
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  // Always keep the defaults behind whatever was configured, as a safety net.
  for (const m of DEFAULT_MODELS.split(",")) if (!list.includes(m)) list.push(m);
  return list;
}

// Remember models that answered 404 (unknown id) so we don't waste time on them again.
const g = globalThis as unknown as { __rgcDeadModels?: Set<string>; __rgcCooldown?: Map<string, number>; __rgcNoThink?: Set<string> };
const dead = (g.__rgcDeadModels ??= new Set());
const cooldown = (g.__rgcCooldown ??= new Map()); // model -> retry-after timestamp (rate limited/overloaded)
const noThink = (g.__rgcNoThink ??= new Set()); // models that reject thinkingConfig

async function once(
  model: string,
  key: string,
  body: Record<string, unknown>,
  timeoutMs: number
): Promise<{ status: number | string; data?: any }> {
  const base = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
  try {
    const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error(`Gemini ${model} -> ${res.status}: ${txt.slice(0, 300)}`);
      return { status: res.status };
    }
    return { status: 200, data: await res.json() };
  } catch (e) {
    const name = (e as Error)?.name;
    console.error(`Gemini ${model} -> ${name}`);
    return { status: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network" };
  }
}

/**
 * Generate with fallback. Returns the first successful candidate content.
 * `deadline` is an absolute timestamp; we stop trying models after it.
 */
export async function generate(opts: {
  key: string;
  system: string;
  contents: Content[];
  tools?: unknown[];
  deadline: number;
  attempts: Attempt[];
}): Promise<{ content: Content; model: string } | null> {
  const { key, system, contents, tools, deadline, attempts } = opts;
  const models = modelList().filter((m) => !dead.has(m));
  const now = Date.now();
  // Prefer models that aren't cooling down; if all are, still try them in order.
  const ready = models.filter((m) => (cooldown.get(m) ?? 0) <= now);
  const order = ready.length ? [...ready, ...models.filter((m) => !ready.includes(m))] : models;

  for (const model of order) {
    const left = deadline - Date.now();
    if (left < 2500) break;
    const body: Record<string, unknown> = {
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 800,
        // Front-desk replies don't need deep reasoning; keep latency low.
        ...(noThink.has(model) ? {} : { thinkingConfig: { thinkingLevel: "minimal" } }),
      },
    };
    if (tools) body.tools = tools;

    const t0 = Date.now();
    let r = await once(model, key, body, Math.min(14000, left));
    attempts.push({ model, status: r.status, ms: Date.now() - t0 });

    if (r.status === 400 && !noThink.has(model)) {
      // Some models reject the thinking setting; retry once without it.
      delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
      const t1 = Date.now();
      r = await once(model, key, body, Math.min(14000, deadline - Date.now()));
      attempts.push({ model: model + " (no thinking cfg)", status: r.status, ms: Date.now() - t1 });
      if (r.status === 200) noThink.add(model);
    }

    if (r.status === 200) {
      const content: Content | undefined = r.data?.candidates?.[0]?.content;
      if (content?.parts?.length) return { content, model };
      continue; // empty/blocked candidate: try next model
    }
    if (r.status === 404) dead.add(model);
    if (r.status === 429 || r.status === 503 || r.status === 500 || r.status === "timeout") {
      cooldown.set(model, Date.now() + (r.status === 429 ? 60_000 : 20_000));
    }
  }
  return null;
}
