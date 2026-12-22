import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import Chapter from './Chapter';
import { icons } from './icons';
import { evidence } from '../data';

// small fixed tilts so the board looks pinned by hand, not generated
const tilts = [-4, 3, -2, 5, -3, 2, -5, 4, -1];

/* Chapter III: projects as polaroids on a cork board, joined with red string */
export default function EvidenceBoard() {
  const boardRef = useRef(null);
  const pinRefs = useRef([]);
  const [strings, setStrings] = useState([]);
  const [open, setOpen] = useState(null);

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const b = board.getBoundingClientRect();
    const pts = pinRefs.current.filter(Boolean).map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top];
    });
    // connect each pin to the next, plus a few cross-links, with sagging string
    const pairs = pts.slice(1).map((p, i) => [pts[i], p]);
    [[0, 4], [2, 6], [1, 8]].forEach(([a, c]) => pts[a] && pts[c] && pairs.push([pts[a], pts[c]]));
    setStrings(
      pairs.map(([[x1, y1], [x2, y2]]) => {
        const sag = Math.min(60, Math.hypot(x2 - x1, y2 - y1) * 0.15);
        return `M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}`;
      })
    );
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(boardRef.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <Chapter id="evidence" n={3} title="The Evidence" intro="Everything I've built, pinned to the wall. Click a photo to open its case file.">
      <div ref={boardRef} className="reveal cork relative rounded-sm p-6 sm:p-10 md:p-14">
        <svg className="pointer-events-none absolute inset-0 w-full h-full z-10" aria-hidden="true">
          {strings.map((d, i) => (
            <path key={i} d={d} stroke="#9e1b1b" strokeWidth="2" fill="none" opacity="0.85" />
          ))}
        </svg>

        <ul className="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-12 md:gap-x-12 md:gap-y-16 lg:gap-x-6">
          {evidence.map((e, i) => {
            const Icon = icons[e.icon];
            return (
              <li key={e.id} className="relative flex justify-center">
                <button
                  onClick={() => setOpen(e)}
                  className="polaroid group relative w-full max-w-[15rem] cursor-pointer text-left"
                  style={{ rotate: `${tilts[i % tilts.length]}deg` }}
                  aria-label={`Open case file: ${e.title}`}
                >
                  <span
                    ref={(el) => (pinRefs.current[i] = el)}
                    className="pin absolute -top-2 left-1/2 -translate-x-1/2 z-20"
                    aria-hidden="true"
                  />
                  <span className="photo relative block aspect-square overflow-hidden">
                    <Icon className="absolute inset-0 m-auto w-1/2 h-1/2 text-bone/25 group-hover:text-bone/45 transition-colors" strokeWidth={1} />
                    {e.redacted && <span className="absolute inset-x-4 top-1/2 h-6 -translate-y-1/2 bg-black" />}
                    {e.status === 'Live' && (
                      <span className="absolute top-2 right-2 font-doc text-[0.62rem] tracking-widest uppercase text-bone bg-blood px-1.5 py-0.5">live</span>
                    )}
                  </span>
                  <span className="block pt-3 pb-1 font-hand text-2xl md:text-[1.7rem] text-ink leading-none">
                    {e.title}
                  </span>
                  <span className="block font-hand text-lg text-ink/60 leading-none">{e.year}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
        >
          <div className="paper case-open relative w-full max-w-2xl max-h-[88vh] overflow-y-auto p-7 md:p-10" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setOpen(null)}
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-ink/70 hover:text-ink cursor-pointer"
              aria-label="Close case file"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="font-doc text-xs tracking-[0.25em] uppercase text-ink/60">
              Case file #{String(open.id).padStart(3, '0')} · {open.kind} · {open.year}
            </p>
            <h3 id="case-title" className="mt-2 font-fell text-5xl text-ink">
              {open.title}
            </h3>
            <p className={`stamp mt-4 ${open.status === 'Open' ? 'stamp-ink' : ''}`}>Case {open.status}</p>

            <dl className="mt-6 font-doc text-ink space-y-5">
              <div>
                <dt className="text-xs tracking-[0.2em] uppercase text-ink/55">Finding</dt>
                <dd className="mt-1 text-lg">{open.finding}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.2em] uppercase text-ink/55">Report</dt>
                <dd className="mt-1 leading-relaxed">
                  {open.redacted ? (
                    <>
                      <span className="bg-ink text-ink select-none">████████ ██████</span> {open.summary}{' '}
                      <span className="bg-ink text-ink select-none">██████████</span>
                    </>
                  ) : (
                    open.summary
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.2em] uppercase text-ink/55">Tools found at the scene</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {open.tags.map((t) => (
                    <span key={t} className="border border-ink/40 px-2 py-0.5 text-sm">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            {open.url && (
              <a
                href={open.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 bg-blood text-bone px-5 py-3 font-doc text-sm tracking-wider uppercase hover:bg-blood-bright transition-colors"
              >
                Visit the live site <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </Chapter>
  );
}
