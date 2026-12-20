import React from 'react';
import { FOUNDER_NAME, ViewRoute } from '../data/catalog';

interface FooterProps {
  onNavigate: (route: ViewRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-white border-t border-[#DCE3E7] no-print">
      <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4B5D66]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-display text-lg font-semibold text-[#0F1C22]">
            Sree Pavithra Silks
          </span>
          <span className="text-[#C2CCD2]" aria-hidden="true">|</span>
          <span>Silk Mark Certified Handloom</span>
          <span className="text-[#C2CCD2]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('founder')}
            className="hover:text-[#0D4A52] underline-offset-4 hover:underline cursor-pointer"
          >
            Founder: {FOUNDER_NAME}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <button type="button" onClick={() => onNavigate('studio')} className="hover:text-[#0F1C22] cursor-pointer">
            Studio
          </button>
          <button type="button" onClick={() => onNavigate('archives')} className="hover:text-[#0F1C22] cursor-pointer">
            Archives
          </button>
          <button type="button" onClick={() => onNavigate('connect')} className="hover:text-[#0F1C22] cursor-pointer">
            Connect
          </button>
          <button type="button" onClick={() => onNavigate('login')} className="hover:text-[#0F1C22] cursor-pointer">
            Sign In
          </button>
        </div>
      </div>
    </footer>
  );
}
