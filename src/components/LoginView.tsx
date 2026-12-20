import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import {
  DEFAULT_CONFIG,
  FOUNDER_NAME,
  PRIMARY_FOUNDER_EMAIL,
  ViewRoute,
} from '../data/catalog';
import { AccountRole, useAuth } from '../context/AuthContext';
import { SareeVisual } from './SareeVisual';

interface LoginViewProps {
  onNavigate: (route: ViewRoute) => void;
}

type LoginPortal = 'customer' | 'weaver' | 'founder';

export function LoginView({ onNavigate }: LoginViewProps) {
  const {
    user,
    isFounder,
    isSigningIn,
    authError,
    signInWithGoogle,
    logout,
    clearAuthError,
  } = useAuth();
  const [portal, setPortal] = useState<LoginPortal>('customer');

  const handleSignIn = async () => {
    clearAuthError();
    const mappedRole: AccountRole = portal === 'weaver' ? 'weaver' : 'customer';
    const ok = await signInWithGoogle(mappedRole);
    if (ok) {
      if (portal === 'founder') {
        onNavigate('founder');
      } else if (portal === 'weaver') {
        onNavigate('connect');
      } else {
        onNavigate('studio');
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Obsidian Editorial Showcase */}
      <div className="lg:col-span-6 bg-[#0B1B21] weave-grid-dark text-white p-8 md:p-14 flex flex-col justify-between relative overflow-hidden">
        <div>
          <p className="text-xs font-mono text-[#D4AB6A] tracking-wide">
            Sree Pavithra Silks · Secure Atelier Access
          </p>
          <h1
            className="mt-5 font-display font-semibold leading-[1.05] text-white text-balance"
            style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
          >
            Crafted by master weavers. Protected by verified access.
          </h1>
          <p className="mt-5 text-sm md:text-base text-white/70 leading-relaxed max-w-[46ch]">
            Sign in to save bespoke saree specifications to your private vault, consult directly with verified Kanchipuram looms, and track every stage from vat dyeing to doorstep delivery.
          </p>
        </div>

        <div className="my-8 flex items-center justify-center">
          <div className="w-full max-w-[360px] border border-white/15 bg-[#10262E]/80 p-3">
            <SareeVisual
              config={DEFAULT_CONFIG}
              mode="swatch"
              zariSheen
              className="aspect-[16/10] w-full"
            />
            <div className="pt-3 flex items-center justify-between text-xs text-white/70 font-mono">
              <span>SPS-KAN-PUMA-0D4</span>
              <span className="text-[#D4AB6A]">Silk Mark Certified</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-white/10 text-xs">
          <div>
            <div className="text-white font-medium">Direct Loom Chat</div>
            <div className="text-white/55 mt-1">Encrypted customer-weaver threads</div>
          </div>
          <div>
            <div className="text-white font-medium">Private Vault</div>
            <div className="text-white/55 mt-1">Owner-isolated design records</div>
          </div>
          <div>
            <div className="text-white font-medium">Founder Controls</div>
            <div className="text-white/55 mt-1">Verified email &amp; rule enforced</div>
          </div>
        </div>
      </div>

      {/* Right Crisp Porcelain Sign-In Studio */}
      <div className="lg:col-span-6 bg-[#F5F7F8] flex items-center justify-center p-8 md:p-14">
        <div className="w-full max-w-md bg-white border border-[#DCE3E7] p-8 md:p-10">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-semibold text-[#0F1C22]">
              {user ? 'Signed In' : 'Welcome back'}
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5D66]">
              {user
                ? 'Choose where you would like to continue.'
                : 'Select your portal and continue securely with Google.'}
            </p>
          </div>

          {!user ? (
            <>
              {/* Portal Selector Tabs */}
              <div
                className="grid grid-cols-3 gap-1 p-1 bg-[#EDF1F3] mb-6"
                role="tablist"
                aria-label="Account portal selection"
              >
                {([
                  { id: 'customer', label: 'Customer' },
                  { id: 'weaver', label: 'Weaver' },
                  { id: 'founder', label: 'Founder' },
                ] as { id: LoginPortal; label: string }[]).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={portal === tab.id}
                    onClick={() => {
                      setPortal(tab.id);
                      clearAuthError();
                    }}
                    className={`py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      portal === tab.id
                        ? 'bg-white text-[#0D4A52] shadow-sm'
                        : 'text-[#4B5D66] hover:text-[#0F1C22]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Portal Context Panel */}
              <div className="p-4 bg-[#F5F7F8] border border-[#DCE3E7] mb-6 text-sm">
                {portal === 'customer' && (
                  <div className="flex items-start gap-3">
                    <UserCheck className="w-4 h-4 text-[#0D4A52] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#0F1C22]">Customer Atelier Account</div>
                      <p className="text-xs text-[#4B5D66] mt-1 leading-relaxed">
                        Save custom saree palettes, message verified weavers, and track weaving milestones in real time.
                      </p>
                    </div>
                  </div>
                )}
                {portal === 'weaver' && (
                  <div className="flex items-start gap-3">
                    <KeyRound className="w-4 h-4 text-[#0D4A52] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#0F1C22]">Master Weaver Account</div>
                      <p className="text-xs text-[#4B5D66] mt-1 leading-relaxed">
                        Connect with commissioning customers and maintain your studio bio. Verification badges remain strictly Founder-approved.
                      </p>
                    </div>
                  </div>
                )}
                {portal === 'founder' && (
                  <div className="flex items-start gap-3">
                    <Lock className="w-4 h-4 text-[#B8863B] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#0F1C22]">Authorized Founder Portal</div>
                      <p className="text-xs text-[#4B5D66] mt-1 leading-relaxed">
                        Restricted exclusively to verified Founder <span className="font-mono text-[#0F1C22]">{PRIMARY_FOUNDER_EMAIL}</span> or authorized co-admin accounts approved inside the console. Unauthorized accounts are denied by database security rules.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {authError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 bg-[#FBF2F2] border border-[#E5C2C2] text-xs text-[#7B2626] leading-relaxed"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void handleSignIn()}
                className="w-full py-3.5 px-4 bg-[#0D4A52] text-white text-sm font-medium hover:bg-[#09373D] disabled:opacity-60 transition-colors flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                  />
                </svg>
                {isSigningIn
                  ? 'Verifying account...'
                  : portal === 'founder'
                    ? 'Verify & Sign In as Founder'
                    : `Continue with Google (${portal === 'weaver' ? 'Weaver' : 'Customer'})`}
              </button>

              <p className="mt-5 text-xs text-[#6A7C85] text-center leading-relaxed">
                Authentication is powered by verified Google Sign-In. Private contact details are isolated in owner-only records.
              </p>
            </>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-[#F5F7F8] border border-[#DCE3E7] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0D4A52] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-medium text-[#0F1C22] truncate">
                    {user.displayName || 'Authenticated User'}
                  </div>
                  <div className="text-xs text-[#4B5D66] truncate mt-0.5 font-mono">
                    {user.email}
                  </div>
                  <div className="mt-2 text-xs text-[#0D4A52] font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {isFounder ? `Authorized Founder · ${FOUNDER_NAME}` : 'Verified Patron Account'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="w-full py-3 px-4 bg-[#0D4A52] text-white text-sm font-medium hover:bg-[#09373D] flex items-center justify-between cursor-pointer"
                >
                  Open Bespoke Studio
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('vault')}
                  className="w-full py-3 px-4 border border-[#C2CCD2] text-[#0F1C22] text-sm font-medium hover:border-[#0D4A52] flex items-center justify-between cursor-pointer"
                >
                  View Saved Vault &amp; Orders
                  <ArrowRight className="w-4 h-4" />
                </button>
                {isFounder && (
                  <button
                    type="button"
                    onClick={() => onNavigate('founder')}
                    className="w-full py-3 px-4 border border-[#B8863B] bg-[#F4EFE6] text-[#0F1C22] text-sm font-medium hover:bg-[#EAE0CE] flex items-center justify-between cursor-pointer"
                  >
                    Open Authorized Founder Console
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 text-xs font-medium text-[#4B5D66] hover:text-[#0F1C22] underline cursor-pointer"
              >
                Sign out of this account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
