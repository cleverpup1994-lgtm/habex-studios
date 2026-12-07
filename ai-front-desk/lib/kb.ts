// Knowledge base for the demo business. Everything the bot is allowed to say about
// prices, hours and policies lives here, so it never invents numbers.
// This is a fictional demo company.

export const BUSINESS = {
  name: "Rio Grande Comfort AC",
  tagline: "Heating & cooling for the Rio Grande Valley",
  phone: "(956) 555-0142",
  email: "service@riograndecomfort.example",
  area: ["McAllen", "Edinburg", "Mission", "Pharr", "Weslaco", "Harlingen"],
  hours: "Mon–Sat 7:00 AM – 7:00 PM. 24/7 emergency line for no-cooling or no-heat calls.",
};

export const SERVICES = [
  { id: "diagnostic", en: "AC / heating diagnostic visit", es: "Visita de diagnóstico de AC / calefacción", price: "$89 (waived if you approve the repair)" },
  { id: "tuneup", en: "Seasonal tune-up (AC or furnace)", es: "Mantenimiento de temporada (AC o calefacción)", price: "$119 per system" },
  { id: "plan", en: "Comfort Club maintenance plan (2 tune-ups/yr, 15% off repairs, priority scheduling)", es: "Plan Comfort Club (2 mantenimientos al año, 15% de descuento en reparaciones, prioridad)", price: "$16/month" },
  { id: "refrigerant", en: "Refrigerant leak check & recharge", es: "Revisión de fugas y recarga de refrigerante", price: "from $250, quoted on site" },
  { id: "capacitor", en: "Capacitor / contactor replacement", es: "Cambio de capacitor / contactor", price: "$165–$245 installed" },
  { id: "ductclean", en: "Duct cleaning (up to 12 vents)", es: "Limpieza de ductos (hasta 12 rejillas)", price: "$349" },
  { id: "install", en: "New AC system install (free in-home estimate)", es: "Instalación de sistema nuevo (estimado gratis en casa)", price: "systems typically $6,500–$12,000; financing available" },
  { id: "emergency", en: "After-hours emergency service", es: "Servicio de emergencia fuera de horario", price: "$149 after-hours trip fee + repair" },
];

export const FAQ = [
  { q: "Do you offer financing?", a: "Yes, on new systems, with approved credit. Details are given during the free install estimate." },
  { q: "How fast can you come out?", a: "Usually same-day or next-day during business hours. Comfort Club members get priority. No-cooling calls in summer are treated as urgent." },
  { q: "Are you licensed and insured?", a: "Yes, licensed and insured in Texas. (Demo company: license number not shown.)" },
  { q: "What brands do you service?", a: "All major brands, including Carrier, Trane, Lennox, Goodman, Rheem and others." },
  { q: "Warranty?", a: "1-year labor warranty on repairs; manufacturer parts warranty applies. New installs include a 10-year parts warranty when registered." },
  { q: "Payment?", a: "Card, cash or check, paid when the work is done." },
  { q: "How often should I change my filter?", a: "Every 1–3 months. In the Valley's summer, monthly is best for 1-inch filters." },
];

export const EMERGENCY_SIGNS =
  "gas smell, burning smell, smoke, sparks, CO alarm, water flooding from the unit, no cooling with someone elderly/infant/sick at home, or indoor temperature over 90°F";

export function knowledgeText() {
  const svc = SERVICES.map((s) => `- ${s.en} / ${s.es}: ${s.price}`).join("\n");
  const faq = FAQ.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n");
  return `BUSINESS: ${BUSINESS.name} (${BUSINESS.tagline})
Phone: ${BUSINESS.phone} | Email: ${BUSINESS.email}
Service area: ${BUSINESS.area.join(", ")}
Hours: ${BUSINESS.hours}

SERVICES & PRICES:
${svc}

FAQ:
${faq}

EMERGENCY SIGNS: ${EMERGENCY_SIGNS}`;
}
