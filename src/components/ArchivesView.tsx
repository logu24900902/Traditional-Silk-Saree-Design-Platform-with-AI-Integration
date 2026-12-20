import React, { useState } from 'react';
import {
  ARCHIVE_COLLECTION,
  ArchiveItem,
  SareeConfig,
  ViewRoute,
} from '../data/catalog';
import { calculateSpecSummary, formatInr } from '../utils/studioMath';
import { SareeVisual } from './SareeVisual';

interface ArchivesViewProps {
  onLoadDesign: (config: SareeConfig) => void;
  onNavigate: (route: ViewRoute) => void;
}

const CATEGORIES: ('All' | ArchiveItem['collection'])[] = [
  'All',
  'Bridal',
  'Temple',
  'Contemporary',
  'Tissue',
];

export function ArchivesView({ onLoadDesign, onNavigate }: ArchivesViewProps) {
  const [filter, setFilter] = useState<'All' | ArchiveItem['collection']>('All');

  const items =
    filter === 'All'
      ? ARCHIVE_COLLECTION
      : ARCHIVE_COLLECTION.filter((item) => item.collection === filter);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCE3E7]">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#0F1C22]">
            Curated Silk Archives
          </h1>
          <p className="mt-2 text-sm text-[#4B5D66] max-w-[56ch]">
            Reference editions crafted across Kanchipuram, Salem, Varanasi, and Chanderi. Load any weave directly into the studio to customize threads and borders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDF1F3]" role="tablist" aria-label="Filter archives">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === cat
                  ? 'bg-white text-[#0D4A52] shadow-sm'
                  : 'text-[#4B5D66] hover:text-[#0F1C22]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => {
          const spec = calculateSpecSummary(item.config);
          return (
            <article
              key={item.id}
              className="bg-white border border-[#DCE3E7] flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full bg-[#0B1B21]">
                <SareeVisual config={item.config} mode="swatch" zariSheen={false} className="w-full h-full" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6A7C85]">
                    <span>{item.cluster} · {item.collection}</span>
                    <span className="font-mono">{item.sku}</span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-[#0F1C22] font-sans">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#4B5D66] leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EDF1F3] flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-sm font-medium text-[#0F1C22] tabular-nums">
                      {formatInr(spec.estimatedPrice)}
                    </div>
                    <div className="text-[11px] text-[#6A7C85] tabular-nums">
                      {spec.weavingDays} days · {spec.weightGrams}g
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadDesign(item.config);
                      onNavigate('studio');
                    }}
                    className="px-4 py-2 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Customize
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
