import React, { useEffect, useRef } from 'react';

const roll = [
  ['A portfolio by', 'Ayka Imran'],
  ['Written, designed & built by', 'Ayka Imran'],
  ['Annabelle', 'as herself'],
  ['Built with', 'React · three.js · Tailwind CSS'],
  ['Every texture and sound', 'generated in code, in your browser'],
  ['No dolls were harmed', 'one was poked, repeatedly'],
];

/* End credits, and a pair of eyes that were watching the whole time */
export default function Credits() {
  const eyesRef = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      const el = eyesRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 400));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 300));
      el.style.setProperty('--dx', `${dx * 6}px`);
      el.style.setProperty('--dy', `${dy * 4}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <footer className="relative pt-24 pb-40 text-center overflow-hidden">
      <p className="reveal font-fell text-5xl md:text-7xl text-bone">The End<span className="text-blood-bright">?</span></p>
      <dl className="reveal mt-16 space-y-7">
        {roll.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[0.68rem] tracking-[0.3em] uppercase text-ash">{k}</dt>
            <dd className="mt-1 font-fell text-2xl text-bone/90">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-16 text-xs text-ash/70">© {new Date().getFullYear()} Ayka Imran</p>

      <div ref={eyesRef} className="watcher absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-7" aria-hidden="true">
        <span className="watcher-eye" />
        <span className="watcher-eye" />
      </div>
    </footer>
  );
}
