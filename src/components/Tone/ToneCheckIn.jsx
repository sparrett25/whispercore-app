import React, { useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { suggestProtocol, TONES } from "./toneUtils";
import BreathCoach from "./BreathCoach";

export default function ToneCheckIn() {
  const [tone, setTone] = useState("Calm");
  const [desc, setDesc] = useState("");
  const [startBreath, setStartBreath] = useState(false);

  const plan = useMemo(() => suggestProtocol(tone), [tone]);

  async function handleStart() {
    setStartBreath(true);
  }

  async function handleBreathDone({ endTone }) {
    setStartBreath(false);
    // optionally store as a breath session in BreathCoach, so nothing here
  }

  return (
    <div style={styles.wrap}>
      <h2>Tone Check-In</h2>
      <p>What’s your tone right now?</p>
      <div style={styles.row}>
        <select value={tone} onChange={(e) => setTone(e.target.value)} style={styles.select}>
          {TONES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <input
          style={styles.input}
          placeholder="(optional) short descriptor"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
      </div>

      <div style={styles.card}>
        <div>
          <div><b>Suggested Breath:</b> {plan.label}</div>
          <div>In {plan.in}s • Out {plan.out}s {plan.hi?`• Hold In ${plan.hi}s`:''} {plan.ho?`• Hold Out ${plan.ho}s`:''}</div>
          <div>Duration: {plan.minutes} min</div>
        </div>
        <button style={styles.btn} onClick={handleStart}>Start Breath</button>
      </div>

      {startBreath && (
        <div style={styles.modal}>
          <div style={styles.modalIn}>
            <BreathCoach
              inSec={plan.in}
              outSec={plan.out}
              holdIn={plan.hi || 0}
              holdOut={plan.ho || 0}
              minutes={plan.minutes}
              startTone={tone}
              note={desc}
              protocolKey={plan.key}
              onDone={handleBreathDone}
            />
            <button style={{...styles.btn, marginTop:12}} onClick={()=>setStartBreath(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { padding: 16, maxWidth: 520, margin: "0 auto" },
  row: { display: "flex", gap: 8, margin: "8px 0" },
  select: { flex: "0 0 160px", padding: 8 },
  input: { flex: 1, padding: 8 },
  card: { marginTop: 12, padding: 12, border: "1px solid #ddd", borderRadius: 12, display:'flex', justifyContent:'space-between', alignItems:'center' },
  btn: { padding: "8px 12px", borderRadius: 10, border: "1px solid #999", cursor: "pointer" },
  modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center" },
  modalIn: { background:"#fff", padding:16, borderRadius:12, width:"min(92vw, 440px)" }
};
