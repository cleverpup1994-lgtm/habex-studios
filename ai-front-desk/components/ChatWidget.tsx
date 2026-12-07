"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Ticket = {
  id: string;
  language?: string;
  kind: "booking" | "lead" | "emergency";
  service?: string;
  preferred_time?: string;
  name: string;
  city?: string;
};
type Item =
  | { kind: "msg"; role: "user" | "assistant"; text: string }
  | { kind: "card"; ticket: Ticket }
  | { kind: "callback"; done?: boolean };

// Minimal, safe formatter for AI replies: **bold** and "- " / "* " bullet lines.
function Rich({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  const inline = (l: string, k: string) =>
    l.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
      seg.startsWith("**") && seg.endsWith("**") && seg.length > 4 ? <strong key={k + i}>{seg.slice(2, -2)}</strong> : <span key={k + i}>{seg}</span>
    );
  const flush = (k: string) => {
    if (bullets.length) {
      out.push(<ul key={"u" + k}>{bullets.map((b, i) => <li key={i}>{inline(b, k + "b" + i)}</li>)}</ul>);
      bullets = [];
    }
  };
  lines.forEach((l, i) => {
    const m = l.match(/^\s*[-*•]\s+(.*)$/);
    if (m) { bullets.push(m[1]); return; }
    flush(String(i));
    if (l.trim()) out.push(<p key={"p" + i}>{inline(l, "l" + i)}</p>);
  });
  flush("end");
  return <>{out}</>;
}

const PHONE = "(956) 555-0142";

const COPY = {
  en: {
    hello:
      "Hi! I'm Sol, the virtual front desk for Rio Grande Comfort AC. I can answer questions, give prices, and book a technician. How can I help?",
    chips: ["My AC is blowing warm air", "How much is a tune-up?", "Book a visit", "I smell gas"],
    placeholder: "Type your message…",
    online: "Online · replies instantly",
    hint: "Need AC help? Chat with us. ¡También en español!",
    booking: "Appointment request sent",
    lead: "Follow-up requested",
    emergency: "Handed to the on-call tech",
    ref: "Ref",
    callNow: "Call the 24/7 line",
    disclaimer: "Demo · AI can make mistakes. Fictional business.",
    cbTitle: "Leave your info and we'll reach out",
    cbName: "Your name",
    cbPhone: "Phone number",
    cbNote: "What do you need? (optional)",
    cbSend: "Request a callback",
    cbDone: "Got it! The office will contact you soon.",
    cbErr: "Please enter your name and a valid phone number.",
  },
  es: {
    hello:
      "¡Hola! Soy Sol, la recepción virtual de Rio Grande Comfort AC. Puedo contestar preguntas, darte precios y agendar un técnico. ¿En qué te ayudo?",
    chips: ["Mi aire echa aire caliente", "¿Cuánto cuesta el mantenimiento?", "Agendar una visita", "Huele a gas"],
    placeholder: "Escribe tu mensaje…",
    online: "En línea · responde al instante",
    hint: "¿Problemas con el aire? Escríbenos. Also in English!",
    booking: "Solicitud de cita enviada",
    lead: "Seguimiento solicitado",
    emergency: "Pasado al técnico de guardia",
    ref: "Ref",
    callNow: "Llama a la línea 24/7",
    disclaimer: "Demo · La IA puede equivocarse. Negocio ficticio.",
    cbTitle: "Déjanos tus datos y te contactamos",
    cbName: "Tu nombre",
    cbPhone: "Número de teléfono",
    cbNote: "¿Qué necesitas? (opcional)",
    cbSend: "Pedir que me llamen",
    cbDone: "¡Listo! La oficina te contactará pronto.",
    cbErr: "Escribe tu nombre y un número válido.",
  },
};

function Sun({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="5" fill="#2a1406" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="11.2" y="1.5" width="1.6" height="3.6" rx=".8" fill="#2a1406" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "es">("en");
  const [items, setItems] = useState<Item[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<string>("");
  const t = COPY[lang];

  // restore session
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("rgc-chat");
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.items)) setItems(s.items);
        if (s.lang === "es" || s.lang === "en") setLang(s.lang);
        if (typeof s.session === "string") sessionRef.current = s.session;
      }
    } catch {}
    if (!sessionRef.current) sessionRef.current = crypto.randomUUID();
    const h = setTimeout(() => setHint(true), 2500);
    return () => clearTimeout(h);
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("rgc-chat", JSON.stringify({ items, lang, session: sessionRef.current }));
    } catch {}
  }, [items, lang]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [items, busy, open]);

  const send = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || busy) return;
      const next: Item[] = [...items, { kind: "msg", role: "user", text: clean }];
      setItems(next);
      setInput("");
      setBusy(true);
      try {
        const history = [
          { role: "assistant", text: t.hello },
          ...next.filter((i): i is Extract<Item, { kind: "msg" }> => i.kind === "msg").map((m) => ({ role: m.role, text: m.text })),
        ];
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, session: sessionRef.current }),
        });
        const data = await res.json();
        const add: Item[] = [];
        for (const a of data.actions ?? []) if (a.ticket) add.push({ kind: "card", ticket: a.ticket });
        add.push({ kind: "msg", role: "assistant", text: data.reply ?? "…" });
        if (data.fallback) add.push({ kind: "callback" });
        setItems((cur) => [...cur, ...add]);
      } catch {
        setItems((cur) => [
          ...cur,
          { kind: "msg", role: "assistant", text: `Connection problem. Please call ${PHONE}, or leave your info below.` },
          { kind: "callback" },
        ]);
      } finally {
        setBusy(false);
      }
    },
    [busy, items, t.hello]
  );

  // allow the page's "try it" buttons to open the chat with a message
  useEffect(() => {
    const h = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      setOpen(true);
      setHint(false);
      if (msg) setTimeout(() => send(msg), 150);
    };
    window.addEventListener("rgc-chat", h);
    return () => window.removeEventListener("rgc-chat", h);
  }, [send]);

  const reset = () => {
    setItems([]);
    sessionRef.current = crypto.randomUUID();
    try { sessionStorage.removeItem("rgc-chat"); } catch {}
  };

  return (
    <>
      {open && (
        <div className="panel" role="dialog" aria-label="Chat with Rio Grande Comfort AC">
          <div className="panel-head">
            <div className="avatar"><Sun /></div>
            <div>
              <div className="t">Sol · Rio Grande Comfort</div>
              <div className="s"><i />{t.online}</div>
            </div>
            <div className="lang" style={{ marginLeft: "auto" }}>
              <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
              <button className={lang === "es" ? "on" : ""} onClick={() => setLang("es")}>ES</button>
            </div>
            <button className="x" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>

          <div className="msgs" ref={listRef}>
            <div className="m bot">{t.hello}</div>
            {items.map((it, i) =>
              it.kind === "msg" ? (
                <div key={i} className={`m ${it.role === "user" ? "user" : "bot"}`}>
                  {it.role === "user" ? it.text : <Rich text={it.text} />}
                </div>
              ) : it.kind === "callback" ? (
                <Callback key={i} done={!!it.done} t={t} lang={lang} session={sessionRef.current} onDone={() =>
                  setItems((cur) => cur.map((x, j) => (j === i ? { kind: "callback", done: true } : x)))
                } />
              ) : (
                <div key={i} className={`card ${it.ticket.kind}`}>
                  {(() => {
                    const tt = COPY[it.ticket.language === "es" ? "es" : it.ticket.language === "en" ? "en" : lang];
                    const meta = [it.ticket.service, it.ticket.preferred_time, it.ticket.city, `${tt.ref} ${it.ticket.id.slice(0, 8).toUpperCase()}`]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <>
                        <div className="h">
                          {it.ticket.kind === "booking" ? "📅" : it.ticket.kind === "lead" ? "📝" : "🚨"} {tt[it.ticket.kind]}
                        </div>
                        <div className="r">{meta}</div>
                        {it.ticket.kind === "emergency" && (
                          <div style={{ marginTop: 6 }}>
                            {tt.callNow}: <a href="tel:+19565550142">{PHONE}</a>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )
            )}
            {busy && (
              <div className="m bot"><span className="typing"><span /><span /><span /></span></div>
            )}
          </div>

          {items.length === 0 && (
            <div className="chips">
              {t.chips.map((c) => (
                <button key={c} onClick={() => send(c)}>{c}</button>
              ))}
            </div>
          )}

          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              maxLength={600}
              aria-label="Message"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="#2a1406" /></svg>
            </button>
          </form>
          <div className="disclaimer">
            {t.disclaimer}{" "}
            {items.length > 0 && (
              <button onClick={reset} style={{ border: 0, background: "none", color: "inherit", textDecoration: "underline", cursor: "pointer", font: "inherit" }}>
                {lang === "es" ? "Reiniciar" : "Restart"}
              </button>
            )}
          </div>
        </div>
      )}

      {!open && hint && (
        <div className="fab-hint" onClick={() => { setOpen(true); setHint(false); }}>{t.hint}</div>
      )}
      <button className="fab" onClick={() => { setOpen((o) => !o); setHint(false); }} aria-label="Open chat">
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>
        ) : (
          <>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v8a2.5 2.5 0 01-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 014 14.5v-9z" fill="#fff" /><circle cx="9" cy="9.5" r="1.2" fill="#0f3d3e" /><circle cx="12" cy="9.5" r="1.2" fill="#0f3d3e" /><circle cx="15" cy="9.5" r="1.2" fill="#0f3d3e" /></svg>
            <span className="dot" />
          </>
        )}
      </button>
    </>
  );
}

function Callback({ done, t, lang, session, onDone }: { done: boolean; t: (typeof COPY)["en"]; lang: string; session: string; onDone: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  if (done) return <div className="card lead"><div className="h">✅ {t.cbDone}</div></div>;
  return (
    <form
      className="card lead cb"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim() || phone.replace(/\D/g, "").length < 7) { setErr(t.cbErr); return; }
        setSending(true);
        try {
          const r = await fetch("/api/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, note, language: lang, session }),
          });
          if (r.ok) onDone(); else setErr(t.cbErr);
        } catch { setErr(t.cbErr); }
        finally { setSending(false); }
      }}
    >
      <div className="h">📞 {t.cbTitle}</div>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.cbName} maxLength={80} />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.cbPhone} inputMode="tel" maxLength={30} />
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.cbNote} maxLength={300} />
      {err && <div className="r" style={{ color: "var(--red)" }}>{err}</div>}
      <button className="btn" type="submit" disabled={sending}>{t.cbSend}</button>
    </form>
  );
}
