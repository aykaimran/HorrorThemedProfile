import React, { useState } from 'react';
import Chapter from './Chapter';
import { icons } from './icons';
import { alsoCarried, inventory } from '../data';
import { tick } from '../audio';

const bars = { Fluent: 3, Working: 2, Familiar: 1 };

/* Chapter IV: skills as a survival-game inventory */
export default function Inventory() {
  const [sel, setSel] = useState(0);
  const item = inventory[sel];
  const ItemIcon = icons[item.icon];

  return (
    <Chapter id="inventory" n={4} title="Inventory" intro="What I carry into every project. Condition ratings are honest.">
      <div className="reveal max-w-5xl mx-auto grid lg:grid-cols-[1.4fr_1fr] gap-6 inventory-frame p-4 md:p-6">
        <ul className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2" role="listbox" aria-label="Inventory items">
          {inventory.map((it, i) => {
            const Icon = icons[it.icon];
            const on = i === sel;
            return (
              <li key={it.name}>
                <button
                  role="option"
                  aria-selected={on}
                  onClick={() => setSel(i)}
                  onMouseEnter={() => {
                    setSel(i);
                    tick();
                  }}
                  onFocus={() => setSel(i)}
                  className={`slot w-full aspect-square flex flex-col items-center justify-center gap-1.5 cursor-pointer ${on ? 'slot-on' : ''}`}
                >
                  <Icon className="w-7 h-7" strokeWidth={1.4} />
                  <span className="text-[0.62rem] leading-tight text-center px-1 line-clamp-2">{it.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="slot-detail p-6 flex flex-col" aria-live="polite">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 flex items-center justify-center border border-bone/20 bg-black/40">
              <ItemIcon className="w-9 h-9 text-bone" strokeWidth={1.3} />
            </div>
            <div>
              <h3 className="font-fell text-3xl text-bone leading-none">{item.name}</h3>
              <p className="mt-1 text-xs tracking-[0.2em] uppercase text-ash">{item.type}</p>
            </div>
          </div>
          <p className="mt-6 font-doc text-bone/85 leading-relaxed min-h-[4.5rem]">{item.note}</p>
          <div className="mt-auto pt-6">
            <p className="text-xs tracking-[0.2em] uppercase text-ash mb-2">Condition: {item.condition}</p>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((n) => (
                <span key={n} className={`h-2 flex-1 ${n <= bars[item.condition] ? 'bg-blood-bright' : 'bg-bone/10'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="reveal max-w-5xl mx-auto mt-4 text-center text-sm text-ash">Also in the bag: {alsoCarried.join(' · ')}</p>
    </Chapter>
  );
}
