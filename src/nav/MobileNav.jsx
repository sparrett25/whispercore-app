// MobileNav.jsx
import React, { useState } from 'react';
import '../styles/components/mobile-nav.css';

export default function MobileNav({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('whisper');

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    onNavigate(tab);
  };

  return (
    <nav className="mobile-nav">
      <button
        className={activeTab === 'whisper' ? 'nav-item active' : 'nav-item'}
        onClick={() => handleTabClick('whisper')}
      >
        🗣️ <span>Whisper</span>
      </button>

      <button
        className={activeTab === 'ledger' ? 'nav-item active' : 'nav-item'}
        onClick={() => handleTabClick('ledger')}
      >
        📜 <span>Ledger</span>
      </button>

           
	<button
        className={activeTab === 'tone' ? 'nav-item active' : 'nav-item'}
        onClick={() => handleTabClick('tone')}
      >
        📜 <span>Tone Check-In</span>
      </button>	   
		   
	<button
        className={activeTab === 'breath' ? 'nav-item active' : 'nav-item'}
        onClick={() => handleTabClick('breath')}
      >
        📜 <span>Breath Coach</span>
      </button>	   
		   
	<button
        className={activeTab === 'micro-tone' ? 'nav-item active' : 'nav-item'}
        onClick={() => handleTabClick('micro-tone')}
      >
        📜 <span>Micro-Tone Log</span>
      </button>	   
		   
		   
		   
		   
     
    </nav>
  );
}
