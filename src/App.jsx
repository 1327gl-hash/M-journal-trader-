import { useState, useMemo } from "react";

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAYS_SHORT = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

// Sample seed data to show the UI working
const SEED_TRADES = [
  { date: "2026-05-28", pnl: 12.09, result: "win" },
  { date: "2026-05-28", pnl: 0, result: "be" },
  { date: "2026-05-29", pnl: 0.51, result: "win" },
  { date: "2026-05-29", pnl: -2.10, result: "loss" },
  { date: "2026-05-29", pnl: -0.80, result: "loss" },
  { date: "2026-05-30", pnl: 1.28, result: "win" },
  { date: "2026-05-30", pnl: 0.44, result: "win" },
  { date: "2026-06-03", pnl: -34.30, result: "loss" },
  { date: "2026-06-03", pnl: -1.20, result: "loss" },
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}
function toKey(y, m, d) {
  return `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}

function AddTradeModal({ date, onClose, onAdd }) {
  const [pnl, setPnl] = useState("");
  const [pair, setPair] = useState("");
  const [dir, setDir] = useState("LONG");
  const [setup, setSetup] = useState("");

  const handleAdd = () => {
    const val = parseFloat(pnl);
    if (isNaN(val)) return;
    onAdd({ date, pnl: val, result: val > 0 ? "win" : val < 0 ? "loss" : "be", pair, dir, setup });
    onClose();
  };

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)"
    }} onClick={onClose}>
      <div style={{
        background:"#141428", border:"1px solid #2a2a50", borderRadius:16, padding:28,
        width:320, boxShadow:"0 24px 60px rgba(0,0,0,0.8)"
      }} onClick={e=>e.stopPropagation()}>
        <div style={{fontFamily:"'DM Mono',monospace", fontSize:12, color:"#666", marginBottom:6}}>
          NUEVA OPERACIÓN
        </div>
        <div style={{fontFamily:"'DM Mono',monospace", fontSize:18, color:"#00d4ff", marginBottom:20, fontWeight:700}}>
          {date}
        </div>

        {[
          ["P&L ($)", pnl, setPnl, "number", "+12.50 o -8.00"],
          ["Par / Activo", pair, setPair, "text", "EUR/USD, BTC..."],
          ["Setup", setup, setSetup, "text", "Breakout, Reversal..."],
        ].map(([label, val, setter, type, ph]) => (
          <div key={label} style={{marginBottom:14}}>
            <div style={{fontSize:11, color:"#555", fontFamily:"'DM Mono',monospace", marginBottom:5}}>{label}</div>
            <input
              type={type} value={val} placeholder={ph}
              onChange={e=>setter(e.target.value)}
              style={{
                width:"100%", background:"#0d0d20", border:"1px solid #2a2a50",
                borderRadius:8, padding:"10px 12px", color:"#fff", fontSize:14,
                fontFamily:"'DM Mono',monospace", outline:"none", boxSizing:"border-box"
              }}
            />
          </div>
        ))}

        <div style={{marginBottom:20}}>
          <div style={{fontSize:11, color:"#555", fontFamily:"'DM Mono',monospace", marginBottom:5}}>Dirección</div>
          <div style={{display:"flex", gap:8}}>
            {["LONG","SHORT"].map(d=>(
              <button key={d} onClick={()=>setDir(d)} style={{
                flex:1, padding:"9px 0", borderRadius:8, border:"1px solid",
                borderColor: dir===d ? (d==="LONG"?"#4caf50":"#f44336") : "#2a2a50",
                background: dir===d ? (d==="LONG"?"rgba(76,175,80,0.15)":"rgba(244,67,54,0.15)") : "transparent",
                color: dir===d ? (d==="LONG"?"#4caf50":"#f44336") : "#555",
                fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700, cursor:"pointer"
              }}>{d}</button>
            ))}
          </div>
        </div>

        <div style={{display:"flex", gap:10}}>
          <button onClick={onClose} style={{
            flex:1, padding:"11px 0", borderRadius:10, border:"1px solid #2a2a50",
            background:"transparent", color:"#666", fontFamily:"'DM Mono',monospace",
            fontSize:13, cursor:"pointer"
          }}>Cancelar</button>
          <button onClick={handleAdd} style={{
            flex:2, padding:"11px 0", borderRadius:10, border:"none",
            background:"linear-gradient(135deg,#00d4ff,#0099cc)",
            color:"#000", fontFamily:"'DM Mono',monospace",
            fontSize:13, fontWeight:700, cursor:"pointer"
          }}>Añadir Trade</button>
        </div>
      </div>
    </div>
  );
}

function StatBadge({ label, value, color }) {
  return (
    <div style={{
      background:"#0d0d20", border:"1px solid #1e1e3a", borderRadius:12,
      padding:"12px 16px", textAlign:"center", flex:1
    }}>
      <div style={{fontFamily:"'DM Mono',monospace", fontSize:10, color:"#555", marginBottom:4}}>{label}</div>
      <div style={{fontFamily:"'DM Mono',monospace", fontSize:18, fontWeight:700, color: color||"#fff"}}>{value}</div>
    </div>
  );
}

export default function TradingJournal() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [trades, setTrades] = useState(SEED_TRADES);
  const [modal, setModal] = useState(null); // date string or null
  const [view, setView] = useState("calendar"); // calendar | list

  // Build day map
  const dayMap = useMemo(() => {
    const m = {};
    trades.forEach(t => {
      if (!m[t.date]) m[t.date] = [];
      m[t.date].push(t);
    });
    return m;
  }, [trades]);

  // Global stats
  const stats = useMemo(() => {
    const wins = trades.filter(t=>t.result==="win").length;
    const losses = trades.filter(t=>t.result==="loss").length;
    const total = trades.length;
    const pnl = trades.reduce((s,t)=>s+t.pnl,0);
    const winrate = total > 0 ? (wins/total*100) : 0;
    return { wins, losses, total, pnl, winrate };
  }, [trades]);

  const prevMonth = () => {
    if (month === 0) { setYear(y=>y-1); setMonth(11); }
    else setMonth(m=>m-1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y=>y+1); setMonth(0); }
    else setMonth(m=>m+1);
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d) => {
    const t = new Date();
    return d === t.getDate() && month === t.getMonth() && year === t.getFullYear();
  };

  return (
    <div style={{
      minHeight:"100vh", background:"#0a0a14",
      fontFamily:"'DM Mono', 'Courier New', monospace",
      padding:"0 0 40px"
    }}>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a14; }
        ::-webkit-scrollbar-thumb { background: #1e1e3a; border-radius: 4px; }
        input:focus { border-color: #00d4ff !important; }
        .day-cell:hover { border-color: #2a2a60 !important; transform: scale(1.02); transition: all 0.15s; }
        .day-cell:active { transform: scale(0.98); }
        .nav-btn:hover { background: #1a1a30 !important; }
      `}</style>

      {/* Header */}
      <div style={{
        background:"#0d0d1e", borderBottom:"1px solid #1a1a30",
        padding:"16px 20px", display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"sticky", top:0, zIndex:100
      }}>
        <div style={{display:"flex", alignItems:"center", gap:12}}>
          <div style={{
            width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#00d4ff22,#00d4ff44)",
            border:"1px solid #00d4ff55", display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18
          }}>📊</div>
          <div>
            <div style={{fontSize:13, fontWeight:500, color:"#e0e0e0", letterSpacing:2}}>TRADING JOURNAL</div>
            <div style={{fontSize:10, color:"#444", letterSpacing:1}}>CALENDAR VIEW</div>
          </div>
        </div>
        <div style={{
          background: stats.pnl >= 0 ? "rgba(76,175,80,0.15)" : "rgba(244,67,54,0.15)",
          border:`1px solid ${stats.pnl >= 0 ? "#4caf5055":"#f4433655"}`,
          borderRadius:8, padding:"6px 14px",
          color: stats.pnl >= 0 ? "#4caf50":"#f44336",
          fontSize:14, fontWeight:700
        }}>
          {stats.pnl >= 0 ? "+" : ""}{stats.pnl.toFixed(2)}$
        </div>
      </div>

      {/* Stats bar */}
      <div style={{
        display:"flex", gap:10, padding:"16px 16px 0",
      }}>
        <StatBadge label="WINRATE" value={`${stats.winrate.toFixed(1)}%`}
          color={stats.winrate >= 50 ? "#4caf50":"#f44336"} />
        <StatBadge label="TRADES" value={stats.total} color="#00d4ff" />
        <StatBadge label="WINS" value={stats.wins} color="#4caf50" />
        <StatBadge label="LOSSES" value={stats.losses} color="#f44336" />
      </div>

      {/* Month nav */}
      <div style={{
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"20px 16px 12px"
      }}>
        <button onClick={prevMonth} className="nav-btn" style={{
          background:"#0d0d20", border:"1px solid #1e1e3a", borderRadius:8,
          width:36, height:36, color:"#888", fontSize:18, cursor:"pointer",
          display:"flex", alignItems:"center", justifyContent:"center"
        }}>‹</button>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:16, fontWeight:500, color:"#e0e0e0", letterSpacing:3}}>
            {MONTHS[month].toUpperCase()}
          </div>
          <div style={{fontSize:11, color:"#444", marginTop:2}}>{year}</div>
        </div>
        <button onClick={nextMonth} className="nav-btn" style={{
          background:"#0d0d20", border:"1px solid #1e1e3a", borderRadius:8,
          width:36, height:36, color:"#888", fontSize:18, cursor:"pointer",
          display:"flex", alignItems:"center", justifyContent:"center"
        }}>›</button>
      </div>

      {/* Days of week header */}
      <div style={{
        display:"grid", gridTemplateColumns:"repeat(7,1fr)",
        padding:"0 12px", gap:3, marginBottom:4
      }}>
        {DAYS_SHORT.map(d=>(
          <div key={d} style={{
            textAlign:"center", fontSize:10, color:"#444",
            padding:"4px 0", letterSpacing:1
          }}>{d.toUpperCase()}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{
        display:"grid", gridTemplateColumns:"repeat(7,1fr)",
        padding:"0 12px", gap:3
      }}>
        {cells.map((day, idx) => {
          if (!day) return <div key={`e${idx}`} />;
          const key = toKey(year, month, day);
          const dayTrades = dayMap[key] || [];
          const dayPnl = dayTrades.reduce((s,t)=>s+t.pnl,0);
          const wins = dayTrades.filter(t=>t.result==="win").length;
          const wr = dayTrades.length > 0 ? Math.round(wins/dayTrades.length*100) : null;
          const hasTrades = dayTrades.length > 0;
          const isNeg = dayPnl < 0;
          const isPos = dayPnl > 0;
          const todayCell = isToday(day);

          return (
            <div key={key} className="day-cell" onClick={()=>setModal(key)} style={{
              background: isNeg ? "rgba(180,30,30,0.35)" : isPos ? "rgba(20,50,30,0.5)" : "#0f0f22",
              border: `1px solid ${todayCell ? "#00d4ff" : isNeg ? "#5a1515" : isPos ? "#1a4a25" : "#1a1a30"}`,
              borderRadius:10, padding:"8px 6px", cursor:"pointer",
              minHeight:72, display:"flex", flexDirection:"column",
              position:"relative", transition:"all 0.15s",
              boxShadow: todayCell ? "0 0 0 1px #00d4ff44" : "none"
            }}>
              {/* Day number */}
              <div style={{
                fontSize:11, color: todayCell ? "#00d4ff" : hasTrades ? "#888" : "#333",
                marginBottom:4, textAlign:"right", fontWeight: todayCell ? 700 : 400
              }}>{day}</div>

              {hasTrades && <>
                {/* P&L */}
                <div style={{
                  fontSize:12, fontWeight:700,
                  color: isNeg ? "#f44336" : "#4caf50",
                  lineHeight:1.1, marginBottom:3
                }}>
                  {isPos ? "+" : ""}{dayPnl.toFixed(2)}$
                </div>
                {/* Trade count */}
                <div style={{fontSize:10, color:"#666", marginBottom:2}}>
                  {dayTrades.length} trade{dayTrades.length>1?"s":""}
                </div>
                {/* Winrate */}
                <div style={{
                  fontSize:10, fontWeight:700,
                  color: wr >= 50 ? "#4caf50" : wr > 0 ? "#ff9800" : "#f44336"
                }}>
                  {wr}%
                </div>
              </>}

              {/* Today dot */}
              {todayCell && (
                <div style={{
                  position:"absolute", bottom:5, left:"50%", transform:"translateX(-50%)",
                  width:5, height:5, borderRadius:"50%", background:"#00d4ff"
                }}/>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent trades list */}
      {trades.length > 0 && (
        <div style={{padding:"24px 16px 0"}}>
          <div style={{
            fontSize:10, color:"#444", letterSpacing:2, marginBottom:12
          }}>ÚLTIMAS OPERACIONES</div>
          {[...trades].reverse().slice(0,8).map((t,i)=>(
            <div key={i} style={{
              display:"flex", alignItems:"center", justifyContent:"space-between",
              padding:"11px 14px", background:"#0d0d20", borderRadius:10,
              marginBottom:4, border:"1px solid #1a1a30"
            }}>
              <div style={{display:"flex", alignItems:"center", gap:10}}>
                <div style={{
                  width:7, height:7, borderRadius:"50%",
                  background: t.result==="win"?"#4caf50":t.result==="loss"?"#f44336":"#888"
                }}/>
                <div>
                  <div style={{fontSize:11, color:"#888"}}>{t.date}</div>
                  {t.pair && <div style={{fontSize:10, color:"#444"}}>{t.pair}{t.dir?` · ${t.dir}`:""}</div>}
                </div>
              </div>
              <div style={{
                fontSize:13, fontWeight:700,
                color: t.pnl>0?"#4caf50":t.pnl<0?"#f44336":"#888"
              }}>
                {t.pnl>0?"+":""}{t.pnl.toFixed(2)}$
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
      <button onClick={()=>setModal(toKey(today.getFullYear(),today.getMonth(),today.getDate()))} style={{
        position:"fixed", bottom:28, right:20, width:54, height:54,
        borderRadius:"50%", background:"linear-gradient(135deg,#00d4ff,#0077aa)",
        border:"none", color:"#000", fontSize:24, cursor:"pointer",
        boxShadow:"0 8px 24px rgba(0,212,255,0.35)", display:"flex",
        alignItems:"center", justifyContent:"center", fontWeight:700
      }}>+</button>

      {/* Modal */}
      {modal && (
        <AddTradeModal
          date={modal}
          onClose={()=>setModal(null)}
          onAdd={(trade)=>setTrades(prev=>[...prev, trade])}
        />
      )}
    </div>
  );
}
