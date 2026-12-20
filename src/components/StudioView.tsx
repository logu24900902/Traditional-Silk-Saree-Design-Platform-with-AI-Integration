import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  FileText,
  Printer,
  Send,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  BLOUSE_OPTIONS,
  BORDER_STYLES,
  BorderWidth,
  COLOR_PRESETS,
  COLOR_SWATCHES,
  DrapeStyle,
  FABRICS,
  KUCHU_OPTIONS,
  LightingMode,
  MOTIF_OPTIONS,
  MotifDensity,
  PALLU_OPTIONS,
  SareeConfig,
  ViewRoute,
  WeaverProfile,
  ZARI_OPTIONS,
} from '../data/catalog';
import {
  calculateSpecSummary,
  formatInr,
  isValidHexColor,
  makeSafeDocId,
} from '../utils/studioMath';
import { validateCommissionInput } from '../utils/authPolicy';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { useAuth } from '../context/AuthContext';
import { SareeVisual } from './SareeVisual';

interface StudioViewProps {
  config: SareeConfig;
  weavers: WeaverProfile[];
  onChangeConfig: (next: SareeConfig) => void;
  onNavigate: (route: ViewRoute) => void;
}

type StudioStep = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_TABS: { id: StudioStep; label: string }[] = [
  { id: 1, label: '1. Fabric' },
  { id: 2, label: '2. Colors' },
  { id: 3, label: '3. Zari & Border' },
  { id: 4, label: '4. Motifs' },
  { id: 5, label: '5. Pallu & Kuchu' },
  { id: 6, label: '6. Blouse' },
];

export function StudioView({ config, weavers, onChangeConfig, onNavigate }: StudioViewProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<StudioStep>(1);
  const [viewMode, setViewMode] = useState<'drape' | 'loom'>('drape');
  const [lighting, setLighting] = useState<LightingMode>('gallery');
  const [zariSheen, setZariSheen] = useState(true);
  const [flowMotion, setFlowMotion] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [zoom, setZoom] = useState(1);

  const [showSpecModal, setShowSpecModal] = useState(false);
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [savingState, setSavingState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Commission form state
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [city, setCity] = useState('');
  const [selectedWeaverId, setSelectedWeaverId] = useState(weavers[0]?.weaverId || 'weaver-kpm-01');
  const [commissionNotes, setCommissionNotes] = useState('');
  const [commissionError, setCommissionError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const spec = calculateSpecSummary(config);
  const activeZari = ZARI_OPTIONS.find((z) => z.id === config.zariId) ?? ZARI_OPTIONS[0];

  const update = (patch: Partial<SareeConfig>) => {
    onChangeConfig({ ...config, ...patch });
    if (savingState === 'saved') setSavingState('idle');
  };

  const handleSaveDesign = async () => {
    setFeedback(null);
    if (!user) {
      setFeedback({
        kind: 'err',
        text: 'Please sign in first to save designs into your private Vault.',
      });
      return;
    }
    const cleanName = config.name.trim();
    if (cleanName.length < 2) {
      setFeedback({ kind: 'err', text: 'Give your design a name (at least 2 characters) before saving.' });
      return;
    }

    setSavingState('saving');
    const designId = makeSafeDocId('des');
    const path = `designs/${designId}`;
    try {
      await setDoc(doc(db, 'designs', designId), {
        designId,
        ownerId: user.uid,
        name: cleanName.slice(0, 100),
        fabricId: config.fabricId,
        warpHex: isValidHexColor(config.warpHex) ? config.warpHex : '#0D4A52',
        weftHex: isValidHexColor(config.weftHex) ? config.weftHex : '#14253D',
        borderHex: isValidHexColor(config.borderHex) ? config.borderHex : '#0B1B21',
        palluHex: isValidHexColor(config.palluHex) ? config.palluHex : '#092B31',
        zariId: config.zariId,
        borderStyle: config.borderStyle,
        borderWidth: config.borderWidth,
        motifId: config.motifId,
        motifDensity: config.motifDensity,
        palluStyle: config.palluStyle,
        kuchuStyle: config.kuchuStyle,
        blouseStyle: config.blouseStyle,
        drapeStyle: config.drapeStyle,
        estimatedPrice: spec.estimatedPrice,
        weavingDays: spec.weavingDays,
        weightGrams: spec.weightGrams,
        notes: config.notes.slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSavingState('saved');
      setFeedback({ kind: 'ok', text: `Saved "${cleanName}" to your Vault.` });
    } catch (err) {
      setSavingState('idle');
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handlePlaceCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommissionError(null);
    if (!user) {
      setCommissionError('Please sign in first to place a bespoke loom commission.');
      return;
    }

    const validationErr = validateCommissionInput({
      customerName,
      city,
      designName: config.name,
      weaverId: selectedWeaverId,
    });
    if (validationErr) {
      setCommissionError(validationErr);
      return;
    }

    const weaver = weavers.find((w) => w.weaverId === selectedWeaverId) ?? weavers[0];
    if (!weaver) {
      setCommissionError('No verified weaver is currently available.');
      return;
    }

    setIsSubmittingOrder(true);
    const orderId = makeSafeDocId('ord');
    const designId = makeSafeDocId('des');
    try {
      await setDoc(doc(db, 'designs', designId), {
        designId,
        ownerId: user.uid,
        name: config.name.trim().slice(0, 100),
        fabricId: config.fabricId,
        warpHex: config.warpHex,
        weftHex: config.weftHex,
        borderHex: config.borderHex,
        palluHex: config.palluHex,
        zariId: config.zariId,
        borderStyle: config.borderStyle,
        borderWidth: config.borderWidth,
        motifId: config.motifId,
        motifDensity: config.motifDensity,
        palluStyle: config.palluStyle,
        kuchuStyle: config.kuchuStyle,
        blouseStyle: config.blouseStyle,
        drapeStyle: config.drapeStyle,
        estimatedPrice: spec.estimatedPrice,
        weavingDays: spec.weavingDays,
        weightGrams: spec.weightGrams,
        notes: commissionNotes.slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'orders', orderId), {
        orderId,
        customerId: user.uid,
        weaverId: weaver.weaverId,
        weaverName: weaver.name.slice(0, 80),
        designId,
        designName: config.name.trim().slice(0, 100),
        fabricName: spec.fabricName.slice(0, 100),
        totalPrice: spec.estimatedPrice,
        weavingDays: spec.weavingDays,
        stage: 'confirmed',
        status: 'active',
        customerName: customerName.trim().slice(0, 80),
        city: city.trim().slice(0, 80),
        notes: commissionNotes.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setShowCommissionModal(false);
      setFeedback({
        kind: 'ok',
        text: `Commission placed with ${weaver.name}. Track progress in Vault or Connect.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-6 py-8">
      {/* Studio Action Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCE3E7]">
        <div className="flex-1 min-w-0">
          <label htmlFor="design-name-input" className="block text-xs text-[#6A7C85] mb-1">
            Bespoke Design Title · <span className="font-mono">{spec.skuCode}</span>
          </label>
          <input
            id="design-name-input"
            type="text"
            maxLength={100}
            value={config.name}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="Name your bespoke saree"
            className="w-full max-w-md bg-transparent font-display text-2xl md:text-3xl font-semibold text-[#0F1C22] border-b border-transparent hover:border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none py-0.5"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowSpecModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F1C22] bg-white border border-[#C2CCD2] hover:border-[#0D4A52] transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Spec Sheet
          </button>
          <button
            type="button"
            disabled={savingState === 'saving'}
            onClick={() => void handleSaveDesign()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F1C22] bg-white border border-[#C2CCD2] hover:border-[#0D4A52] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {savingState === 'saved' ? <Check className="w-3.5 h-3.5 text-[#0D4A52]" /> : <Bookmark className="w-3.5 h-3.5" />}
            {savingState === 'saving' ? 'Saving...' : savingState === 'saved' ? 'Saved' : 'Save to Vault'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomerName(user?.displayName || customerName);
              setShowCommissionModal(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-white bg-[#0D4A52] hover:bg-[#09373D] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Commission Loom
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`mt-4 px-4 py-3 text-xs flex items-center justify-between gap-4 border ${
            feedback.kind === 'ok'
              ? 'bg-[#EEF5F5] border-[#B6D1D4] text-[#0D4A52]'
              : 'bg-[#FBF2F2] border-[#E5C2C2] text-[#7B2626]'
          }`}
        >
          <span>{feedback.text}</span>
          <div className="flex items-center gap-3">
            {!user && feedback.kind === 'err' && (
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="underline font-medium cursor-pointer"
              >
                Sign In
              </button>
            )}
            {feedback.kind === 'ok' && (
              <button
                type="button"
                onClick={() => onNavigate('vault')}
                className="underline font-medium cursor-pointer"
              >
                Open Vault
              </button>
            )}
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Split Atelier */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Interactive Viewing Stage */}
        <div className="lg:col-span-6 lg:sticky lg:top-20">
          <div className="bg-[#0B1B21] weave-grid-dark border border-[#193540] flex flex-col">
            {/* Stage Controls Top Bar */}
            <div className="p-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('drape')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'drape' ? 'bg-white text-[#0B1B21]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Virtual Drape 2D
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('loom')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'loom' ? 'bg-white text-[#0B1B21]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Handloom Roll
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {(['daylight', 'gallery', 'evening'] as LightingMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLighting(mode)}
                    className={`px-2.5 py-1 text-[11px] capitalize border transition-colors cursor-pointer ${
                      lighting === mode
                        ? 'border-[#D4AB6A] text-[#D4AB6A]'
                        : 'border-white/15 text-white/60 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Drape Style & Utility Controls */}
            {viewMode === 'drape' && (
              <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5">
                  {([
                    { id: 'nivi', label: 'Nivi Drape' },
                    { id: 'seedha', label: 'Seedha Pallu' },
                    { id: 'royal', label: 'Royal Flare' },
                  ] as { id: DrapeStyle; label: string }[]).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => update({ drapeStyle: d.id })}
                      className={`px-2.5 py-1 transition-colors cursor-pointer ${
                        config.drapeStyle === d.id
                          ? 'bg-[#D4AB6A]/20 text-[#D4AB6A]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-white/70">
                  <button
                    type="button"
                    onClick={() => setZariSheen((v) => !v)}
                    className={`inline-flex items-center gap-1 cursor-pointer ${zariSheen ? 'text-[#D4AB6A]' : 'text-white/60'}`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Sheen
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlowMotion((v) => !v)}
                    className={`cursor-pointer ${flowMotion ? 'text-[#D4AB6A]' : 'text-white/60'}`}
                  >
                    Flow
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGuides((v) => !v)}
                    className={`cursor-pointer ${showGuides ? 'text-[#D4AB6A]' : 'text-white/60'}`}
                  >
                    Guides
                  </button>
                  <div className="flex items-center gap-1 border-l border-white/15 pl-2">
                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
                      className="p-0.5 hover:text-white cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                      className="p-0.5 hover:text-white cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive SVG Saree Canvas */}
            <div className="h-[390px] sm:h-[430px] flex items-center justify-center overflow-hidden">
              <div
                className="w-full h-full flex items-center justify-center transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              >
                <SareeVisual
                  config={config}
                  mode={viewMode}
                  lighting={lighting}
                  zariSheen={zariSheen}
                  flowMotion={flowMotion}
                  showGuides={showGuides}
                />
              </div>
            </div>

            {/* Live Specification Footer inside Stage */}
            <div className="p-4 border-t border-white/10 bg-[#081419] flex flex-wrap items-center justify-between gap-4 text-xs text-white/80">
              <div className="flex flex-wrap items-center gap-2">
                <span>{spec.fabricName.split(' ')[0]}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span>{activeZari.name}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span>{spec.motifName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 border border-white/30"
                  style={{ backgroundColor: config.warpHex }}
                  title={`Warp: ${config.warpHex}`}
                />
                <span
                  className="w-4 h-4 border border-white/30"
                  style={{ backgroundColor: config.weftHex }}
                  title={`Weft: ${config.weftHex}`}
                />
                <span
                  className="w-4 h-4 border border-white/30"
                  style={{ backgroundColor: config.borderHex }}
                  title={`Border: ${config.borderHex}`}
                />
              </div>
            </div>
          </div>

          {/* Numeric Estimate Bar below stage */}
          <div className="mt-4 bg-white border border-[#DCE3E7] p-4 grid grid-cols-3 gap-4">
            <div>
              <div className="text-[11px] text-[#6A7C85]">Estimated Price</div>
              <div className="font-mono text-base font-medium text-[#0F1C22] tabular-nums mt-0.5">
                {formatInr(spec.estimatedPrice)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6A7C85]">Weaving Time</div>
              <div className="font-mono text-base font-medium text-[#0F1C22] tabular-nums mt-0.5">
                {spec.weavingDays} days
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6A7C85]">Est. Weight</div>
              <div className="font-mono text-base font-medium text-[#0F1C22] tabular-nums mt-0.5">
                {spec.weightGrams} g
              </div>
            </div>
          </div>
        </div>

        {/* Right 6-Step Craft Configurator */}
        <div className="lg:col-span-6 bg-white border border-[#DCE3E7]">
          {/* Step Tabs */}
          <div
            className="flex overflow-x-auto border-b border-[#DCE3E7] bg-[#F5F7F8]"
            role="tablist"
            aria-label="Saree customization steps"
          >
            {STEP_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={step === t.id}
                onClick={() => setStep(t.id)}
                className={`px-4 py-3.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  step === t.id
                    ? 'bg-white text-[#0D4A52] border-[#B8863B]'
                    : 'text-[#4B5D66] border-transparent hover:text-[#0F1C22]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Step 1: Fabric Weave */}
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                  Select Pure Handloom Fabric
                </h2>
                <p className="text-xs text-[#4B5D66] mt-1 mb-5">
                  Foundation silk weave governs drape weight, sheen, and loom duration.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {FABRICS.map((fabric) => {
                    const selected = config.fabricId === fabric.id;
                    return (
                      <button
                        key={fabric.id}
                        type="button"
                        onClick={() => update({ fabricId: fabric.id })}
                        className={`text-left p-4 border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0D4A52] bg-[#F2F7F7]'
                            : 'border-[#DCE3E7] hover:border-[#9EB0B8] bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-sm font-semibold text-[#0F1C22]">{fabric.name}</div>
                            <div className="text-xs text-[#6A7C85] mt-0.5">{fabric.origin}</div>
                          </div>
                          <span className="font-mono text-xs font-medium text-[#0D4A52] tabular-nums shrink-0">
                            {formatInr(fabric.basePrice)}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5D66] mt-2 leading-relaxed">
                          {fabric.description}
                        </p>
                        <div className="mt-2.5 text-[11px] text-[#6A7C85]">
                          {fabric.sheen} · {fabric.weightLabel} · {fabric.baseGrams}g
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Dye & Colors */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                    Dye &amp; Dual-Tone Colors
                  </h2>
                  <p className="text-xs text-[#4B5D66] mt-1">
                    Pick a curated editorial palette or tune warp, weft, border, and pallu threads individually.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#0F1C22] mb-2.5">Curated Palettes</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          update({
                            warpHex: preset.warpHex,
                            weftHex: preset.weftHex,
                            borderHex: preset.borderHex,
                            palluHex: preset.palluHex,
                          })
                        }
                        className="text-left p-3 border border-[#DCE3E7] hover:border-[#0D4A52] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="w-6 h-4" style={{ backgroundColor: preset.warpHex }} />
                          <span className="w-6 h-4" style={{ backgroundColor: preset.weftHex }} />
                          <span className="w-6 h-4" style={{ backgroundColor: preset.borderHex }} />
                          <span className="w-6 h-4" style={{ backgroundColor: preset.palluHex }} />
                        </div>
                        <div className="text-xs font-semibold text-[#0F1C22]">{preset.name}</div>
                        <div className="text-[11px] text-[#6A7C85] mt-0.5 line-clamp-1">{preset.story}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {(
                  [
                    { key: 'warpHex', label: 'Warp Thread (Body Primary)' },
                    { key: 'weftHex', label: 'Weft Thread (Shot-Silk Sheen)' },
                    { key: 'borderHex', label: 'Korvai Border Color' },
                    { key: 'palluHex', label: 'Grand Pallu Ground' },
                  ] as { key: 'warpHex' | 'weftHex' | 'borderHex' | 'palluHex'; label: string }[]
                ).map(({ key, label }) => (
                  <div key={key} className="pt-4 border-t border-[#EDF1F3]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#0F1C22]">{label}</span>
                      <span className="font-mono text-xs text-[#4B5D66]">{config[key].toUpperCase()}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {COLOR_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => update({ [key]: swatch.hex })}
                          aria-label={`${label}: ${swatch.name}`}
                          title={swatch.name}
                          className={`w-7 h-7 border transition-transform cursor-pointer ${
                            config[key].toLowerCase() === swatch.hex.toLowerCase()
                              ? 'border-[#0F1C22] ring-2 ring-[#B8863B] scale-105'
                              : 'border-[#C2CCD2] hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label={`Custom ${label} color`}
                        value={config[key]}
                        onChange={(e) => update({ [key]: e.target.value })}
                        className="w-7 h-7 cursor-pointer border border-[#C2CCD2] bg-white p-0"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 3: Zari & Borders */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                    Zari Metal &amp; Border Architecture
                  </h2>
                  <p className="text-xs text-[#4B5D66] mt-1">
                    Select pure metallic zari thread, selvedge motif, and Korvai border proportion.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#0F1C22] mb-2.5">Zari Purity &amp; Tone</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ZARI_OPTIONS.map((z) => {
                      const active = config.zariId === z.id;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => update({ zariId: z.id })}
                          className={`text-left p-3.5 border transition-colors cursor-pointer ${
                            active ? 'border-[#0D4A52] bg-[#F2F7F7]' : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="w-8 h-3 border border-black/10"
                              style={{ background: `linear-gradient(90deg, ${z.hex}, ${z.highlightHex}, ${z.hex})` }}
                            />
                            <span className="font-mono text-[11px] text-[#0D4A52] tabular-nums">
                              +{formatInr(z.priceDelta)}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-[#0F1C22] mt-2">{z.name}</div>
                          <div className="text-[11px] text-[#6A7C85] mt-0.5">{z.purityNote}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EDF1F3]">
                  <div className="text-xs font-medium text-[#0F1C22] mb-2.5">Border Width Proportion</div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['narrow', 'classic', 'grand', 'bridal'] as BorderWidth[]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => update({ borderWidth: w })}
                        className={`py-2.5 text-xs font-medium capitalize border transition-colors cursor-pointer ${
                          config.borderWidth === w
                            ? 'bg-[#0D4A52] text-white border-[#0D4A52]'
                            : 'bg-white text-[#4B5D66] border-[#DCE3E7] hover:border-[#0D4A52]'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EDF1F3]">
                  <div className="text-xs font-medium text-[#0F1C22] mb-2.5">Selvedge Border Style</div>
                  <div className="space-y-2.5">
                    {BORDER_STYLES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => update({ borderStyle: b.id })}
                        className={`w-full text-left p-3.5 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          config.borderStyle === b.id
                            ? 'border-[#0D4A52] bg-[#F2F7F7]'
                            : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#0F1C22]">{b.name}</div>
                          <div className="text-[11px] text-[#6A7C85] mt-0.5">{b.detail}</div>
                        </div>
                        <span className="font-mono text-xs text-[#0D4A52] tabular-nums shrink-0">
                          +{formatInr(b.priceDelta)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Motifs / Buttis */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                    Hand-Woven Body Motifs
                  </h2>
                  <p className="text-xs text-[#4B5D66] mt-1">
                    Traditional South Indian zari buttis repeated across the 5.5-meter silk body.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MOTIF_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => update({ motifId: m.id })}
                      className={`text-left p-4 border transition-colors cursor-pointer ${
                        config.motifId === m.id
                          ? 'border-[#0D4A52] bg-[#F2F7F7]'
                          : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0F1C22]">{m.name}</span>
                        <span className="font-mono text-[11px] text-[#0D4A52] tabular-nums">
                          +{formatInr(m.priceDelta)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6A7C85] mt-1 leading-relaxed">{m.detail}</p>
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#EDF1F3]">
                  <div className="text-xs font-medium text-[#0F1C22] mb-2.5">Butti Spacing Density</div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['minimal', 'classic', 'rich', 'allover'] as MotifDensity[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => update({ motifDensity: d })}
                        className={`py-2.5 text-xs font-medium capitalize border transition-colors cursor-pointer ${
                          config.motifDensity === d
                            ? 'bg-[#0D4A52] text-white border-[#0D4A52]'
                            : 'bg-white text-[#4B5D66] border-[#DCE3E7] hover:border-[#0D4A52]'
                        }`}
                      >
                        {d === 'allover' ? 'All-Over' : d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Pallu & Kuchu */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                    Grand Pallu &amp; Kuchu Tassels
                  </h2>
                  <p className="text-xs text-[#4B5D66] mt-1">
                    Shape the statement shoulder fall and hand-finished tassel edge.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-[#0F1C22]">Pallu Weave Composition</div>
                  {PALLU_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => update({ palluStyle: p.id })}
                      className={`w-full text-left p-4 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        config.palluStyle === p.id
                          ? 'border-[#0D4A52] bg-[#F2F7F7]'
                          : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#0F1C22]">{p.name}</div>
                        <div className="text-[11px] text-[#6A7C85] mt-0.5">{p.detail}</div>
                      </div>
                      <span className="font-mono text-xs text-[#0D4A52] tabular-nums shrink-0">
                        +{formatInr(p.priceDelta)}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#EDF1F3] space-y-2.5">
                  <div className="text-xs font-medium text-[#0F1C22]">Kuchu Edge Finish</div>
                  {KUCHU_OPTIONS.map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => update({ kuchuStyle: k.id })}
                      className={`w-full text-left p-4 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        config.kuchuStyle === k.id
                          ? 'border-[#0D4A52] bg-[#F2F7F7]'
                          : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#0F1C22]">{k.name}</div>
                        <div className="text-[11px] text-[#6A7C85] mt-0.5">{k.detail}</div>
                      </div>
                      <span className="font-mono text-xs text-[#0D4A52] tabular-nums shrink-0">
                        {k.priceDelta === 0 ? 'Included' : `+${formatInr(k.priceDelta)}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Blouse Studio */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1C22]">
                    Running Blouse Studio
                  </h2>
                  <p className="text-xs text-[#4B5D66] mt-1">
                    Every bespoke commission includes an unstitched 0.9m loom-matched silk blouse piece.
                  </p>
                </div>

                <div className="space-y-3">
                  {BLOUSE_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => update({ blouseStyle: b.id })}
                      className={`w-full text-left p-4 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        config.blouseStyle === b.id
                          ? 'border-[#0D4A52] bg-[#F2F7F7]'
                          : 'border-[#DCE3E7] hover:border-[#9EB0B8]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#0F1C22]">{b.name}</div>
                        <div className="text-[11px] text-[#6A7C85] mt-0.5">{b.detail}</div>
                      </div>
                      <span className="font-mono text-xs text-[#0D4A52] tabular-nums shrink-0">
                        {b.priceDelta === 0 ? 'Included' : `+${formatInr(b.priceDelta)}`}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#EDF1F3]">
                  <label htmlFor="weaver-notes" className="block text-xs font-medium text-[#0F1C22] mb-2">
                    Notes for Master Weaver
                  </label>
                  <textarea
                    id="weaver-notes"
                    rows={3}
                    maxLength={400}
                    value={config.notes}
                    onChange={(e) => update({ notes: e.target.value })}
                    placeholder="Optional notes about exact occasion date, blouse sleeve length, or border preference..."
                    className="w-full p-3 text-xs border border-[#C2CCD2] bg-white focus:border-[#0D4A52] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Step Footer Navigation */}
            <div className="mt-8 pt-5 border-t border-[#DCE3E7] flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1) as StudioStep)}
                className="px-4 py-2 text-xs font-medium border border-[#C2CCD2] text-[#0F1C22] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs text-[#6A7C85] font-mono">Step {step} / 6</span>
              {step < 6 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(6, s + 1) as StudioStep)}
                  className="px-5 py-2 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] cursor-pointer"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCommissionModal(true)}
                  className="px-5 py-2 text-xs font-medium bg-[#B8863B] text-white hover:bg-[#9C6F2E] cursor-pointer"
                >
                  Commission Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Craft Spec Sheet Modal (Print-Ready) */}
      {showSpecModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="spec-sheet-title"
        >
          <div
            id="spec-sheet-printable"
            className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#DCE3E7] p-8"
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#DCE3E7]">
              <div>
                <p className="text-xs font-mono text-[#0D4A52]">
                  Sree Pavithra Silks · Craft Specification Sheet
                </p>
                <h2 id="spec-sheet-title" className="font-display text-3xl font-semibold text-[#0F1C22] mt-1">
                  {config.name}
                </h2>
                <p className="text-xs text-[#6A7C85] mt-1 font-mono">
                  {spec.skuCode} · {spec.silkMarkGrade}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close spec sheet"
                onClick={() => setShowSpecModal(false)}
                className="p-1.5 text-[#4B5D66] hover:text-[#0F1C22] no-print cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-6 aspect-[16/9] bg-[#0B1B21]">
              <SareeVisual config={config} mode="swatch" zariSheen={false} className="w-full h-full" />
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-xs border-b border-[#DCE3E7] pb-6">
              <div>
                <dt className="text-[#6A7C85]">Foundation Fabric</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5">{spec.fabricName}</dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Handloom Cluster</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5">{spec.origin}</dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Zari Thread</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5">{spec.zariName}</dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Border Architecture</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5 capitalize">
                  {spec.borderStyleName} · {config.borderWidth}
                </dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Motif &amp; Density</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5 capitalize">
                  {spec.motifName} · {config.motifDensity}
                </dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Pallu &amp; Kuchu</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5">
                  {spec.palluStyleName} · {spec.kuchuStyleName}
                </dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Warp / Weft / Border Hex</dt>
                <dd className="text-[#0F1C22] font-mono mt-0.5">
                  {config.warpHex.toUpperCase()} / {config.weftHex.toUpperCase()} / {config.borderHex.toUpperCase()}
                </dd>
              </div>
              <div>
                <dt className="text-[#6A7C85]">Running Blouse</dt>
                <dd className="text-[#0F1C22] font-medium mt-0.5">{spec.blouseStyleName}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#6A7C85]">Direct Loom Estimate</div>
                <div className="font-mono text-2xl font-medium text-[#0F1C22] tabular-nums">
                  {formatInr(spec.estimatedPrice)}
                </div>
                <div className="text-[11px] text-[#6A7C85]">
                  Est. {spec.weavingDays} days · {spec.weightGrams}g Silk Mark Certified
                </div>
              </div>
              <div className="flex items-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Commission Order Modal */}
      {showCommissionModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="commission-modal-title"
        >
          <form
            onSubmit={(e) => void handlePlaceCommission(e)}
            className="bg-white max-w-lg w-full border border-[#DCE3E7] p-7 space-y-4"
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#DCE3E7]">
              <div>
                <h2 id="commission-modal-title" className="font-display text-2xl font-semibold text-[#0F1C22]">
                  Confirm Loom Commission
                </h2>
                <p className="text-xs text-[#4B5D66] mt-0.5">
                  {config.name} · <span className="font-mono">{formatInr(spec.estimatedPrice)}</span> ({spec.weavingDays} days)
                </p>
              </div>
              <button
                type="button"
                aria-label="Close commission dialog"
                onClick={() => setShowCommissionModal(false)}
                className="p-1 text-[#4B5D66] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!user && (
              <div className="p-3.5 bg-[#F4EFE6] border border-[#DFCFAE] text-xs text-[#5C441E]">
                Sign in with Google to bind this bespoke order securely to your account.
                <button
                  type="button"
                  onClick={() => {
                    setShowCommissionModal(false);
                    onNavigate('login');
                  }}
                  className="ml-2 underline font-semibold cursor-pointer"
                >
                  Go to Sign In
                </button>
              </div>
            )}

            {commissionError && (
              <div role="alert" className="p-3 bg-[#FBF2F2] border border-[#E5C2C2] text-xs text-[#7B2626]">
                {commissionError}
              </div>
            )}

            <div>
              <label htmlFor="comm-name" className="block text-xs font-medium text-[#0F1C22] mb-1">
                Full Name
              </label>
              <input
                id="comm-name"
                type="text"
                required
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="comm-city" className="block text-xs font-medium text-[#0F1C22] mb-1">
                Delivery City
              </label>
              <input
                id="comm-city"
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Chennai, Bengaluru, Coimbatore"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="comm-weaver" className="block text-xs font-medium text-[#0F1C22] mb-1">
                Assign Verified Master Weaver
              </label>
              <select
                id="comm-weaver"
                value={selectedWeaverId}
                onChange={(e) => setSelectedWeaverId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C2CCD2] bg-white focus:border-[#0D4A52] focus:outline-none"
              >
                {weavers.map((w) => (
                  <option key={w.weaverId} value={w.weaverId}>
                    {w.name} — {w.cluster}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="comm-notes" className="block text-xs font-medium text-[#0F1C22] mb-1">
                Special Weaving Notes (Optional)
              </label>
              <textarea
                id="comm-notes"
                rows={2}
                maxLength={400}
                value={commissionNotes}
                onChange={(e) => setCommissionNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C2CCD2] focus:border-[#0D4A52] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCommissionModal(false)}
                className="px-4 py-2 text-xs font-medium border border-[#C2CCD2] text-[#0F1C22] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingOrder || !user}
                className="px-5 py-2 text-xs font-medium bg-[#0D4A52] text-white hover:bg-[#09373D] disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingOrder ? 'Confirming...' : 'Confirm Commission'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
