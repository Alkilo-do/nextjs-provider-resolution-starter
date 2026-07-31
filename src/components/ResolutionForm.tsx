"use client";

import { useState } from "react";

type ResolutionOption = {
  optionId: string;
  provider: { id: string; displayName: string };
  slot: { start: string };
  score: number;
  matchedConstraints: string[];
  reason: string;
};

type Resolution = {
  resolutionId: string;
  status: string;
  expiresAt: string;
  summary: {
    providersScanned: number;
    eligibleProviders: number;
    providersWithAvailability: number;
  };
  options: ResolutionOption[];
  exclusions: Record<string, number>;
};

const card: React.CSSProperties = {
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  padding: 20,
  marginBottom: 16,
  background: "#fff",
};

const btn: React.CSSProperties = {
  padding: "10px 20px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 14,
};

export default function ResolutionForm() {
  const [serviceId, setServiceId] = useState("svc_therapy");
  const [lang, setLang] = useState("es");
  const [modality, setModality] = useState("virtual");
  const [newClients, setNewClients] = useState(true);
  const [dayPart, setDayPart] = useState("afternoon");
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });
  const [dateTo, setDateTo] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });

  const [loading, setLoading] = useState(false);
  const [resolution, setResolution] = useState<Resolution | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ResolutionOption | null>(null);

  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [booking, setBooking] = useState<Record<string, unknown> | null>(null);

  async function resolve() {
    setLoading(true);
    setError(null);
    setResolution(null);
    setSelected(null);
    setBooking(null);
    try {
      const res = await fetch("/api/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          dateRange: { from: dateFrom, to: dateTo, timezone: "America/New_York" },
          constraints: {
            languageCodes: lang ? { anyOf: [lang] } : undefined,
            modalityCodes: modality ? { anyOf: [modality] } : undefined,
            acceptsNewClients: newClients || undefined,
          },
          preferences: { dayParts: dayPart ? [dayPart] : [], earliestAvailable: true },
          limit: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Resolution failed");
      setResolution(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function confirm() {
    if (!resolution || !selected || !custName || !custEmail) return;
    setConfirming(true);
    try {
      const res = await fetch("/api/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolutionId: resolution.resolutionId,
          optionId: selected.optionId,
          customer: { name: custName, email: custEmail },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Confirmation failed");
      setBooking(data.data ?? data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div>
      {/* Step 1: Resolution form */}
      <div style={card}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>① Customer need</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>SERVICE</div>
            <select value={serviceId} onChange={e => setServiceId(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }}>
              <option value="svc_therapy">Therapy</option>
              <option value="svc_coaching">Coaching</option>
              <option value="svc_psychiatry">Psychiatry</option>
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>LANGUAGE</div>
            <select value={lang} onChange={e => setLang(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }}>
              <option value="">Any</option>
              <option value="es">Spanish</option>
              <option value="en">English</option>
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>MODALITY</div>
            <select value={modality} onChange={e => setModality(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }}>
              <option value="">Any</option>
              <option value="virtual">Virtual</option>
              <option value="in_person">In person</option>
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>PREFERRED TIME</div>
            <select value={dayPart} onChange={e => setDayPart(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }}>
              <option value="">No preference</option>
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>FROM</div>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }} />
          </label>
          <label>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>TO</div>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0" }} />
          </label>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <input type="checkbox" checked={newClients} onChange={e => setNewClients(e.target.checked)} />
          <span style={{ fontSize: 14 }}>Accepting new clients only</span>
        </label>
        <button onClick={resolve} disabled={loading}
          style={{ ...btn, background: "#0d9488", color: "#fff", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Resolving…" : "▶ Run resolution"}
        </button>
      </div>

      {error && (
        <div style={{ ...card, borderColor: "#fca5a5", background: "#fff5f5", color: "#dc2626" }}>
          ⚠ {error}
        </div>
      )}

      {/* Step 2: Results */}
      {resolution && !booking && (
        <div style={card}>
          <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>② Provider options</h2>
          <p style={{ color: "#64748b", marginBottom: 16, fontSize: 13 }}>
            {resolution.summary.providersScanned} scanned →{" "}
            {resolution.summary.eligibleProviders} eligible →{" "}
            {resolution.summary.providersWithAvailability} with availability →{" "}
            {resolution.options.length} options returned
          </p>
          {resolution.options.length === 0 && (
            <p style={{ color: "#64748b" }}>No providers matched. Try relaxing a constraint.</p>
          )}
          {resolution.options.map((opt) => (
            <div key={opt.optionId}
              onClick={() => setSelected(opt)}
              style={{
                ...card,
                cursor: "pointer",
                borderColor: selected?.optionId === opt.optionId ? "#0d9488" : "#e2e8f0",
                background: selected?.optionId === opt.optionId ? "#f0fdfa" : "#fff",
                marginBottom: 10,
              }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <strong style={{ fontSize: 16 }}>{opt.provider.displayName}</strong>
                  <div style={{ color: "#0d9488", fontWeight: 600, marginTop: 2 }}>
                    {new Date(opt.slot.start).toLocaleString("en-US", {
                      weekday: "short", month: "short", day: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </div>
                </div>
                <span style={{
                  width: 44, height: 44, borderRadius: "50%", display: "flex",
                  alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 16,
                  border: "2px solid #0d9488", color: "#0d9488",
                }}>
                  {opt.score}
                </span>
              </div>
              <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
                {opt.matchedConstraints.map(c => (
                  <span key={c} style={{
                    fontSize: 11, padding: "2px 8px", borderRadius: 99,
                    background: "#f0fdfa", border: "1px solid #99f6e4", color: "#0f766e",
                  }}>{c}</span>
                ))}
              </div>
              {opt.reason && (
                <p style={{ margin: "8px 0 0", fontSize: 12, color: "#64748b", fontStyle: "italic" }}>
                  {opt.reason}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Step 3: Confirm */}
      {selected && !booking && (
        <div style={card}>
          <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>③ Confirm booking</h2>
          <p style={{ color: "#64748b", marginBottom: 16, fontSize: 13 }}>
            Creating a resolution does not create a booking.
            Confirmation is a separate, explicit, idempotent operation.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <label>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>CUSTOMER NAME</div>
              <input value={custName} onChange={e => setCustName(e.target.value)}
                placeholder="Jane Smith"
                style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
            </label>
            <label>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#64748b" }}>CUSTOMER EMAIL</div>
              <input type="email" value={custEmail} onChange={e => setCustEmail(e.target.value)}
                placeholder="jane@example.com"
                style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
            </label>
          </div>
          <button onClick={confirm} disabled={confirming || !custName || !custEmail}
            style={{ ...btn, background: "#0d9488", color: "#fff", opacity: confirming || !custName || !custEmail ? 0.6 : 1 }}>
            {confirming ? "Confirming…" : "✓ Confirm booking"}
          </button>
        </div>
      )}

      {/* Step 4: Confirmed */}
      {booking && (
        <div style={{ ...card, borderColor: "#6ee7b7", background: "#f0fdfa" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "#0d9488" }}>✓ Booking created</h2>
          <pre style={{ background: "#fff", padding: 16, borderRadius: 8, fontSize: 12, overflow: "auto" }}>
            {JSON.stringify(booking, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
