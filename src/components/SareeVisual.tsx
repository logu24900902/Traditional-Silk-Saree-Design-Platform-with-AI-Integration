import React, { useId } from 'react';
import {
  BorderWidth,
  LightingMode,
  MotifDensity,
  SareeConfig,
  ZARI_OPTIONS,
} from '../data/catalog';

interface SareeVisualProps {
  config: SareeConfig;
  mode?: 'drape' | 'loom' | 'swatch';
  lighting?: LightingMode;
  zariSheen?: boolean;
  flowMotion?: boolean;
  showGuides?: boolean;
  className?: string;
}

const BORDER_HEIGHT: Record<BorderWidth, number> = {
  narrow: 18,
  classic: 30,
  grand: 46,
  bridal: 62,
};

const DENSITY_STEP: Record<MotifDensity, number> = {
  minimal: 68,
  classic: 48,
  rich: 34,
  allover: 25,
};

function MotifGlyph({
  motifId,
  color,
  size = 11,
}: {
  motifId: string;
  color: string;
  size?: number;
}) {
  const half = size / 2;
  switch (motifId) {
    case 'mayil':
      return (
        <g fill={color}>
          <ellipse cx="0" cy="1" rx={half * 0.65} ry={half * 0.45} />
          <path d={`M ${-half * 0.2} 0 Q ${-half * 0.7} ${-half * 0.9} ${half * 0.15} ${-half * 0.85} Q 0 ${-half * 0.35} ${half * 0.1} 0 Z`} />
          <circle cx={half * 0.3} cy={-half * 0.75} r={size * 0.12} />
        </g>
      );
    case 'annapakshi':
      return (
        <g fill={color}>
          <path d={`M ${-half * 0.7} 2 Q 0 ${-half * 0.6} ${half * 0.7} 1 Q ${half * 0.15} ${half * 0.75} ${-half * 0.7} 2 Z`} />
          <path d={`M ${half * 0.35} -1 Q ${half * 0.8} ${-half * 0.85} ${half * 0.25} ${-half * 0.7}`} stroke={color} strokeWidth={1.6} fill="none" />
        </g>
      );
    case 'lotus':
      return (
        <g fill={color}>
          <ellipse cx="0" cy="0" rx={half * 0.28} ry={half * 0.8} />
          <ellipse cx={-half * 0.38} cy={half * 0.1} rx={half * 0.24} ry={half * 0.65} transform="rotate(-28)" />
          <ellipse cx={half * 0.38} cy={half * 0.1} rx={half * 0.24} ry={half * 0.65} transform="rotate(28)" />
        </g>
      );
    case 'mango':
      return (
        <path
          d={`M 0 ${-half * 0.75} C ${half * 0.85} ${-half * 0.45}, ${half * 0.7} ${half * 0.75}, 0 ${half * 0.75} C ${-half * 0.55} ${half * 0.75}, ${-half * 0.45} ${half * 0.05}, 0 ${-half * 0.75} Z`}
          fill={color}
        />
      );
    case 'diamond':
      return (
        <polygon
          points={`0,${-half * 0.8} ${half * 0.65},0 0,${half * 0.8} ${-half * 0.65},0`}
          fill={color}
        />
      );
    default:
      return <circle cx="0" cy="0" r={half * 0.48} fill={color} />;
  }
}

export function SareeVisual({
  config,
  mode = 'drape',
  lighting = 'gallery',
  zariSheen = true,
  flowMotion = false,
  showGuides = false,
  className = '',
}: SareeVisualProps) {
  const uid = useId().replace(/:/g, '');
  const zari = ZARI_OPTIONS.find((z) => z.id === config.zariId) ?? ZARI_OPTIONS[0];
  const borderH = BORDER_HEIGHT[config.borderWidth] ?? 32;
  const motifStep = DENSITY_STEP[config.motifDensity] ?? 46;

  const filterBrightness =
    lighting === 'daylight' ? 'brightness(1.06) saturate(1.03)' : lighting === 'evening' ? 'brightness(0.86) contrast(1.09)' : 'brightness(1)';

  if (mode === 'swatch') {
    return (
      <div
        className={`relative overflow-hidden select-none ${className}`}
        style={{ backgroundColor: config.warpHex }}
        role="img"
        aria-label={`${config.name} woven silk textile preview`}
      >
        <svg viewBox="0 0 360 250" className="w-full h-full block" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={`swatch-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={config.warpHex} />
              <stop offset="55%" stopColor={config.weftHex} />
              <stop offset="100%" stopColor={config.warpHex} />
            </linearGradient>
            <linearGradient id={`swatch-zari-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={zari.hex} />
              <stop offset="50%" stopColor={zari.highlightHex} />
              <stop offset="100%" stopColor={zari.hex} />
            </linearGradient>
            <pattern id={`swatch-motif-${uid}`} width={motifStep} height={motifStep} patternUnits="userSpaceOnUse">
              <g transform={`translate(${motifStep / 2}, ${motifStep / 2})`}>
                <MotifGlyph motifId={config.motifId} color={zari.highlightHex} size={11} />
              </g>
            </pattern>
            <pattern id={`swatch-grain-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 3 H6 M3 0 V6" stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" />
            </pattern>
          </defs>

          {/* Silk body */}
          <rect width="360" height="250" fill={`url(#swatch-body-${uid})`} />
          <rect width="360" height="250" fill={`url(#swatch-grain-${uid})`} />
          <rect width="360" height="250" fill={`url(#swatch-motif-${uid})`} opacity={0.85} />

          {/* Diagonal architectural pallu panel */}
          <polygon points="215,0 360,0 360,250 165,250" fill={config.palluHex} opacity="0.96" />
          <line x1="215" y1="0" x2="165" y2="250" stroke={`url(#swatch-zari-${uid})`} strokeWidth="4" />
          <g opacity="0.88">
            {[0, 1, 2, 3, 4].map((i) => (
              <line
                key={i}
                x1={232 + i * 24}
                y1="0"
                x2={182 + i * 24}
                y2="250"
                stroke={`url(#swatch-zari-${uid})`}
                strokeWidth={config.palluStyle === 'grand_brocade' ? 5 : 2.5}
              />
            ))}
          </g>

          {/* Top & bottom contrast Korvai border */}
          <rect x="0" y="0" width="360" height={Math.max(16, borderH * 0.58)} fill={config.borderHex} />
          <rect x="0" y={250 - Math.max(24, borderH * 0.9)} width="360" height={Math.max(24, borderH * 0.9)} fill={config.borderHex} />
          <line
            x1="0"
            y1={Math.max(16, borderH * 0.58)}
            x2="360"
            y2={Math.max(16, borderH * 0.58)}
            stroke={`url(#swatch-zari-${uid})`}
            strokeWidth="3"
          />
          <line
            x1="0"
            y1={250 - Math.max(24, borderH * 0.9)}
            x2="360"
            y2={250 - Math.max(24, borderH * 0.9)}
            stroke={`url(#swatch-zari-${uid})`}
            strokeWidth="4"
          />

          {/* Border spires or geometric line */}
          {config.borderStyle === 'korvai_temple' &&
            Array.from({ length: 18 }).map((_, i) => {
              const bx = i * 20;
              const by = 250 - Math.max(24, borderH * 0.9);
              return (
                <polygon
                  key={i}
                  points={`${bx},${by} ${bx + 10},${by - 10} ${bx + 20},${by}`}
                  fill={`url(#swatch-zari-${uid})`}
                />
              );
            })}
        </svg>
        {zariSheen && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent animate-zari-sheen" />
          </div>
        )}
      </div>
    );
  }

  if (mode === 'loom') {
    const bodyTop = 44 + borderH * 0.65;
    const bodyBottom = 376 - borderH;
    const bodyHeight = Math.max(120, bodyBottom - bodyTop);

    return (
      <div
        className={`relative w-full h-full flex items-center justify-center p-4 ${className}`}
        style={{ filter: filterBrightness }}
        role="img"
        aria-label={`${config.name} flat handloom roll view`}
      >
        <svg viewBox="0 0 680 430" className="w-full h-full max-w-[660px] drop-shadow-2xl">
          <defs>
            <linearGradient id={`loom-body-${uid}`} x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor={config.warpHex} />
              <stop offset="50%" stopColor={config.weftHex} />
              <stop offset="100%" stopColor={config.warpHex} />
            </linearGradient>
            <linearGradient id={`loom-zari-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={zari.hex} />
              <stop offset="45%" stopColor={zari.highlightHex} />
              <stop offset="100%" stopColor={zari.hex} />
            </linearGradient>
            <pattern id={`loom-motif-${uid}`} width={motifStep} height={motifStep} patternUnits="userSpaceOnUse">
              <g transform={`translate(${motifStep / 2}, ${motifStep / 2})`}>
                <MotifGlyph motifId={config.motifId} color={zari.highlightHex} size={12} />
              </g>
            </pattern>
            <pattern id={`loom-weft-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M0 4 H8 M4 0 V8" stroke="rgba(255,255,255,0.05)" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Outer wooden roller bar indicators */}
          <rect x="20" y="34" width="12" height="352" rx="4" fill="#3D2C20" />
          <rect x="648" y="34" width="12" height="352" rx="4" fill="#3D2C20" />

          {/* Main woven silk yardage */}
          <rect x="32" y="44" width="430" height="332" fill={`url(#loom-body-${uid})`} />
          <rect x="32" y="44" width="430" height="332" fill={`url(#loom-weft-${uid})`} />
          <rect x="32" y={bodyTop} width="430" height={bodyHeight} fill={`url(#loom-motif-${uid})`} opacity="0.9" />

          {/* Grand Pallu Section */}
          <rect x="462" y="44" width="166" height="332" fill={config.palluHex} />
          <rect x="462" y="44" width="166" height="332" fill={`url(#loom-weft-${uid})`} />
          {config.palluStyle === 'grand_brocade' &&
            Array.from({ length: 7 }).map((_, i) => (
              <rect
                key={i}
                x={476 + i * 21}
                y="68"
                width="9"
                height="284"
                fill={`url(#loom-zari-${uid})`}
                opacity="0.82"
              />
            ))}
          {config.palluStyle === 'striped_modern' &&
            [0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={482 + i * 28}
                y="56"
                width={i === 2 ? 16 : 6}
                height="308"
                fill={`url(#loom-zari-${uid})`}
                opacity="0.9"
              />
            ))}
          {config.palluStyle === 'temple_framed' && (
            <>
              <rect x="480" y="92" width="130" height="236" fill="none" stroke={`url(#loom-zari-${uid})`} strokeWidth="4" />
              <rect x="492" y="104" width="106" height="212" fill={`url(#loom-motif-${uid})`} opacity="0.95" />
            </>
          )}

          {/* Top & Bottom Borders */}
          <rect x="32" y="44" width="596" height={borderH * 0.65} fill={config.borderHex} />
          <rect x="32" y={376 - borderH} width="596" height={borderH} fill={config.borderHex} />
          <rect x="32" y={44 + borderH * 0.65 - 4} width="596" height="4" fill={`url(#loom-zari-${uid})`} />
          <rect x="32" y={376 - borderH} width="596" height="5" fill={`url(#loom-zari-${uid})`} />
          <rect x="32" y={376 - 8} width="596" height="3" fill={`url(#loom-zari-${uid})`} opacity="0.7" />

          {/* Border motifs / temples */}
          {config.borderStyle === 'korvai_temple' &&
            Array.from({ length: 24 }).map((_, i) => (
              <polygon
                key={i}
                points={`${32 + i * 25},${376 - borderH} ${44 + i * 25},${376 - borderH - 13} ${57 + i * 25},${376 - borderH}`}
                fill={`url(#loom-zari-${uid})`}
              />
            ))}
          {config.borderStyle === 'peacock_panel' &&
            Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`translate(${58 + i * 48}, ${376 - borderH / 2 + 2})`}>
                <MotifGlyph motifId="mayil" color={zari.highlightHex} size={Math.min(18, borderH * 0.52)} />
              </g>
            ))}
          {config.borderStyle === 'rudraksha_wave' &&
            Array.from({ length: 34 }).map((_, i) => (
              <circle key={i} cx={40 + i * 17.5} cy={376 - borderH + 10} r="3" fill={`url(#loom-zari-${uid})`} />
            ))}

          {/* Kuchu Tassels on pallu edge */}
          {config.kuchuStyle !== 'raw_minimal' &&
            Array.from({ length: 14 }).map((_, i) => (
              <g key={i}>
                <line
                  x1="628"
                  y1={58 + i * 23}
                  x2="646"
                  y2={58 + i * 23}
                  stroke={config.kuchuStyle === 'zari_bead' ? zari.highlightHex : config.palluHex}
                  strokeWidth="2.5"
                />
                {config.kuchuStyle === 'zari_bead' && (
                  <circle cx="639" cy={58 + i * 23} r="2.8" fill={zari.highlightHex} />
                )}
              </g>
            ))}

          {/* Architectural Loom Spec Annotations */}
          <text x="32" y="24" fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            5.5M HANDLOOM BODY · {config.warpHex.toUpperCase()}
          </text>
          <text x="462" y="24" fill="rgba(212,171,106,0.9)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            PALLU PANEL · 0.9M
          </text>
          <text x="32" y="405" fill="rgba(255,255,255,0.55)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            KORVAI SELVEDGE · {config.borderWidth.toUpperCase()} ({zari.name.toUpperCase()})
          </text>
        </svg>
      </div>
    );
  }

  // Default: 2D Couture Fashion Drape Illustration
  const palluOffset = config.drapeStyle === 'seedha' ? -18 : config.drapeStyle === 'royal' ? 18 : 0;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center p-4 overflow-hidden ${className}`}
      style={{ filter: filterBrightness }}
      role="img"
      aria-label={`${config.name} virtual silk saree drape preview`}
    >
      <svg
        viewBox="0 0 420 560"
        className={`w-full h-full max-w-[390px] ${flowMotion ? 'animate-silk-sway' : ''}`}
      >
        <defs>
          <linearGradient id={`drape-body-${uid}`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={config.warpHex} />
            <stop offset="48%" stopColor={config.weftHex} />
            <stop offset="100%" stopColor={config.warpHex} />
          </linearGradient>
          <linearGradient id={`drape-pleat-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
            <stop offset="40%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.24)" />
          </linearGradient>
          <linearGradient id={`drape-zari-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={zari.hex} />
            <stop offset="48%" stopColor={zari.highlightHex} />
            <stop offset="100%" stopColor={zari.hex} />
          </linearGradient>
          <linearGradient id={`drape-pallu-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={config.palluHex} />
            <stop offset="100%" stopColor={config.borderHex} />
          </linearGradient>
          <pattern id={`drape-motif-${uid}`} width={motifStep * 0.85} height={motifStep * 0.85} patternUnits="userSpaceOnUse">
            <g transform={`translate(${motifStep * 0.425}, ${motifStep * 0.425})`}>
              <MotifGlyph motifId={config.motifId} color={zari.highlightHex} size={9.5} />
            </g>
          </pattern>
          <clipPath id={`drape-pallu-clip-${uid}`}>
            <path
              d={
                config.drapeStyle === 'seedha'
                  ? `M${240 + palluOffset} 98 L${292 + palluOffset} 116 L${318 + palluOffset} 348 L${238 + palluOffset} 336 Z`
                  : 'M152 98 L194 96 L154 364 L104 342 Z'
              }
            />
          </clipPath>
          <clipPath id={`drape-skirt-clip-${uid}`}>
            <path
              d={
                config.drapeStyle === 'royal'
                  ? 'M162 222 L258 222 L316 508 L104 508 Z'
                  : 'M162 222 L258 222 L292 508 L128 508 Z'
              }
            />
          </clipPath>
        </defs>

        {/* Soft ambient stage glow so dark silk colors pop on obsidian */}
        <ellipse cx="210" cy="275" rx="145" ry="220" fill="rgba(255,255,255,0.04)" />

        {/* Minimalist couture mannequin pedestal shadow */}
        <ellipse cx="210" cy="526" rx="108" ry="12" fill="rgba(0,0,0,0.34)" />

        {/* Croquis Tailoring Guides (optional) */}
        {showGuides && (
          <g stroke="rgba(212,171,106,0.42)" strokeDasharray="3 4" strokeWidth="1">
            <line x1="210" y1="24" x2="210" y2="520" />
            <line x1="88" y1="112" x2="332" y2="112" />
            <line x1="100" y1="168" x2="320" y2="168" />
            <line x1="108" y1="228" x2="312" y2="228" />
            <text x="16" y="109" fill="rgba(212,171,106,0.85)" fontSize="9" fontFamily="JetBrains Mono, monospace">
              SHOULDER 14.5&quot;
            </text>
            <text x="16" y="165" fill="rgba(212,171,106,0.85)" fontSize="9" fontFamily="JetBrains Mono, monospace">
              BUST 36&quot;
            </text>
            <text x="16" y="225" fill="rgba(212,171,106,0.85)" fontSize="9" fontFamily="JetBrains Mono, monospace">
              WAIST 28&quot;
            </text>
          </g>
        )}

        {/* Sculpted Mannequin Neck & Head Form */}
        <path d="M196 34 C196 18, 224 18, 224 34 L222 72 L198 72 Z" fill="#2A424C" opacity="0.72" />
        <ellipse cx="210" cy="40" rx="17" ry="22" fill="#324D58" opacity="0.72" />
        <path d="M150 96 Q210 74 270 96 L284 114 L136 114 Z" fill="#2A424C" opacity="0.62" />

        {/* Blouse Silhouette */}
        <path
          d="M152 96 L268 96 L278 148 L254 166 L248 198 L172 198 L166 166 L142 148 Z"
          fill={config.blouseStyle === 'matching_butti' ? config.warpHex : config.borderHex}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        {config.blouseStyle === 'brocade_statement' && (
          <path
            d="M152 96 L268 96 L278 148 L254 166 L248 198 L172 198 L166 166 L142 148 Z"
            fill={`url(#drape-motif-${uid})`}
            opacity="0.75"
          />
        )}
        {/* Blouse neckline & sleeve zari trim */}
        <path d="M188 96 Q210 132 232 96" fill="#182C33" />
        <path d="M142 148 L166 166 M278 148 L254 166" stroke={`url(#drape-zari-${uid})`} strokeWidth="4" />

        {/* Lower Saree Skirt Silhouette */}
        <g clipPath={`url(#drape-skirt-clip-${uid})`}>
          <rect x="96" y="218" width="228" height="296" fill={`url(#drape-body-${uid})`} />
          <rect x="96" y="218" width="228" height="296" fill={`url(#drape-motif-${uid})`} opacity="0.9" />

          {/* Center Pleats Depth Shading */}
          {[178, 194, 210, 226, 242].map((px, i) => (
            <path
              key={px}
              d={`M${px} 222 L${px + (i - 2) * 10} 508`}
              stroke="rgba(0,0,0,0.28)"
              strokeWidth="2.4"
            />
          ))}
          <rect x="176" y="222" width="68" height="286" fill={`url(#drape-pleat-${uid})`} opacity="0.52" />

          {/* Bottom Grand Korvai Border */}
          <rect x="96" y={508 - borderH} width="228" height={borderH} fill={config.borderHex} />
          <line
            x1="96"
            y1={508 - borderH}
            x2="324"
            y2={508 - borderH}
            stroke={`url(#drape-zari-${uid})`}
            strokeWidth="4.5"
          />
          <line
            x1="96"
            y1={508 - 7}
            x2="324"
            y2={508 - 7}
            stroke={`url(#drape-zari-${uid})`}
            strokeWidth="2.5"
            opacity="0.75"
          />
          {config.borderStyle === 'korvai_temple' &&
            Array.from({ length: 16 }).map((_, i) => {
              const xStart = 104 + i * 13.5;
              const yBase = 508 - borderH;
              return (
                <polygon
                  key={i}
                  points={`${xStart},${yBase} ${xStart + 6.5},${yBase - 9} ${xStart + 13},${yBase}`}
                  fill={`url(#drape-zari-${uid})`}
                />
              );
            })}
        </g>

        {/* Draped skirt outer subtle rim */}
        <path
          d={
            config.drapeStyle === 'royal'
              ? 'M162 222 L258 222 L316 508 L104 508 Z'
              : 'M162 222 L258 222 L292 508 L128 508 Z'
          }
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />

        {/* Hanging Grand Pallu Tail (Clipped Cleanly) */}
        <g clipPath={`url(#drape-pallu-clip-${uid})`}>
          <rect x="80" y="90" width="270" height="284" fill={`url(#drape-pallu-${uid})`} />
          <rect x="80" y="90" width="270" height="284" fill={`url(#drape-motif-${uid})`} opacity="0.38" />
          {/* Pallu Zari Banding */}
          {config.drapeStyle === 'seedha'
            ? [0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1={210 + palluOffset}
                  y1={270 + i * 16}
                  x2={340 + palluOffset}
                  y2={284 + i * 16}
                  stroke={`url(#drape-zari-${uid})`}
                  strokeWidth={config.palluStyle === 'grand_brocade' ? 6 : 3}
                />
              ))
            : [0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1="88"
                  y1={266 + i * 15}
                  x2="184"
                  y2={300 + i * 15}
                  stroke={`url(#drape-zari-${uid})`}
                  strokeWidth={config.palluStyle === 'grand_brocade' ? 6 : 3}
                />
              ))}
        </g>

        {/* Pallu Outer Zari Border Frame */}
        <path
          d={
            config.drapeStyle === 'seedha'
              ? `M${240 + palluOffset} 98 L${292 + palluOffset} 116 L${318 + palluOffset} 348 L${238 + palluOffset} 336 Z`
              : 'M152 98 L194 96 L154 364 L104 342 Z'
          }
          fill="none"
          stroke={`url(#drape-zari-${uid})`}
          strokeWidth="2.4"
        />

        {/* Draped Torso Pallu Diagonal */}
        <path
          d={
            config.drapeStyle === 'seedha'
              ? 'M240 96 L282 110 L256 268 L178 242 Z'
              : 'M154 98 L206 94 L274 230 L248 244 L152 216 Z'
          }
          fill={`url(#drape-body-${uid})`}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="0.8"
        />
        <path
          d={
            config.drapeStyle === 'seedha'
              ? 'M240 96 L282 110 L256 268 L178 242 Z'
              : 'M154 98 L206 94 L274 230 L248 244 L152 216 Z'
          }
          fill={`url(#drape-motif-${uid})`}
          opacity="0.72"
        />

        {/* Edge Kuchu Tassels on pallu end */}
        {config.kuchuStyle !== 'raw_minimal' &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const xBase = config.drapeStyle === 'seedha' ? 243 + palluOffset + i * 14 : 109 + i * 8.5;
            const yBase = config.drapeStyle === 'seedha' ? 338 + i * 2 : 344 + i * 3.8;
            return (
              <g key={i}>
                <line
                  x1={xBase}
                  y1={yBase}
                  x2={xBase}
                  y2={yBase + 15}
                  stroke={zari.highlightHex}
                  strokeWidth="2"
                />
                {config.kuchuStyle === 'zari_bead' && (
                  <circle cx={xBase} cy={yBase + 9} r="2.1" fill={zari.highlightHex} />
                )}
              </g>
            );
          })}

        {/* Diagonal Gold Waist & Shoulder Border Lines */}
        <path
          d={config.drapeStyle === 'seedha' ? 'M240 96 L178 242' : 'M154 98 L248 244'}
          stroke={`url(#drape-zari-${uid})`}
          strokeWidth={Math.min(6, borderH * 0.13)}
          fill="none"
        />
        <path
          d="M156 222 Q210 236 264 222"
          stroke={`url(#drape-zari-${uid})`}
          strokeWidth="3"
          fill="none"
        />
      </svg>

      {zariSheen && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="w-1/4 h-full bg-gradient-to-r from-transparent via-white/12 to-transparent animate-zari-sheen" />
        </div>
      )}
    </div>
  );
}
