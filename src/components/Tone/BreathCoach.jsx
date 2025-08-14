import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function BreathCoach({
  inSec=4, outSec=4, holdIn=0, holdOut=0, minutes=3,
  startTone="Calm", note="", protocolKey="custom",
  onDone
}) {
  const total = Math.max(30, Math.round(minutes*60));
  const [phase, setPhase] = useState("INHALE");
  const [count, setCount] = useState(inSec);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const timer = useRef(null);

  function nextPhase(p) {
    if (p==="INHALE") return holdIn>0 ? "HOLD_IN" : "EXHALE";
    if (p==="HOLD_IN") return "EXHALE";
    if (p==="EXHALE") return holdOut>0 ? "HOLD_OUT" : "INHALE";
    if (p==="HOLD_OUT") return "INHALE";
    return "INHALE";
  }
  function phaseDur(p) {
    if (p==="INHALE") return inSec;
    if (p==="HOLD_IN") return holdIn;
    if (p==="EXHALE") return outSec;
    if (p==="HOLD_OUT") return holdOut;
    return inSec;
  }

  useEffect(()=>{
    if (!running) return;
    timer.current = setInterval(()=>{
      setElapsed(e => e+1);
      setCount(c => c>1? c-1 : 0);
    }, 1000);
    return ()=> clearInterval(timer.current);
  }, [running]);

  useEffect(()=>{
    if (elapsed >= total) {
      finishSession();
    }
  }, [elapsed]);

  useEffect(()=>{
    if (count===0) {
      const np = nextPhase(phase);
      setPhase(np);
      setCount(phaseDur(np));
    }
  }, [count]); // eslint-disable-line

  async function finishSession(endToneInput) {
    setRunning(false);
    clearInterval(timer.current);

    const user = (await supabase.auth.getUser()).data.user;
    const endTone = endToneInput || startTone;

    await supabase.from("breath_sessions").insert({
      user_id: user?.id,
      protocol: protocolKey,
      cadence_in: inSec,
      cadence_out: outSec,
      hold_in: holdIn,
      hold_out: holdOut,
      duration_sec: total,
      start_tone: startTone,
      end_tone: endTone,
      notes: note
    });

    onDone?.({ endTone });
  }

  return (
    <div style={styles.wrap}>
      <h3 style={{marginBottom:4}}>Breath Coach</h3>
      <div style={{opacity:0.8, marginBottom:12}}>
        In {inSec}s • Out {outSec}s {holdIn?`• Hold In ${holdIn}s`:''} {holdOut?`• Hold Out ${holdOut}s`:''}
      </div>

      <div style={styles.circleWrap}>
        <div style={{...styles.circle, animation: phase==="INHALE"?"pulseIn 1s infinite": phase==="EXHALE"?"pulseOut 1s infinite":"none"}}>
          <div style={{fontSize:18, fontWeight:700}}>{phase}</div>
          <div style={{fontSize:42, marginTop:4}}>{count}</div>
        </div>
      </div>

      <div style={styles.controls}>
        <button style={styles.btn} onClick={()=>setRunning(r=>!r)}>{running?"Pause":"Resume"}</button>
        <button style={styles.btn} onClick={()=>finishSession()}>End Session</button>
      </div>

      {/* tiny CSS-in-JS for pulse hint */}
      <style>{`
        @keyframes pulseIn { from { transform: scale(1); } to { transform: scale(1.04); } }
        @keyframes pulseOut { from { transform: scale(1.04); } to { transform: scale(1); } }
      `}</style>
    </div>
  );
}

const styles = {
  wrap: { padding: 8 },
  circleWrap: { display:"flex", justifyContent:"center", margin:"12px 0" },
  circle: { width:180, height:180, borderRadius:999, border:"2px solid #999", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" },
  controls: { display:"flex", gap:8, justifyContent:"center" },
  btn: { padding:"8px 12px", borderRadius:10, border:"1px solid #999", cursor:"pointer" }
};
