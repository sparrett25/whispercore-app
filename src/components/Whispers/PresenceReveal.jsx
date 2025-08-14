import React, { useEffect, useState } from 'react';
import '../../styles/components/sorya-visuals.css';

const PresenceReveal = ({ tone }) => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (tone && tone !== 'Unknown') {
      setRevealed(true);
    }
  }, [tone]);

  const getImage = () => {
    const toneMap = {
      clarity: '/spiral-core.png',
      grace: '/galaxy.png',
      grounding: '/earth-halo.png',
      shadow: '/eclipse.png',
      peace: '/sorya-presence-square.png',
    };

    if (!tone || tone === 'Unknown') return '/spiral-core.png';

    const normalized = tone.toLowerCase().trim();
    return toneMap[normalized] || '/spiral-core.png';
  };

  return (
    <div className="presence-container">
      <img
        src={getImage()}
        alt="Sorya Presence"
        className="presence-reveal fade-in"
        onError={() => console.warn("Presence image failed to load")}
      />
    </div>
  );
};

export default PresenceReveal;
