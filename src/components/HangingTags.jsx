import React, { useEffect, useRef } from 'react';
import { tick } from '../audio';

const rest = [-5, 3, -2, 4, -3, 5]; // each tag's own crooked resting angle

/* The main menu: paper tags on a red string, swinging when the cursor brushes past */
export default function HangingTags({ items, dark }) {
  const boxRef = useRef(null);
  const pathRef = useRef(null);
  const tagRefs = useRef([]);

  // Hang the tags along a sagging string (phones get two strings of three)
  useEffect(() => {
    const box = boxRef.current;
    const lay = () => {
      const w = box.clientWidth;
      const narrow = w < 760;
      const perRow = narrow ? 3 : items.length;
      const top = narrow ? 14 : 20;
      const sag = narrow ? 16 : 34;
      let d = '';
      for (let r = 0; r < items.length / perRow; r++) {
        const y = top + r * 92;
        d += `M-10 ${y}Q${w / 2} ${y + sag * 2} ${w + 10} ${y}`;
      }
      pathRef.current.setAttribute('d', d);
      tagRefs.current.forEach((el, i) => {
        const u = ((i % perRow) + 0.5) / perRow;
        const y = top + Math.floor(i / perRow) * 92 + sag * 4 * u * (1 - u);
        el.style.left = `${u * w - el.offsetWidth / 2}px`;
        el.style.top = `${y - 14}px`;
      });
    };
    const ro = new ResizeObserver(lay);
    ro.observe(box);
    document.fonts?.ready.then(lay);
    return () => ro.disconnect();
  }, [items]);

  // Swing physics: each tag is a damped pendulum pushed by the passing cursor
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tags = tagRefs.current.map((el, i) => ({ el, angle: rest[i % rest.length], speed: 0 }));
    let lastX = 0;
    let last = 0;
    let raf;
    let visible = true;
    const onMove = (e) => {
      const dx = Math.max(-40, Math.min(40, e.clientX - lastX));
      lastX = e.clientX;
      if (calm || !visible) return;
      tags.forEach((t) => {
        const r = t.el.getBoundingClientRect();
        const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
        if (d < 130) t.speed -= dx * (1 - d / 130) * 1.6;
      });
    };
    const frame = (ms) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((ms - last) / 1000, 0.04);
      last = ms;
      if (!visible) return;
      tags.forEach((t, i) => {
        const home = rest[i % rest.length] + (calm ? 0 : Math.sin(ms / 1500 + i * 1.3) * 1.2);
        t.speed += (-34 * (t.angle - home) - 2.1 * t.speed) * dt;
        t.angle += t.speed * dt;
        t.el.style.transform = `rotate(${t.angle.toFixed(2)}deg)`;
      });
    };
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(boxRef.current);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <nav ref={boxRef} aria-label="Main menu" className={`tags absolute inset-x-0 top-0 h-[200px] z-10 pointer-events-none ${dark ? 'tags-dark' : ''}`}>
      <svg className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
        <path ref={pathRef} fill="none" stroke="#7f1717" strokeWidth="2.5" />
      </svg>
      <ul>
        {items.map((m, i) => (
          <li key={m.label}>
            <a ref={(el) => (tagRefs.current[i] = el)} href={m.href} onMouseEnter={tick} onFocus={tick} className="tag pointer-events-auto">
              {m.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
