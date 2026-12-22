import React, { useEffect, useRef, useState } from 'react';
import PaintedNursery from '../scene/PaintedNursery';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/* React wrapper around the three.js nursery */
export default function NurseryCanvas({ torchOn, onPoke, sceneRef }) {
  const mountRef = useRef(null);
  const pokeRef = useRef(onPoke);
  const torchRef = useRef(torchOn);
  const [supported] = useState(hasWebGL);

  useEffect(() => {
    pokeRef.current = onPoke;
  }, [onPoke]);

  useEffect(() => {
    if (!supported || !mountRef.current) return;
    let nursery = null;
    let gone = false;
    // the name is painted with web fonts, so wait for them (or carry on without if they fail)
    PaintedNursery.load()
      .catch(() => {})
      .then(() => {
        if (gone) return;
        nursery = new PaintedNursery(mountRef.current, { onPoke: () => pokeRef.current?.() });
        nursery.setTorch(torchRef.current);
        if (sceneRef) sceneRef.current = nursery;
        if (import.meta.env.DEV) window.__nursery = nursery; // handy for debugging in the console
      });
    return () => {
      gone = true;
      nursery?.dispose();
      if (sceneRef) sceneRef.current = null;
    };
  }, [supported, sceneRef]);

  useEffect(() => {
    torchRef.current = torchOn;
    sceneRef?.current?.setTorch(torchOn);
  }, [torchOn, sceneRef]);

  if (!supported) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_45%,#2a1a14,#050403_60%)]" aria-hidden="true">
        <p className="font-fell text-[16vw] leading-none text-bone">Ayka Imran</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0"
      role="img"
      aria-label="A dark nursery with the name Ayka Imran painted on the wall. A cracked porcelain doll sits in a rocking chair, and her glass eyes follow your cursor."
    />
  );
}
