import React, { useEffect, useState } from 'react';
import TitleScreen from './components/TitleScreen';
import Survivor from './components/Survivor';
import NightLogs from './components/NightLogs';
import EvidenceBoard from './components/EvidenceBoard';
import Inventory from './components/Inventory';
import Records from './components/Records';
import SaveRoom from './components/SaveRoom';
import Credits from './components/Credits';
import Atmosphere from './components/Atmosphere';
import { startAmbience, stopAmbience } from './audio';

export default function App() {
  const [lightsOn, setLightsOn] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('lights-on', lightsOn);
  }, [lightsOn]);

  const toggleSound = () => {
    if (soundOn) stopAmbience();
    else startAmbience(); // must run inside the click so the browser allows audio
    setSoundOn(!soundOn);
  };

  // fade in content as it scrolls into view
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => () => stopAmbience(), []);

  return (
    <div className="relative bg-void text-bone min-h-screen">
      <TitleScreen
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOn((v) => !v)}
        soundOn={soundOn}
        onToggleSound={toggleSound}
      />
      <main className="relative px-5 md:px-10 max-w-6xl mx-auto">
        <Survivor />
        <NightLogs />
        <EvidenceBoard />
        <Inventory />
        <Records />
        <SaveRoom />
      </main>
      <Credits />
      <Atmosphere lightsOn={lightsOn} />
    </div>
  );
}
