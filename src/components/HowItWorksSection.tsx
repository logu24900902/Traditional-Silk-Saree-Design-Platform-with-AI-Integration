import React from 'react';
import { HOW_IT_WORKS_STEPS, ViewRoute } from '../data/catalog';

interface HowItWorksSectionProps {
  onNavigate: (route: ViewRoute) => void;
}

export function HowItWorksSection({ onNavigate }: HowItWorksSectionProps) {
  return (
    <section
      id="how-it-works"
      className="bg-[#EDF1F3] border-y border-[#DCE3E7] py-20 px-6"
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-14">
          <h2 className="font-display text-4xl md:text-[44px] font-bold text-[#0D4A52] tracking-tight leading-none">
            How It Works
          </h2>
          <div className="mt-3.5 h-[5px] w-36 bg-[#B8863B]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-6">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <button
              key={step.number}
              type="button"
              onClick={() => onNavigate(step.targetRoute)}
              className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
            >
              <div className="w-20 h-20 rounded-full bg-[#0D4A52] border-[3px] border-[#B8863B] flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1">
                <span className="font-display text-3xl font-bold text-white tabular-nums">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-[#0D4A52] group-hover:text-[#09373D] transition-colors">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-[#4B5D66] leading-snug max-w-[180px]">
                {step.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
