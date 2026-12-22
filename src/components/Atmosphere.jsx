import React, { useEffect, useRef, useState } from 'react';

/*
  Page-wide effects: film grain, vignette, a flashlight that follows the
  cursor once you leave the title screen, and a rare power flicker.
  Reduced motion and touch screens turn the heavy parts off.
*/
export default function Atmosphere() {
  const torchRef = useRef(null);
  const [pastTitle, setPastTitle] = useState(false);
  const [canTorch] = useState(
    () => window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const onScroll = () => setPastTitle(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!canTorch) return;
    const onMove = (e) => {
      torchRef.current?.style.setProperty('--x', `${e.clientX}px`);
      torchRef.current?.style.setProperty('--y', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [canTorch]);

  // the power stutters now and then
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t;
    const schedule = () => {
      t = setTimeout(() => {
        document.documentElement.classList.add('power-flicker');
        setTimeout(() => document.documentElement.classList.remove('power-flicker'), 650);
        schedule();
      }, 14000 + Math.random() * 18000);
    };
    schedule();
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {canTorch && (
        <div
          ref={torchRef}
          className={`torch-overlay ${pastTitle ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden="true"
        />
      )}
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
    </>
  );
}
