import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Lightbulb, LightbulbOff, Volume2, VolumeX } from 'lucide-react';
import NurseryCanvas from './NurseryCanvas';
import { pokeLines, resumeUrl, returnLines } from '../data';
import { thud, tick } from '../audio';

const menu = [
  { label: 'New game', href: '#survivor' },
  { label: 'Case files', href: '#evidence' },
  { label: 'Inventory', href: '#inventory' },
  { label: 'Save room', href: '#save-room' },
  { label: 'Résumé (PDF)', href: resumeUrl, external: true },
];

export default function TitleScreen({ lightsOn, onToggleLights, soundOn, onToggleSound }) {
  const sceneRef = useRef(null);
  const sectionRef = useRef(null);
  const [subtitle, setSubtitle] = useState(null);
  const pokes = useRef(0);
  const returns = useRef(0);
  const subtitleTimer = useRef(null);

  const say = useCallback((who, line) => {
    clearTimeout(subtitleTimer.current);
    setSubtitle({ who, line, key: Date.now() });
    subtitleTimer.current = setTimeout(() => setSubtitle(null), 4200);
  }, []);

  const onPoke = useCallback(() => {
    thud();
    say('Annabelle', pokeLines[pokes.current % pokeLines.length]);
    pokes.current += 1;
  }, [say]);

  // Each time you leave the nursery and come back, she has crept a little closer
  useEffect(() => {
    let left = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) left = true;
        else if (left) {
          left = false;
          if (sceneRef.current?.creepCloser()) {
            say('', returnLines[Math.min(returns.current, returnLines.length - 1)]);
            returns.current += 1;
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, [say]);

  useEffect(() => {
    const t = setTimeout(() => say('', 'Move your light around. Whatever you do, don’t click the doll.'), 1800);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <section ref={sectionRef} id="top" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-void">
      <NurseryCanvas lightsOn={lightsOn} onPoke={onPoke} sceneRef={sceneRef} />

      {/* readable gradient behind the menu */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,4,3,0.92)_0%,rgba(5,4,3,0.55)_38%,transparent_62%)] max-md:bg-[linear-gradient(0deg,rgba(5,4,3,0.95)_15%,rgba(5,4,3,0.3)_55%,transparent_80%)]" />

      {/* Toggles */}
      <div className="absolute top-5 right-5 z-20 flex gap-2">
        <button
          onClick={onToggleLights}
          className="toggle"
          aria-pressed={lightsOn}
          title={lightsOn ? 'Turn the lights off' : 'Turn the lights on (calmer, no flicker)'}
        >
          {lightsOn ? <Lightbulb className="w-4 h-4" /> : <LightbulbOff className="w-4 h-4" />}
          <span>Lights {lightsOn ? 'on' : 'off'}</span>
        </button>
        <button onClick={onToggleSound} className="toggle" aria-pressed={soundOn} title="Ambient sound">
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span>Sound {soundOn ? 'on' : 'off'}</span>
        </button>
      </div>

      {/* Title + menu */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-end md:items-center">
        <div className="pointer-events-auto w-full max-w-xl px-6 md:px-14 pb-24 md:pb-0">
          <p className="font-doc text-xs tracking-[0.35em] uppercase text-ash">A survival-horror portfolio</p>
          <h1 className="title-flicker mt-4 font-fell text-[3.2rem] sm:text-7xl lg:text-[5.4rem] leading-[0.88] text-bone">
            Don't
            <br />
            Debug
            <br />
            <span className="text-blood-bright">Alone</span>
          </h1>
          <p className="mt-5 text-bone/80 text-lg">
            Ayka Imran <span className="text-ash">· Software Engineer</span>
          </p>

          <nav className="mt-9" aria-label="Main menu">
            <ul className="space-y-1.5">
              {menu.map((m) => (
                <li key={m.label}>
                  <a
                    href={m.href}
                    onMouseEnter={tick}
                    onFocus={tick}
                    {...(m.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="menu-item group relative inline-flex items-center font-fell text-2xl text-bone/70 hover:text-bone focus-visible:text-bone transition-colors"
                  >
                    <span className="menu-caret absolute -left-6 text-blood-bright opacity-0 -translate-x-2 transition-all">▸</span>
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Subtitles, like in a game */}
      <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center px-6 pointer-events-none" aria-live="polite">
        {subtitle && (
          <p key={subtitle.key} className="subtitle max-w-xl text-center text-bone text-base md:text-lg bg-black/60 px-4 py-2">
            {subtitle.who && <span className="text-blood-bright font-semibold">{subtitle.who}: </span>}
            {subtitle.line}
          </p>
        )}
      </div>

      <a href="#survivor" className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 text-ash text-xs tracking-[0.3em] uppercase hover:text-bone hidden md:block">
        scroll, if you dare
      </a>
    </section>
  );
}
