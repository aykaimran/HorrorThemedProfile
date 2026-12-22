import React, { useEffect, useRef, useState } from 'react';
import Nursery from '../scene/Nursery';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/* React wrapper around the three.js nursery */
export default function NurseryCanvas({ lightsOn, onPoke, sceneRef }) {
  const mountRef = useRef(null);
  const pokeRef = useRef(onPoke);
  const [supported] = useState(hasWebGL);

  useEffect(() => {
    pokeRef.current = onPoke;
  }, [onPoke]);

  useEffect(() => {
    if (!supported || !mountRef.current) return;
    const nursery = new Nursery(mountRef.current, { onPoke: () => pokeRef.current?.() });
    if (sceneRef) sceneRef.current = nursery;
    if (import.meta.env.DEV) window.__nursery = nursery; // handy for debugging in the console
    return () => {
      nursery.dispose();
      if (sceneRef) sceneRef.current = null;
    };
  }, [supported, sceneRef]);

  useEffect(() => {
    sceneRef?.current?.setLightsOn(lightsOn);
  }, [lightsOn, sceneRef]);

  if (!supported) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_45%,#2a1a14,#050403_60%)]" aria-hidden="true" />
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0"
      role="img"
      aria-label="A dark nursery. A cracked porcelain doll sits in a rocking chair, and her glass eyes follow your cursor."
    />
  );
}
