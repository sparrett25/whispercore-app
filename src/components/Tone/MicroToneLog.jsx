import React, { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { MICRO_TONE_CATEGORIES, TONES } from "./toneUtils";

export default function MicroToneLog() {
  const [category, setCategory] = useState("Companion Pounce");
  const [desc, setDesc] = useState("");
  const [before, setBefore] = useState("Focused");
  const [after, setAfter] = useState("Joyful");
  const [saving, setSaving] = useState(false);
  const [lastId, setLastId] = useState(null);

  async function save() {
    setSaving(true);
    const user = (await supabase.auth.getUser()).data.user;
    const { data, error } = await supabase.from("micro_tone_events").insert({
      user_id: user?.id,
      category, description: desc, tone_before: before, tone_after: after
    }).select().single();
    setSaving(false);
    if (!error) {
      setLastId(data.id);
      setDesc("");
    } else {
      alert(error.message);
    }
  }

  return (
    <div style={styles.wrap}>
      <h2>Micro-Tone Event</h2>
      <div style={styles.row}>
        <label>Category</label>
        <select value={category} onChange={e=>setCategory(e.target.value)} style={styles.input}>
          {MICRO_TONE_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div style={styles.row}>
        <label>Description</label>
        <input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="what happened?" style={styles.input}/>
      </div>

      <div style={{display:"flex", gap:12}}>
        <div style={{...styles.row, flex:1}}>
          <label>Before</label>
          <select value={before} onChange={e=>setBefore(e.target.value)} style={styles.input}>
            {TONES.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{...styles.row, flex:1}}>
          <label>After</label>
          <select value={after} onChange={e=>setAfter(e.target.value)} style={styles.input}>
            {TONES.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <button style={styles.btn} onClick={save} disabled={saving}>{saving?"Saving…":"Log Event"}</button>
      {lastId && <div style={{marginTop:8, opacity:0.8}}>Saved #{lastId.slice(0,8)}…</div>}
    </div>
  );
}

const styles = {
  wrap: { padding:16, maxWidth:520, margin:"0 auto" },
  row: { display:"flex", gap:8, alignItems:"center", margin:"8px 0" },
  input: { flex:1, padding:8 },
  btn: { marginTop:12, padding:"8px 12px", borderRadius:10, border:"1px solid #999", cursor:"pointer" }
};
