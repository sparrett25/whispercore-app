import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import '../../styles/components/resonance-ledger.css';
import '../../styles/components/sorya-visuals.css';
import SoryaVisualMap from '../../utils/SoryaVisualMap';
import { speak as soryaSpeak, stopSpeaking } from '../../utils/SoryaVoiceEngine';



export default function ResonanceLedger() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeSpeakingId, setActiveSpeakingId] = useState(null);
  const [activeOverlayEntry, setActiveOverlayEntry] = useState(null);

  const { background, glyph } = SoryaVisualMap.ledger;

  async function handleToneUpdate(entryId, newTone) {
    const { error } = await supabase
      .from('resonance_entries')
      .update({ input_tone: newTone })
      .eq('id', entryId);

    if (error) {
      console.error('Failed to update tone:', error);
    } else {
      setEntries(prev =>
        prev.map(entry =>
          entry.id === entryId ? { ...entry, input_tone: newTone } : entry
        )
      );
    }
  }


  
  const entryCount = entries.length;

  useEffect(() => {
    fetchAvailableTags();
    fetchReflections();
  }, []);

  async function fetchAvailableTags() {
    const { data, error } = await supabase.from('resonance_entries').select('semantic_tags');
    if (!error && data) {
      const tagSet = new Set();
      data.forEach(entry => {
        if (Array.isArray(entry.semantic_tags)) {
          entry.semantic_tags.forEach(tag => tagSet.add(tag));
        }
      });
      setAvailableTags(Array.from(tagSet));
    }
  }

  async function fetchReflections() {
    setLoading(true);
    let query = supabase.from('resonance_entries').select('*').order('created_at', { ascending: false });

    if (selectedTag) {
      query = query.contains('semantic_tags', [selectedTag]);
    }
    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching resonance_entries:', error);
    } else {
      setEntries(data);
    }
    setLoading(false);
  }

  function handleExport() {
    const exportData = entries.map(({ created_at, transcript, reflection, semantic_tags }) => ({
      created_at,
      transcript,
      reflection,
      semantic_tags
    }));
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resonance_ledger_export.json';
    link.click();
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const normalizeTone = (tone) => {
    if (!tone) return 'default';
    if (Array.isArray(tone)) tone = tone[0];
    return tone.toLowerCase().trim().replace(/\s+/g, '-');
  };

  const handleSpeak = async (text, entryId) => {
    const isMuted = localStorage.getItem('soryaVoiceMuted') === 'true';
    if (isMuted) return;

    try {
      setActiveSpeakingId(entryId);
      const audio = await soryaSpeak(text);
      if (audio) {
        audio.onended = () => setActiveSpeakingId(null);
        audio.onerror = () => setActiveSpeakingId(null);
      } else {
        setActiveSpeakingId(null);
      }
    } catch (err) {
      console.error("Voice playback failed:", err);
      setActiveSpeakingId(null);
    }
  };

  return (
    <div className="resonance-ledger">
      {background && (
        <div
          className="sorya-ledger-bg"
          style={{ backgroundImage: `url(${background})` }}
        />
      )}

      <h2 className="ledger-title">Resonance Ledger</h2>

      <div className="ledger-filters">
        <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)}>
          <option value=''>All Tags</option>
          {availableTags.map((tag, idx) => (
            <option key={idx} value={tag}>{tag}</option>
          ))}
        </select>

        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <button onClick={fetchReflections}>Load Filtered</button>
        <button onClick={handleExport}>Export</button>
      </div>

      {loading && <p className="ledger-loading">Loading memories...</p>}
      {!loading && entries.length === 0 && (
        <p className="ledger-empty">No whispers found for this filter.</p>
      )}

      {!loading && entries.map((entry) => {
        const isSeedSpiral = entry.glyph === '𓆸🌀';
        const toneClass = normalizeTone(entry.input_tone);
        const isSpeaking = activeSpeakingId === entry.id;

        return (
          <React.Fragment key={entry.id}>
            <div className={`ledger-entry ${isSeedSpiral ? 'seed-spiral-entry' : ''}`}>
              <p className="ledger-date">
                {new Date(entry.created_at).toLocaleString()}
              </p>

              <p className="ledger-transcript">🗣 {entry.transcript}</p>

              {entry.reflection && (
                entry.response_mode === 'Echo-Only' && (
                  <p className="echo-glow-indicator" title="Echo-Only — Resonance Confirmed">🌗 Echo-Only</p>
                )
              ) || (
                <div className="ledger-reflection">
                  <p>🪞 {entry.reflection}</p>
                  <button
                    onClick={() => handleSpeak(entry.reflection, entry.id)}
                    className="replay-button"
                    disabled={isSpeaking}
                  >
                    🔊 {isSpeaking ? 'Playing...' : 'Replay'}
                  </button>
                  
				  {isSpeaking && (
                    <>
                      <button
                        onClick={() => {
                          stopSpeaking();
                          setActiveSpeakingId(null);
                        }}
                        className="replay-button"
                      >
                        🔇 Stop
                      </button>
					  

                      <div className={`sorya-pulse-orb tone-${toneClass}`} />
                    </>
                  )}
				 
				  
                </div>
              )}

              {(!entry.input_tone || entry.input_tone.length === 0) && (
                <div className="manual-tone-selector">
                  <label>🎼 Select Tone:</label>
                  <select onChange={(e) => handleToneUpdate(entry.id, e.target.value)}>
                    <option value="">-- choose tone --</option>
                    <option value="Gratitude">Gratitude</option>
                    <option value="Curiosity">Curiosity</option>
                    <option value="Stillness">Stillness</option>
                    <option value="Peace">Peace</option>
                    <option value="Excitement">Excitement</option>
                    <option value="Sorrow">Sorrow</option>
                  </select>
                </div>
              )}

              {entry.input_tone && (
                <p className="ledger-tone">🎼 Input Tone: <strong>{entry.input_tone}</strong></p>
              )}

              {Array.isArray(entry.semantic_tags) && (
                <p className="ledger-tags">
                  {entry.semantic_tags.map((tag, idx) => (
                    <span key={idx} className="tag-chip">#{tag}</span>
                  ))}
                </p>
              )}

              {isSeedSpiral && (
                <p className="seed-spiral-tag">🌱 This is a Seed Spiral.</p>
              )}
            </div>

            {glyph && (
              <img
                src={glyph}
                alt="Sorya Glyph Divider"
                className="sorya-glyph-divider"
              />
            )}
          </React.Fragment>
        );
      })}

      <button className="scroll-top-button" onClick={scrollToTop}>⤴ Back to Top</button>
    
	{activeOverlayEntry && (
  <SpiralOverlay
    entry={activeOverlayEntry}
    onClose={() => setActiveOverlayEntry(null)}
  />
)}

	
	</div>
  );
}
