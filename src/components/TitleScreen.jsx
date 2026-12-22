import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flashlight, FlashlightOff, Volume2, VolumeX } from 'lucide-react';
import NurseryCanvas from './NurseryCanvas';
import HangingTags from './HangingTags';
import { pokeLines, resumeUrl, returnLines } from '../data';
import { thud, tick } from '../audio';

const menu = [
  { label: 'About', href: '#survivor' },
  { label: 'Experience', href: '#logs' },
  { label: 'Projects', href: '#evidence' },
  { label: 'Skills', href: '#inventory' },
  { label: 'Awards', href: '#records' },
  { label: 'Contact', href: '#save-room' },
];

export default function TitleScreen({ soundOn, onToggleSound }) {
  const sceneRef = useRef(null);
  const sectionRef = useRef(null);
  const [subtitle, setSubtitle] = useState(null);
  const [torchOn, setTorchOn] = useState(true);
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

  // Switching the flashlight off reveals the message on the wall
  const toggleTorch = useCallback(() => {
    tick();
    say('', torchOn ? 'Now you can read what she wrote.' : 'Better.');
    setTorchOn(!torchOn);
  }, [torchOn, say]);

  // F works like in a game, but only while the nursery is on screen
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'f' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea') || window.scrollY > window.innerHeight * 0.6) return;
      toggleTorch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleTorch]);

  return (
    <section ref={sectionRef} id="top" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-void">
      <h1 className="sr-only">Ayka Imran, software engineer</h1>
      <NurseryCanvas torchOn={torchOn} onPoke={onPoke} sceneRef={sceneRef} />
      <HangingTags items={menu} dark={!torchOn} />

      {/* Subtitles, like in a game */}
      <div className="absolute bottom-[8.5rem] md:bottom-[5.5rem] inset-x-0 z-20 flex justify-center px-6 pointer-events-none" aria-live="polite">
        {subtitle && (
          <p key={subtitle.key} className="subtitle max-w-xl text-center text-bone text-base md:text-lg bg-black/60 px-4 py-2">
            {subtitle.who && <span className="text-blood-bright font-semibold">{subtitle.who}: </span>}
            {subtitle.line}
          </p>
        )}
      </div>

      <div className="absolute bottom-5 inset-x-0 z-20 px-5 md:px-10 flex flex-col md:flex-row items-center justify-between gap-3 pointer-events-none">
        <p className="font-fell text-lg md:text-xl text-bone [text-shadow:0_1px_6px_#000] pointer-events-auto">
          Software engineer, Lahore.{' '}
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" onMouseEnter={tick} className="underline decoration-blood-bright decoration-2 underline-offset-4 hover:text-blood-bright transition-colors">
            Résumé (PDF)
          </a>
        </p>

        <div className="flex gap-2 pointer-events-auto">
          <button onClick={toggleTorch} className="toggle" aria-pressed={torchOn} title="Flashlight (F)">
            {torchOn ? <Flashlight className="w-4 h-4" /> : <FlashlightOff className="w-4 h-4" />}
            <span>Torch {torchOn ? 'on' : 'off'}</span>
          </button>
          <button onClick={onToggleSound} className="toggle" aria-pressed={soundOn} title="Ambient sound">
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>Sound {soundOn ? 'on' : 'off'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
