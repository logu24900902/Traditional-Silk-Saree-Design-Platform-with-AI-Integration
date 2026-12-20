import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import {
  ARCHIVE_COLLECTION,
  FOUNDER_NAME,
  SareeConfig,
  ViewRoute,
} from '../data/catalog';
import { calculateSpecSummary, formatInr } from '../utils/studioMath';
import { SareeVisual } from './SareeVisual';
import { HowItWorksSection } from './HowItWorksSection';

interface HomeViewProps {
  announcement: string;
  dispatchLeadWeeks: number;
  acceptingCommissions: boolean;
  onNavigate: (route: ViewRoute) => void;
  onLoadDesign: (config: SareeConfig) => void;
}

export function HomeView({
  announcement,
  dispatchLeadWeeks,
  acceptingCommissions,
  onNavigate,
  onLoadDesign,
}: HomeViewProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const heroItem = ARCHIVE_COLLECTION[heroIdx] ?? ARCHIVE_COLLECTION[0];
  const heroSpec = calculateSpecSummary(heroItem.config);
  const featured = ARCHIVE_COLLECTION.slice(0, 3);

  return (
    <div>
      {/* Quiet Studio Announcement Bar */}
      {announcement && (
        <div className="bg-[#0B1B21] text-[#D4AB6A] text-xs py-2 px-6 text-center">
          <span>{announcement}</span>
          <span className="mx-2 text-white/30" aria-hidden="true">·</span>
          <span className="text-white/80">
            {acceptingCommissions
              ? `Current loom dispatch: ${dispatchLeadWeeks} weeks`
              : 'Commission queue temporarily paused'}
          </span>
        </div>
      )}

      {/* Editorial Split Hero */}
      <section className="max-w-[1280px] mx-auto px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-[#4B5D66] tracking-wide mb-5">
                Kanchipuram &amp; Salem Handloom Collective · Silk Mark Certified
              </p>
              <h1
                className="font-display text-[#0F1C22] font-semibold leading-[1.06] tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4rem)' }}
              >
                Modern bespoke silk, woven directly on the loom.
              </h1>
              <p className="mt-6 text-base text-[#4B5D66] leading-relaxed max-w-[52ch]">
                Configure pure mulberry warp colors, Korvai temple borders, and heritage zari motifs in our interactive studio—then collaborate straight with a verified master weaver from loom setup to doorstep delivery.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#0D4A52] text-white text-sm font-medium hover:bg-[#09373D] transition-colors cursor-pointer"
                >
                  Open Design Studio
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#C2CCD2] text-[#0F1C22] text-sm font-medium hover:border-[#0D4A52] hover:text-[#0D4A52] transition-colors cursor-pointer"
                >
                  Account &amp; Founder Portal
                </button>
              </div>
            </div>

            {/* Quiet Hero Spec Strip */}
            <div className="mt-12 pt-6 border-t border-[#DCE3E7] grid grid-cols-3 gap-6">
              <div>
                <div className="font-mono text-lg font-medium text-[#0F1C22] tabular-nums">
                  {heroSpec.weightGrams}g
                </div>
                <div className="text-xs text-[#6A7C85] mt-0.5">Pure Silk Weight</div>
              </div>
              <div>
                <div className="font-mono text-lg font-medium text-[#0F1C22] tabular-nums">
                  {heroSpec.weavingDays} days
                </div>
                <div className="text-xs text-[#6A7C85] mt-0.5">Loom Duration</div>
              </div>
              <div>
                <div className="font-mono text-lg font-medium text-[#0F1C22] tabular-nums">
                  {formatInr(heroSpec.estimatedPrice)}
                </div>
                <div className="text-xs text-[#6A7C85] mt-0.5">Direct Loom Price</div>
              </div>
            </div>
          </div>

          {/* Right Live Drape Showcase */}
          <div className="lg:col-span-6 bg-[#0B1B21] weave-grid-dark relative flex flex-col justify-between min-h-[460px] p-6 border border-[#193540]">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span className="font-mono">{heroItem.sku}</span>
              <span>{heroItem.cluster}</span>
            </div>

            <div className="flex-1 flex items-center justify-center">
              <SareeVisual
                config={heroItem.config}
                mode="drape"
                lighting="gallery"
                zariSheen
                flowMotion
                className="h-[360px]"
              />
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-white">{heroItem.title}</div>
                <div className="text-xs text-white/60 mt-0.5">{heroSpec.zariName} · {heroSpec.motifName}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/50 mr-1 hidden sm:inline">Preview</span>
                {ARCHIVE_COLLECTION.slice(0, 3).map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroIdx(idx)}
                    aria-label={`Preview ${item.title}`}
                    className={`w-7 h-7 border transition-colors cursor-pointer ${
                      heroIdx === idx ? 'border-[#D4AB6A] scale-105' : 'border-white/25 opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: item.config.warpHex }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    onLoadDesign(heroItem.config);
                    onNavigate('studio');
                  }}
                  className="ml-2 text-xs text-[#D4AB6A] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Customize
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Faithful 5-Step How It Works Band */}
      <HowItWorksSection onNavigate={onNavigate} />

      {/* Featured Editions Grid (3-column uniform cards) */}
      <section className="max-w-[1280px] mx-auto px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#0F1C22]">
              Signature Loom Editions
            </h2>
            <p className="mt-2 text-sm text-[#4B5D66]">
              Start from an archival handloom palette and tailor every thread in the studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('archives')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4A52] hover:underline cursor-pointer"
          >
            View all editions
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((item) => {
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
                    <div className="text-xs text-[#6A7C85] flex items-center gap-2">
                      <span>{item.cluster}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.collection}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-[#0F1C22] font-sans">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4B5D66] leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#EDF1F3] flex items-center justify-between gap-4">
                    <span className="font-mono text-sm font-medium text-[#0F1C22] tabular-nums">
                      {formatInr(spec.estimatedPrice)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadDesign(item.config);
                        onNavigate('studio');
                      }}
                      className="text-xs font-medium text-[#0D4A52] hover:underline cursor-pointer"
                    >
                      Open in Studio
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quiet Governance & Craft Charter Band */}
      <section className="max-w-[1280px] mx-auto px-6 pb-20">
        <div className="bg-white border border-[#DCE3E7] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-6 h-6 text-[#0D4A52] shrink-0 mt-1" />
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#0F1C22]">
                Verified Studio Governance
              </h3>
              <p className="mt-1 text-sm text-[#4B5D66] max-w-[60ch]">
                Every artisan listing, loom assignment, and Silk Mark verification record is governed directly by Founder <strong className="text-[#0F1C22]">{FOUNDER_NAME}</strong> through authenticated access controls.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('founder')}
            className="px-5 py-2.5 text-xs font-medium text-[#0F1C22] border border-[#C2CCD2] hover:border-[#0D4A52] hover:text-[#0D4A52] transition-colors whitespace-nowrap cursor-pointer"
          >
            Founder Governance
          </button>
        </div>
      </section>
    </div>
  );
}
