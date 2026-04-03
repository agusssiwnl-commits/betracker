import { useState, useMemo, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";

function calcSurebet2(c1, c2, stake) {
  const margin = 1 / c1 + 1 / c2;
  if (margin >= 1) return null;
  const profit_pct = (1 / margin - 1) * 100;
  const s1 = stake / (c1 * margin);
  const s2 = stake / (c2 * margin);
  const ganancia = stake / margin - stake;
  return { margin, profit_pct, s1, s2, ganancia };
}

function calcSurebet3(c1, c2, c3, stake) {
  const margin = 1 / c1 + 1 / c2 + 1 / c3;
  if (margin >= 1) return null;
  const profit_pct = (1 / margin - 1) * 100;
  const s1 = stake / (c1 * margin);
  const s2 = stake / (c2 * margin);
  const s3 = stake / (c3 * margin);
  const ganancia = stake / margin - stake;
  return { margin, profit_pct, s1, s2, s3, ganancia };
}

const fmt = (n) => Number(n).toFixed(2);

const DEFAULT_CASAS = ["Bet365", "Betfair", "Codere", "Bwin", "Unibet", "William Hill"];

const DEPORTES = [
  "⚽ Fútbol", "🎾 Tenis", "🏀 Baloncesto", "🏈 Fútbol Americano",
  "⚾ Béisbol", "🏒 Hockey", "🥊 Boxeo / MMA", "🏇 Hípica",
  "🎱 Snooker", "🏐 Voleibol", "🏉 Rugby", "🎮 Esports", "Otro"
];

const EMPTY_FORM = {
  fecha: new Date().toISOString().slice(0, 10),
  evento: "",
  deporte: "⚽ Fútbol",
  casa: DEFAULT_CASAS[0],
  stake: "",
  cuota: "",
  resultado: "pendiente",
  ganancia: "",
  notas: "",
};

function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);

  return [value, setValue];
}

function ApuestaForm({ form, setForm, casas, onSave, onCancel, isEdit }) {
  return (
    <div style={{
      background: "#0c0f1c",
      border: `1px solid ${isEdit ? "#2a4060" : "#1e2444"}`,
      borderRadius: 12, padding: 20, marginBottom: 16, animation: "fadeUp 0.2s ease"
    }}>
      <div style={{
        fontFamily: "'Barlow Condensed', sans-serif", fontSize: 12,
        color: isEdit ? "#4a8cff" : "#e03050", letterSpacing: "0.12em",
        fontWeight: 700, marginBottom: 16
      }}>
        {isEdit ? "✏️  EDITAR APUESTA" : "NUEVA APUESTA"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div className="label">FECHA</div>
            <input className="inp" type="date" value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="label">DEPORTE / CATEGORÍA</div>
            <select className="inp" value={form.deporte} onChange={e => setForm(f => ({ ...f, deporte: e.target.value }))}>
              {DEPORTES.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 2 }}>
            <div className="label">EVENTO</div>
            <input className="inp" placeholder="ej. Real Madrid vs Barcelona" value={form.evento} onChange={e => setForm(f => ({ ...f, evento: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="label">CASA</div>
            <select className="inp" value={form.casa} onChange={e => setForm(f => ({ ...f, casa: e.target.value }))}>
              {casas.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 100px" }}>
            <div className="label">STAKE (€)</div>
            <input className="inp" type="number" placeholder="50" value={form.stake} onChange={e => setForm(f => ({ ...f, stake: e.target.value }))} />
          </div>
          <div style={{ flex: "1 1 100px" }}>
            <div className="label">CUOTA</div>
            <input className="inp" type="number" placeholder="2.10" step="0.01" value={form.cuota} onChange={e => setForm(f => ({ ...f, cuota: e.target.value }))} />
          </div>
          <div style={{ flex: "1 1 120px" }}>
            <div className="label">RESULTADO</div>
            <select className="inp" value={form.resultado} onChange={e => setForm(f => ({ ...f, resultado: e.target.value }))}>
              <option value="pendiente">Pendiente</option>
              <option value="ganada">Ganada</option>
              <option value="perdida">Perdida</option>
            </select>
          </div>
          <div style={{ flex: "1 1 120px" }}>
            <div className="label">GANANCIA / PÉRD. (€)</div>
            <input className="inp" type="number" placeholder="ej. 12.50 o -50" value={form.ganancia} onChange={e => setForm(f => ({ ...f, ganancia: e.target.value }))} />
          </div>
        </div>
        <div>
          <div className="label">NOTAS</div>
          <input className="inp" placeholder="Opcional..." value={form.notas} onChange={e => setForm(f => ({ ...f, notas: e.target.value }))} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-blue" style={{ flex: 1 }} onClick={onSave}>
            {isEdit ? "💾  GUARDAR CAMBIOS" : "GUARDAR APUESTA"}
          </button>
          <button className="btn-ghost" onClick={onCancel}>CANCELAR</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("calc");
  const [mode, setMode] = useState("2");

  // Persistencia con localStorage
  const [casas, setCasas] = useLocalStorage("bt_casas", DEFAULT_CASAS);
  const [apuestas, setApuestas] = useLocalStorage("bt_apuestas", []);
  const [nuevaCasa, setNuevaCasa] = useState("");

  const [c1, setC1] = useState("");
  const [c2, setC2] = useState("");
  const [c3, setC3] = useState("");
  const [stake, setStake] = useState("100");
  const [casa1, setCasa1] = useState(DEFAULT_CASAS[0]);
  const [casa2, setCasa2] = useState(DEFAULT_CASAS[1]);
  const [casa3, setCasa3] = useState(DEFAULT_CASAS[2]);

  const [newForm, setNewForm] = useState({ ...EMPTY_FORM });
  const [showNew, setShowNew] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  const result2 = useMemo(() => {
    const v1 = parseFloat(c1), v2 = parseFloat(c2), s = parseFloat(stake);
    if (!v1 || !v2 || !s || v1 < 1 || v2 < 1) return null;
    return calcSurebet2(v1, v2, s);
  }, [c1, c2, stake]);

  const result3 = useMemo(() => {
    const v1 = parseFloat(c1), v2 = parseFloat(c2), v3 = parseFloat(c3), s = parseFloat(stake);
    if (!v1 || !v2 || !v3 || !s || v1 < 1 || v2 < 1 || v3 < 1) return null;
    return calcSurebet3(v1, v2, v3, s);
  }, [c1, c2, c3, stake]);

  const result = mode === "2" ? result2 : result3;

  const stats = useMemo(() => {
    const ganadas = apuestas.filter(a => a.resultado === "ganada");
    const totalStake = apuestas.reduce((s, a) => s + (parseFloat(a.stake) || 0), 0);
    const totalGanancia = apuestas.reduce((s, a) => s + (parseFloat(a.ganancia) || 0), 0);
    const roi = totalStake > 0 ? (totalGanancia / totalStake) * 100 : 0;
    const porDeporte = {};
    apuestas.forEach(a => {
      const d = a.deporte || "Otro";
      if (!porDeporte[d]) porDeporte[d] = { count: 0, ganancia: 0 };
      porDeporte[d].count++;
      porDeporte[d].ganancia += parseFloat(a.ganancia) || 0;
    });
    return { total: apuestas.length, ganadas: ganadas.length, totalStake, totalGanancia, roi, porDeporte };
  }, [apuestas]);

  const chartData = useMemo(() => {
    let acum = 0;
    return apuestas
      .filter(a => a.resultado !== "pendiente")
      .map((a, i) => {
        acum += parseFloat(a.ganancia) || 0;
        return { name: `#${i + 1}`, ganancia: parseFloat(fmt(acum)) };
      });
  }, [apuestas]);

  const handleAddCasa = () => {
    const nombre = nuevaCasa.trim();
    if (!nombre || casas.includes(nombre)) return;
    setCasas(prev => [...prev, nombre]);
    setNuevaCasa("");
  };

  const handleSaveNew = () => {
    if (!newForm.evento || !newForm.stake) return;
    setApuestas(prev => [{ ...newForm, id: Date.now() }, ...prev]);
    setNewForm({ ...EMPTY_FORM, casa: casas[0] || "" });
    setShowNew(false);
  };

  const handleStartEdit = (a) => {
    setEditId(a.id);
    setEditForm({ ...a });
    setShowNew(false);
  };

  const handleSaveEdit = () => {
    if (!editForm.evento || !editForm.stake) return;
    setApuestas(prev => prev.map(a => a.id === editId ? { ...editForm } : a));
    setEditId(null);
    setEditForm(null);
  };

  const handleDelete = (id) => setApuestas(prev => prev.filter(a => a.id !== id));

  return (
    <div style={{ minHeight: "100vh", background: "#07080f", color: "#e4e8f5", fontFamily: "'Barlow','Segoe UI',sans-serif", paddingBottom: 50 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        input,select,button{font-family:inherit}
        input{outline:none}select{outline:none}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:#1e2240;border-radius:2px}
        .header-bar{background:linear-gradient(90deg,#0d1333 0%,#0a0f1f 60%,#1a0a0f 100%);border-bottom:1px solid #1a1e35;padding:0 24px}
        .logo{font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:800;letter-spacing:0.04em;padding:20px 0 8px;display:flex;align-items:center}
        .logo-bet{color:#e03050}.logo-tracker{color:#4a8cff}
        .logo-dot{width:7px;height:7px;background:#e03050;border-radius:50%;margin:0 2px 2px 6px;display:inline-block}
        .tabs{display:flex;gap:0;overflow-x:auto}
        .tab-btn{background:none;border:none;cursor:pointer;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:0.1em;padding:10px 18px;color:#3a4060;transition:all 0.2s;border-bottom:2px solid transparent;white-space:nowrap}
        .tab-btn.active{color:#4a8cff;border-bottom-color:#4a8cff}
        .tab-btn:hover:not(.active){color:#7080b0}
        .inp{background:#0d1020;border:1px solid #1e2444;border-radius:7px;color:#e4e8f5;font-size:14px;padding:10px 13px;width:100%;transition:border 0.2s}
        .inp:focus{border-color:#4a8cff}
        .inp::placeholder{color:#2a3050}
        select.inp option{background:#0d1020}
        .btn-primary{background:linear-gradient(135deg,#c02040,#e03050);color:#fff;border:none;border-radius:7px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:0.1em;padding:11px 22px;cursor:pointer;transition:all 0.15s;box-shadow:0 2px 12px rgba(224,48,80,0.25)}
        .btn-primary:hover{background:linear-gradient(135deg,#d02550,#f04060);transform:translateY(-1px)}
        .btn-blue{background:linear-gradient(135deg,#2a5cd0,#4a8cff);color:#fff;border:none;border-radius:7px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:0.1em;padding:11px 22px;cursor:pointer;transition:all 0.15s;box-shadow:0 2px 12px rgba(74,140,255,0.2)}
        .btn-blue:hover{background:linear-gradient(135deg,#3a6ce0,#5a9cff);transform:translateY(-1px)}
        .btn-ghost{background:none;border:1px solid #1e2444;border-radius:7px;color:#4a5070;font-size:12px;padding:6px 12px;cursor:pointer;transition:all 0.15s}
        .btn-ghost:hover{border-color:#3a4880;color:#8090c0}
        .btn-icon{background:none;border:1px solid #1a2030;border-radius:6px;color:#3a4060;font-size:13px;padding:5px 8px;cursor:pointer;transition:all 0.15s;line-height:1}
        .btn-icon.edit:hover{border-color:#2a5cd0;color:#4a8cff;background:#0a1020}
        .btn-icon.del:hover{border-color:#5a1020;color:#e03050;background:#100810}
        .mode-btn{background:none;border:1px solid #1a1e35;border-radius:6px;color:#3a4060;font-size:12px;font-weight:600;letter-spacing:0.06em;padding:7px 16px;cursor:pointer;transition:all 0.15s}
        .mode-btn.active{background:#0d1333;border-color:#4a8cff;color:#4a8cff}
        .mode-btn:hover:not(.active){border-color:#2a3060;color:#6070a0}
        .result-sure{background:linear-gradient(135deg,#060d1a,#0a0d14);border:1px solid #1a4060;border-radius:12px;padding:20px 22px;margin-top:20px;animation:fadeUp 0.3s ease}
        .result-no{background:#100610;border:1px solid #2a1020;border-radius:12px;padding:20px 22px;margin-top:20px;animation:fadeUp 0.3s ease}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .stat-card{background:#0c0f1c;border:1px solid #171c30;border-radius:10px;padding:16px 18px}
        .badge{display:inline-block;border-radius:4px;font-size:10px;font-weight:700;padding:2px 8px;letter-spacing:0.08em}
        .badge-ganada{background:#0a1e2a;color:#40b0ff;border:1px solid #1a4060}
        .badge-perdida{background:#1a0810;color:#e05070;border:1px solid #3a1020}
        .badge-pendiente{background:#141020;color:#8060c0;border:1px solid #2a1a40}
        .badge-dep{display:inline-block;background:#0d1020;border:1px solid #1e2444;border-radius:4px;font-size:10px;color:#5060a0;padding:2px 7px}
        .casa-tag{display:inline-flex;align-items:center;gap:6px;background:#0d1020;border:1px solid #1e2444;border-radius:20px;padding:5px 12px;font-size:12px;color:#6070a0}
        .casa-tag-del{background:none;border:none;color:#3a4060;cursor:pointer;font-size:14px;line-height:1;padding:0;transition:color 0.15s}
        .casa-tag-del:hover{color:#e03050}
        .divider{height:1px;background:#111828;margin:20px 0}
        .label{font-size:10px;color:#2e3858;letter-spacing:0.12em;font-weight:600;margin-bottom:5px}
        .apuesta-card{background:#0c0f1c;border:1px solid #151928;border-radius:10px;padding:14px 16px;transition:border-color 0.15s}
        .apuesta-card:hover{border-color:#2a3060}
        .sport-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #111828}
        .sport-row:last-child{border-bottom:none}
        .pulsedot{width:8px;height:8px;border-radius:50%;background:#40b0ff;animation:pulse 2s infinite}
        @keyframes pulse{0%{box-shadow:0 0 0 0 rgba(64,176,255,0.4)}70%{box-shadow:0 0 0 7px rgba(64,176,255,0)}100%{box-shadow:0 0 0 0 rgba(64,176,255,0)}}
        .reddot{background:#e03050;animation:pulse-red 2s infinite}
        @keyframes pulse-red{0%{box-shadow:0 0 0 0 rgba(224,48,80,0.4)}70%{box-shadow:0 0 0 7px rgba(224,48,80,0)}100%{box-shadow:0 0 0 0 rgba(224,48,80,0)}}
        .save-indicator{position:fixed;bottom:20px;right:20px;background:#0d1333;border:1px solid #1a4060;border-radius:8px;padding:8px 14px;font-size:11px;color:#4a8cff;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.08em;animation:fadeUp 0.3s ease;z-index:999}
      `}</style>

      {/* HEADER */}
      <div className="header-bar">
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div className="logo">
            <span className="logo-bet">BET</span><span className="logo-tracker">TRACKER</span>
            <span className="logo-dot" />
          </div>
          <div className="tabs">
            {[["calc","CALCULADORA"],["registro","REGISTRO"],["stats","ESTADÍSTICAS"],["casas","MIS CASAS"]].map(([k,l]) => (
              <button key={k} className={`tab-btn${tab===k?" active":""}`} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 20px" }}>

        {/* ══ CALCULADORA ══ */}
        {tab === "calc" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <button className={`mode-btn${mode==="2"?" active":""}`} onClick={() => setMode("2")}>2 RESULTADOS</button>
              <button className={`mode-btn${mode==="3"?" active":""}`} onClick={() => setMode("3")}>3 RESULTADOS (1X2)</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: mode==="3" ? "RESULTADO 1 — LOCAL" : "RESULTADO 1", casa: casa1, setCasa: setCasa1, val: c1, setVal: setC1 },
                { label: mode==="3" ? "RESULTADO 2 — EMPATE" : "RESULTADO 2", casa: casa2, setCasa: setCasa2, val: c2, setVal: setC2 },
                ...(mode==="3" ? [{ label: "RESULTADO 3 — VISITANTE", casa: casa3, setCasa: setCasa3, val: c3, setVal: setC3 }] : []),
              ].map((item, i) => (
                <div key={i}>
                  <div className="label">{item.label}</div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <select className="inp" style={{ flex: "0 0 150px" }} value={item.casa} onChange={e => item.setCasa(e.target.value)}>
                      {casas.map(c => <option key={c}>{c}</option>)}
                      {casas.length === 0 && <option value="">Sin casas</option>}
                    </select>
                    <input className="inp" type="number" min="1" step="0.01" placeholder="Cuota  ej. 2.10" value={item.val} onChange={e => item.setVal(e.target.value)} />
                  </div>
                </div>
              ))}
              <div>
                <div className="label">STAKE TOTAL (€)</div>
                <input className="inp" type="number" min="1" placeholder="100" value={stake} onChange={e => setStake(e.target.value)} />
              </div>
            </div>

            {result !== null ? (
              <div className="result-sure">
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                  <div className="pulsedot" />
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 700, color: "#4a8cff", letterSpacing: "0.1em" }}>SUREBET DETECTADA</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
                  <div style={{ background: "#07080f", borderRadius: 8, padding: "14px 16px", border: "1px solid #1a2a3a" }}>
                    <div className="label">GANANCIA NETA</div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: "#4a8cff" }}>€{fmt(result.ganancia)}</div>
                  </div>
                  <div style={{ background: "#07080f", borderRadius: 8, padding: "14px 16px", border: "1px solid #1a2a3a" }}>
                    <div className="label">ROI</div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: "#4a8cff" }}>+{fmt(result.profit_pct)}%</div>
                  </div>
                </div>
                <div style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 9, borderTop: "1px solid #111828", paddingTop: 16 }}>
                  {[
                    { c: casa1, s: result.s1, cuota: c1 },
                    { c: casa2, s: result.s2, cuota: c2 },
                    ...(mode==="3" && result.s3 ? [{ c: casa3, s: result.s3, cuota: c3 }] : []),
                  ].map((row, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <div style={{ width: 4, height: 4, background: "#4a8cff", borderRadius: "50%" }} />
                        <span style={{ color: "#5060a0" }}>Apostar en </span>
                        <span style={{ color: "#8090c0", fontWeight: 600 }}>{row.c}</span>
                        <span style={{ color: "#3a4060" }}>@ {row.cuota}</span>
                      </div>
                      <span style={{ color: "#e4e8f5", fontWeight: 600 }}>€{fmt(row.s)}</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid #111828", marginTop: 2 }}>
                    <span style={{ color: "#2e3858" }}>Margen total</span>
                    <span style={{ color: "#4a5070" }}>{fmt(result.margin * 100)}%</span>
                  </div>
                </div>
              </div>
            ) : (c1 || c2 || (mode==="3" && c3)) ? (
              <div className="result-no">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div className="pulsedot reddot" />
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 700, color: "#e03050", letterSpacing: "0.1em" }}>SIN ARBITRAJE</span>
                </div>
                <div style={{ fontSize: 12, color: "#4a2030", marginTop: 8 }}>Las cuotas actuales no generan ganancia garantizada.</div>
              </div>
            ) : null}
          </div>
        )}

        {/* ══ REGISTRO ══ */}
        {tab === "registro" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ fontSize: 12, color: "#2e3858", letterSpacing: "0.08em", fontWeight: 600 }}>
                {apuestas.length} APUESTA{apuestas.length !== 1 ? "S" : ""}
              </span>
              <button className="btn-primary" onClick={() => { setShowNew(v => !v); setEditId(null); setEditForm(null); }}>
                {showNew ? "✕  CANCELAR" : "+ NUEVA APUESTA"}
              </button>
            </div>

            {showNew && (
              <ApuestaForm form={newForm} setForm={setNewForm} casas={casas}
                onSave={handleSaveNew} onCancel={() => setShowNew(false)} isEdit={false} />
            )}

            {apuestas.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "#1e2240" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Sin apuestas registradas aún</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {apuestas.map(a => (
                  <div key={a.id}>
                    {editId === a.id ? (
                      <ApuestaForm form={editForm} setForm={setEditForm} casas={casas}
                        onSave={handleSaveEdit} onCancel={() => { setEditId(null); setEditForm(null); }} isEdit={true} />
                    ) : (
                      <div className="apuesta-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 7, flexWrap: "wrap" }}>
                              <span className={`badge badge-${a.resultado}`}>{a.resultado.toUpperCase()}</span>
                              {a.deporte && <span className="badge-dep">{a.deporte}</span>}
                              <span style={{ fontSize: 11, color: "#2e3858", fontWeight: 500 }}>{a.fecha}</span>
                              <span style={{ fontSize: 11, color: "#4a5070", fontWeight: 600 }}>{a.casa}</span>
                            </div>
                            <div style={{ fontSize: 14, color: "#c8d0e8", fontWeight: 500, marginBottom: 5 }}>{a.evento}</div>
                            <div style={{ fontSize: 12, color: "#2e3858", display: "flex", gap: 14, flexWrap: "wrap" }}>
                              <span>Stake: <span style={{ color: "#6070a0" }}>€{a.stake}</span></span>
                              {a.cuota && <span>@<span style={{ color: "#6070a0" }}>{a.cuota}</span></span>}
                              {a.ganancia && (
                                <span>P/G: <span style={{ color: parseFloat(a.ganancia) >= 0 ? "#4a8cff" : "#e03050", fontWeight: 600 }}>
                                  {parseFloat(a.ganancia) >= 0 ? "+" : ""}€{a.ganancia}
                                </span></span>
                              )}
                            </div>
                            {a.notas && <div style={{ fontSize: 11, color: "#2a3050", marginTop: 5, fontStyle: "italic" }}>{a.notas}</div>}
                          </div>
                          <div style={{ display: "flex", gap: 5, flexShrink: 0, paddingTop: 2 }}>
                            <button className="btn-icon edit" title="Editar" onClick={() => handleStartEdit(a)}>✏️</button>
                            <button className="btn-icon del" title="Eliminar" onClick={() => handleDelete(a.id)}>✕</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ ESTADÍSTICAS ══ */}
        {tab === "stats" && (
          <div>
            {apuestas.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "#1e2240" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📊</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Registra apuestas para ver estadísticas</div>
              </div>
            ) : (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                  <div className="stat-card" style={{ borderColor: stats.totalGanancia >= 0 ? "#0a2040" : "#2a0a15" }}>
                    <div className="label">BALANCE TOTAL</div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: stats.totalGanancia >= 0 ? "#4a8cff" : "#e03050" }}>
                      {stats.totalGanancia >= 0 ? "+" : ""}€{fmt(stats.totalGanancia)}
                    </div>
                  </div>
                  <div className="stat-card" style={{ borderColor: stats.roi >= 0 ? "#0a2040" : "#2a0a15" }}>
                    <div className="label">ROI</div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: stats.roi >= 0 ? "#4a8cff" : "#e03050" }}>
                      {stats.roi >= 0 ? "+" : ""}{fmt(stats.roi)}%
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="label">TOTAL APOSTADO</div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: "#e4e8f5" }}>€{fmt(stats.totalStake)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="label">APUESTAS TOTALES</div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: "#e4e8f5" }}>
                      {stats.total} <span style={{ fontSize: 12, color: "#2e3858", fontWeight: 400 }}>({stats.ganadas} gan.)</span>
                    </div>
                  </div>
                </div>

                {Object.keys(stats.porDeporte).length > 0 && (
                  <div className="stat-card" style={{ marginBottom: 16 }}>
                    <div className="label" style={{ marginBottom: 12 }}>RENDIMIENTO POR DEPORTE</div>
                    {Object.entries(stats.porDeporte)
                      .sort((a, b) => b[1].ganancia - a[1].ganancia)
                      .map(([dep, data]) => (
                        <div key={dep} className="sport-row">
                          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            <span style={{ fontSize: 13, color: "#8090c0" }}>{dep}</span>
                            <span style={{ fontSize: 11, color: "#2e3858" }}>{data.count} ap.</span>
                          </div>
                          <span style={{ fontSize: 14, fontWeight: 600, color: data.ganancia >= 0 ? "#4a8cff" : "#e03050" }}>
                            {data.ganancia >= 0 ? "+" : ""}€{fmt(data.ganancia)}
                          </span>
                        </div>
                      ))}
                  </div>
                )}

                {chartData.length > 1 ? (
                  <div style={{ background: "#0c0f1c", border: "1px solid #171c30", borderRadius: 12, padding: "20px 16px" }}>
                    <div className="label" style={{ marginBottom: 16 }}>EVOLUCIÓN DE GANANCIAS ACUMULADAS</div>
                    <ResponsiveContainer width="100%" height={210}>
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#111828" />
                        <XAxis dataKey="name" tick={{ fill: "#2e3858", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#2e3858", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <ReferenceLine y={0} stroke="#2a3060" strokeDasharray="4 4" />
                        <Tooltip
                          contentStyle={{ background: "#0d1020", border: "1px solid #1e2444", borderRadius: 8, fontSize: 12 }}
                          labelStyle={{ color: "#4a5070" }}
                          itemStyle={{ color: "#4a8cff" }}
                          formatter={(v) => [`€${v}`, "Acumulado"]}
                        />
                        <Line type="monotone" dataKey="ganancia" stroke="#4a8cff" strokeWidth={2.5}
                          dot={{ fill: "#4a8cff", r: 3, strokeWidth: 0 }}
                          activeDot={{ r: 5, fill: "#e03050" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "30px 0", color: "#2e3858", fontSize: 13 }}>
                    Registra más apuestas cerradas para ver el gráfico
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ══ MIS CASAS ══ */}
        {tab === "casas" && (
          <div>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, color: "#4a8cff", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 6 }}>
              GESTIÓN DE CASAS DE APUESTAS
            </div>
            <div style={{ fontSize: 13, color: "#2e3858", marginBottom: 22 }}>
              Añade o elimina las casas que usas. Se guardan automáticamente.
            </div>
            <div>
              <div className="label">AÑADIR NUEVA CASA</div>
              <div style={{ display: "flex", gap: 12 }}>
                <input className="inp" placeholder="ej. Codere, Betway, Marca Apuestas..."
                  value={nuevaCasa} onChange={e => setNuevaCasa(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAddCasa()} />
                <button className="btn-primary" style={{ flexShrink: 0 }} onClick={handleAddCasa}>+ AÑADIR</button>
              </div>
            </div>
            <div className="divider" />
            <div className="label" style={{ marginBottom: 14 }}>TUS CASAS ({casas.length})</div>
            {casas.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#1e2240" }}>
                <div style={{ fontSize: 30, marginBottom: 10 }}>🏦</div>
                <div style={{ fontSize: 13 }}>Sin casas añadidas todavía</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                {casas.map(c => (
                  <div key={c} className="casa-tag">
                    <span>{c}</span>
                    <button className="casa-tag-del" onClick={() => setCasas(prev => prev.filter(x => x !== c))}>✕</button>
                  </div>
                ))}
              </div>
            )}
            <div className="divider" />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn-ghost" style={{ fontSize: 11 }} onClick={() => setCasas(DEFAULT_CASAS)}>↺ Restaurar predeterminadas</button>
              <button className="btn-ghost" style={{ fontSize: 11, color: "#3a1020", borderColor: "#1a0810" }}
                onClick={() => { if (window.confirm("¿Eliminar todas las casas?")) setCasas([]); }}>
                🗑 Eliminar todas
              </button>
            </div>

            <div className="divider" />
            <div className="label" style={{ marginBottom: 10 }}>DATOS GUARDADOS</div>
            <div style={{ fontSize: 12, color: "#2e3858", marginBottom: 14 }}>
              Tus apuestas y casas se guardan automáticamente en este dispositivo.
            </div>
            <button className="btn-ghost" style={{ fontSize: 11, color: "#3a1020", borderColor: "#1a0810" }}
              onClick={() => {
                if (window.confirm("¿Borrar TODOS los datos? (apuestas + casas)")) {
                  localStorage.removeItem("bt_apuestas");
                  localStorage.removeItem("bt_casas");
                  setApuestas([]);
                  setCasas(DEFAULT_CASAS);
                }
              }}>
              🗑 Borrar todos los datos
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
