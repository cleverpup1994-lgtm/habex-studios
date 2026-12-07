"use client";

import { useEffect, useMemo, useState } from "react";

type Ticket = {
  id: string;
  kind: "booking" | "lead" | "emergency";
  created_at: string;
  name: string;
  phone: string;
  city?: string;
  service?: string;
  preferred_time?: string;
  summary: string;
  language?: string;
  status: string;
};

const LABEL = { booking: "Booking", lead: "Lead", emergency: "Emergency" } as const;

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export default function Admin() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [storage, setStorage] = useState("");
  const [tab, setTab] = useState<"all" | Ticket["kind"]>("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await fetch("/api/admin", { cache: "no-store" });
      const d = await r.json();
      setTickets(d.tickets ?? []);
      setStorage(d.storage ?? "");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
    const i = setInterval(load, 8000);
    return () => clearInterval(i);
  }, []);

  const shown = useMemo(() => (tab === "all" ? tickets : tickets.filter((t) => t.kind === tab)), [tickets, tab]);
  const count = (k: Ticket["kind"]) => tickets.filter((t) => t.kind === k).length;
  const open = tickets.filter((t) => t.status === "new").length;

  const update = async (id: string, status: string) => {
    setTickets((cur) => cur.map((t) => (t.id === id ? { ...t, status } : t)));
    await fetch("/api/admin", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
  };

  return (
    <div className="wrap" style={{ paddingBottom: 60 }}>
      <div className="admin-top">
        <div>
          <a href="/" style={{ color: "var(--muted)", fontSize: 14 }}>← Back to site</a>
          <h1>Owner dashboard</h1>
        </div>
        <button className="btn ghost" onClick={load}>Refresh</button>
      </div>

      <div className="note">
        Everything the AI front desk captured. It refreshes every few seconds, so open the chat on the main site in
        another tab and watch requests appear here. Phone numbers are masked on this public demo.
        {storage === "memory" && " Demo storage resets now and then."}
      </div>

      <div className="kpis">
        <div className="kpi"><b>{count("booking")}</b><span>Appointment requests</span></div>
        <div className="kpi"><b>{count("lead")}</b><span>Leads to follow up</span></div>
        <div className="kpi"><b style={{ color: "var(--red)" }}>{count("emergency")}</b><span>Emergency hand-offs</span></div>
        <div className="kpi"><b>{open}</b><span>Not contacted yet</span></div>
      </div>

      <div className="tabs">
        {(["all", "booking", "lead", "emergency"] as const).map((k) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {k === "all" ? "All" : (k === "emergency" ? "Emergencies" : LABEL[k] + "s")}
          </button>
        ))}
      </div>

      <div className="rows">
        {loading && <div className="note">Loading…</div>}
        {!loading && shown.length === 0 && <div className="note">Nothing here yet. Try the chat!</div>}
        {shown.map((t) => (
          <div className="row" key={t.id}>
            <div>
              <div className="top">
                <span className={`tag ${t.kind}`}>{LABEL[t.kind]}</span>
                <span className="who">{t.name}</span>
                <span className="meta">· {t.phone}{t.city ? ` · ${t.city}` : ""} · {t.language === "es" ? "Spanish" : "English"} · {ago(t.created_at)}</span>
              </div>
              {(t.service || t.preferred_time) && (
                <div className="meta" style={{ marginTop: 4 }}>
                  {[t.service, t.preferred_time].filter(Boolean).join(" · ")}
                </div>
              )}
              <div className="sum">{t.summary}</div>
            </div>
            <select value={t.status} onChange={(e) => update(t.id, e.target.value)} aria-label="Status">
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="scheduled">Scheduled</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
