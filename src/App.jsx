// App.jsx
import React, { useState } from 'react';
import MobileNav from './nav/MobileNav';
import WhisperInterface from './components/Whispers/WhisperInterface';
import ResonanceLedger from './components/Resonance/ResonanceLedger';
import ToneCheckIn from "./components/Tone/ToneCheckIn";
import BreathCoach from "./components/Tone/BreathCoach";
import MicroToneLog from "./components/Tone/MicroToneLog";

import './index.css';

export default function App() {
  const [activeView, setActiveView] = useState('whisper');

  const renderActiveView = () => {
    switch (activeView) {
      case 'whisper':
        return <WhisperInterface />;
      case 'ledger':
        return <ResonanceLedger />;
      case 'tone':
        return <ToneCheckIn />;
		case 'breath':
        return <BreathCoach />;
		case 'micro-tone':
        return <MicroToneLog />;
      default:
        return <WhisperInterface />;
    }
  };

  return (
    <div className="app-container">
      {renderActiveView()}
      <MobileNav onNavigate={setActiveView} />
    </div>
  );
}
