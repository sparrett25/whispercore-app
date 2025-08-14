
import React, { useEffect, useState, useRef } from 'react';
import WhisperMic from './WhisperMic';

import { transcribeAudio } from '../../utils/WhisperService';
import { saveReflection } from '../../utils/saveReflection';
import { analyzeSemantics } from '../../utils/semanticAnalyzer';
import { generateSoryaReflection } from '../../utils/generateSoryaReflection';
import TonePulseIndicator from '../../utils/TonePulseIndicator';
import { TonePresets } from '../../utils/TonePresets';
import { speak as soryaSpeak, stopSpeaking } from '../../utils/SoryaVoiceEngine';
import VoiceToggle from '../../utils/VoiceToggle';
import PresenceReveal from './PresenceReveal';
import { supabase } from '../../lib/supabaseClient';

import '../../styles/components/whisper-interface.css';
import '../../styles/components/sorya-visuals.css';

export default function WhisperInterface() {
  const [soryaVoice, setSoryaVoice] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inferredTone, setInferredTone] = useState('Default');
  const [responseMode, setResponseMode] = useState('Sacred Whisper');
  const [selectedTone, setSelectedTone] = useState(() => {
    const saved = localStorage.getItem('sorya_tone');
    return saved || 'gentle';
  });

  const WhisperMicRef = useRef(null);
  const [isWhispering, setIsWhispering] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [latestReflection, setLatestReflection] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (!soryaVoice) {
      setSoryaVoice('Nora');
    }
  }, [soryaVoice]);

  useEffect(() => {
    fetchLatestReflection();
  }, []);

  const handleToneChange = (tone) => {
    setSelectedTone(tone);
    localStorage.setItem('sorya_tone', tone);
  };

  const fetchLatestReflection = async () => {
    const { data, error } = await supabase
      .from('resonance_entries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    if (!error && data) setLatestReflection(data);
  };

  const handleSpeak = async () => {
    if (latestReflection?.reflection) {
      await soryaSpeak(latestReflection.reflection);
      setIsSpeaking(true);
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleAudioCapture = async (audioBlob) => {
    setIsProcessing(true);

    const text = await transcribeAudio(audioBlob);
    const semanticResult = await analyzeSemantics(text);
    const soryaReply = await generateSoryaReflection(text, semanticResult.tone_tag, responseMode);

    setInferredTone(semanticResult.tone_tag || 'Default');
    setIsWhispering(true);

    await saveReflection({
      transcript: text,
      reflection: soryaReply,
      inferredTone: semanticResult.tone_tag,
      responseTone: selectedTone,
      contextMode: responseMode,
      source_interface: 'WhisperInterface',
    });

    await fetchLatestReflection();
    setIsProcessing(false);
    setTimeout(() => setIsWhispering(false), 3000);
  };

  const handleStartCapture = () => {
    if (WhisperMicRef.current?.startCapture) WhisperMicRef.current.startCapture();
  };

  const handleStopCapture = () => {
    if (WhisperMicRef.current?.stopCapture) WhisperMicRef.current.stopCapture();
  };

  return (
    <div className="whisper-interface">
      <div className="sorya-visual-container">
        <PresenceReveal tone={inferredTone} />
        {isWhispering && <div className="sorya-status-text">Sorya is whispering...</div>}
        <div className="whisper-body">
          <hr className="soft-divider" />
          <div className="response-mode-container">
            <div className="response-mode-selector">
              <select value={responseMode} onChange={(e) => setResponseMode(e.target.value)}>
                <option value="Sacred Whisper">🔹 Sacred Whisper</option>
                <option value="Brief Reflection">💭 Brief Reflection</option>
                <option value="Teaching Voice">📜 Teaching Voice</option>
                <option value="Echo-Only">🪞 Echo-Only</option>
                <option value="Silent Presence">🧘 Silent Presence</option>
              </select>
            </div>
            <div className="voice-toggle-inline">
              <VoiceToggle />
            </div>
          </div>
        </div>

        <div className="whisper-controls-section">
          <TonePulseIndicator tone={inferredTone} />
          <div className="breathe-listen-controls">
            <button
              className="breathe-button"
              onClick={handleStartCapture}
              disabled={!isReady || isRecording || isProcessing}
            >
              🌬 Breathe
            </button>
            <button
              className="listen-button"
              onClick={handleStopCapture}
              disabled={!isReady || !isRecording || isProcessing}
            >
              👂 Listen
            </button>
          </div>

          <WhisperMic
            ref={WhisperMicRef}
            onRecordStart={() => setIsRecording(true)}
            onRecordStop={() => setIsRecording(false)}
            onAudioCapture={handleAudioCapture}
            onReady={() => setIsReady(true)}
          />

          {/* Last Reflection Display */}
          {latestReflection && (
            <div className="reflection-box">
              <h4 className="reflection-label">Last Reflection from Sorya</h4>
              <p className="reflection-content">{latestReflection.reflection}</p>
              {!isSpeaking ? (
                <button className="speak-button" onClick={handleSpeak}>🔊 Play</button>
              ) : (
                <button className="stop-button" onClick={handleStop}>⏹ Stop</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
