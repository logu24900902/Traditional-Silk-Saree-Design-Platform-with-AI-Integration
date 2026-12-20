import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ViewRoute } from '../data/catalog';
import { useAuth } from '../context/AuthContext';

interface TopNavProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
}

const NAV_ITEMS: { route: ViewRoute; label: string }[] = [
  { route: 'studio', label: 'Studio' },
  { route: 'archives', label: 'Archives' },
  { route: 'connect', label: 'Connect' },
  { route: 'vault', label: 'Vault' },
  { route: 'founder', label: 'Founder' },
];

export function TopNav({ activeRoute, onNavigate }: TopNavProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: ViewRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE3E7] no-print">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-semibold tracking-tight text-[#0F1C22] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0D4A52] transition-colors"
        >
          Sree Pavithra Silks
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0D4A52] border-[#B8863B]'
                    : 'text-[#4B5D66] border-transparent hover:text-[#0F1C22] hover:border-[#C2CCD2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => {
                void logout();
              }}
              className="px-4 py-2 text-xs font-medium text-[#0F1C22] border border-[#C2CCD2] hover:border-[#0D4A52] hover:text-[#0D4A52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="px-5 py-2 text-xs font-medium text-white bg-[#0D4A52] hover:bg-[#09373D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 text-[#0F1C22] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE3E7] bg-white px-6 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`block w-full text-left py-2.5 text-sm font-medium border-b border-[#EDF1F3] cursor-pointer ${
                activeRoute === item.route ? 'text-[#0D4A52]' : 'text-[#4B5D66]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  void logout();
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 text-sm font-medium text-[#0F1C22] border border-[#C2CCD2] cursor-pointer"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#0D4A52] cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
