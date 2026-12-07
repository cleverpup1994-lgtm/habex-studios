import ChatWidget from "@/components/ChatWidget";
import TryButton from "@/components/TryButton";
import { BUSINESS, SERVICES } from "@/lib/kb";

function SunMark() {
  return (
    <svg className="sunmark" viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#0f3d3e" />
      <circle cx="20" cy="22" r="8" fill="#f2994a" />
      <rect x="6" y="24" width="28" height="10" fill="#0f3d3e" />
      <path d="M8 27h24M11 31h18" stroke="#f2994a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const TRY = [
  "My AC is blowing warm air and it's 98° outside",
  "¿Cuánto cuesta un mantenimiento?",
  "I want to book a tune-up for Thursday morning",
  "Do you offer financing on a new unit?",
  "Hay olor a gas en la cocina",
  "Can I talk to a real person?",
];

export default function Home() {
  return (
    <>
      <div className="ribbon">
        <b>Portfolio demo:</b> a fictional HVAC company with a working AI front desk.{" "}
        Try the chat bubble, then see what it captured on the <a href="/admin">owner dashboard →</a>
      </div>

      <div className="wrap">
        <nav className="nav">
          <a className="brand" href="/"><SunMark />{BUSINESS.name}</a>
          <div className="nav-links">
            <a className="hide-sm" href="#services">Services</a>
            <a className="hide-sm" href="#how">How the AI works</a>
            <a className="hide-sm" href="/admin">Dashboard</a>
            <TryButton className="btn">Chat now</TryButton>
          </div>
        </nav>

        <header className="hero">
          <div className="hero-inner">
            <span className="eyebrow">McAllen · Edinburg · Mission · Harlingen</span>
            <h1>Cool air back <em>today</em>.<br />Bilingual help 24/7.</h1>
            <p>
              Ask about prices, book a technician or report an emergency, in English or Spanish. Our AI front desk
              answers instantly and passes urgent calls to a real tech.
            </p>
            <div className="cta">
              <TryButton className="btn" msg="Hi! My AC isn't cooling. Can someone come out?">Book a repair</TryButton>
              <TryButton className="btn ghost" msg="Hola, ¿qué servicios tienen?">Habla en español</TryButton>
            </div>
            <div className="stats">
              <div><b>&lt; 5 sec</b>average reply</div>
              <div><b>EN / ES</b>auto-detects language</div>
              <div><b>24/7</b>bookings &amp; emergencies</div>
            </div>
          </div>
        </header>

        <section id="services">
          <div className="sec-head">
            <h2>Services &amp; prices</h2>
            <p>The chatbot quotes straight from this list, so it never makes up a price.</p>
          </div>
          <div className="grid">
            {SERVICES.map((s) => (
              <div className="svc" key={s.id}>
                <h3>{s.en}</h3>
                <div className="es">{s.es}</div>
                <div className="price">{s.price}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="how">
          <div className="sec-head">
            <h2>How the AI front desk works</h2>
            <p>Built for a home-services business, and it works the same way for cleaning, plumbing, salons or clinics.</p>
          </div>
          <div className="how">
            <div><div className="n">01</div><h3>Answers from your info</h3><p>Prices, hours, service area and FAQs come from a knowledge base the owner controls.</p></div>
            <div><div className="n">02</div><h3>Books appointments</h3><p>Collects name, phone, city, service and time, then saves a request for the office.</p></div>
            <div><div className="n">03</div><h3>Flags emergencies</h3><p>Gas smell, smoke or no AC with a vulnerable person? Safety steps first, then a hand-off to a human.</p></div>
            <div><div className="n">04</div><h3>Captures leads</h3><p>Every conversation turns into a clean summary on the owner dashboard, ready to call back.</p></div>
          </div>
        </section>

        <section>
          <div className="sec-head">
            <h2>Try these</h2>
            <p>Tap one to open the chat with that message.</p>
          </div>
          <div className="try">
            {TRY.map((m) => <TryButton key={m} msg={m}>{m}</TryButton>)}
          </div>
        </section>
      </div>

      <footer>
        <div className="wrap">
          <div>© {new Date().getFullYear()} {BUSINESS.name}, a fictional business for demo purposes.</div>
          <div>Built by Abel Rios Jr. · Next.js · Gemini · Supabase</div>
        </div>
      </footer>

      <ChatWidget />
    </>
  );
}
