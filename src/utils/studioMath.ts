import {
  BLOUSE_OPTIONS,
  BORDER_STYLES,
  BorderWidth,
  FABRICS,
  KUCHU_OPTIONS,
  MOTIF_OPTIONS,
  MotifDensity,
  OrderStage,
  ORDER_STAGES,
  PALLU_OPTIONS,
  SareeConfig,
  ZARI_OPTIONS,
} from '../data/catalog';

export interface StudioSpecSummary {
  fabricName: string;
  origin: string;
  zariName: string;
  borderStyleName: string;
  motifName: string;
  palluStyleName: string;
  kuchuStyleName: string;
  blouseStyleName: string;
  estimatedPrice: number;
  weavingDays: number;
  weightGrams: number;
  skuCode: string;
  silkMarkGrade: string;
}

const BORDER_WIDTH_MULTIPLIERS: Record<BorderWidth, { price: number; grams: number; days: number }> = {
  narrow: { price: 0, grams: 0, days: 0 },
  classic: { price: 1400, grams: 35, days: 1 },
  grand: { price: 3100, grams: 75, days: 3 },
  bridal: { price: 5400, grams: 120, days: 5 },
};

const DENSITY_MULTIPLIERS: Record<MotifDensity, { price: number; grams: number; days: number }> = {
  minimal: { price: 0, grams: 0, days: 0 },
  classic: { price: 1800, grams: 25, days: 2 },
  rich: { price: 4200, grams: 55, days: 4 },
  allover: { price: 7800, grams: 95, days: 7 },
};

export function calculateSpecSummary(config: SareeConfig): StudioSpecSummary {
  const fabric = FABRICS.find((f) => f.id === config.fabricId) ?? FABRICS[0];
  const zari = ZARI_OPTIONS.find((z) => z.id === config.zariId) ?? ZARI_OPTIONS[0];
  const border = BORDER_STYLES.find((b) => b.id === config.borderStyle) ?? BORDER_STYLES[0];
  const motif = MOTIF_OPTIONS.find((m) => m.id === config.motifId) ?? MOTIF_OPTIONS[0];
  const pallu = PALLU_OPTIONS.find((p) => p.id === config.palluStyle) ?? PALLU_OPTIONS[0];
  const kuchu = KUCHU_OPTIONS.find((k) => k.id === config.kuchuStyle) ?? KUCHU_OPTIONS[0];
  const blouse = BLOUSE_OPTIONS.find((b) => b.id === config.blouseStyle) ?? BLOUSE_OPTIONS[0];

  const widthAdj = BORDER_WIDTH_MULTIPLIERS[config.borderWidth] ?? BORDER_WIDTH_MULTIPLIERS.classic;
  const densityAdj = DENSITY_MULTIPLIERS[config.motifDensity] ?? DENSITY_MULTIPLIERS.classic;

  const estimatedPrice =
    fabric.basePrice +
    zari.priceDelta +
    border.priceDelta +
    motif.priceDelta +
    pallu.priceDelta +
    kuchu.priceDelta +
    blouse.priceDelta +
    widthAdj.price +
    densityAdj.price;

  const weavingDays =
    fabric.baseDays +
    border.daysDelta +
    motif.daysDelta +
    pallu.daysDelta +
    kuchu.daysDelta +
    blouse.daysDelta +
    widthAdj.days +
    densityAdj.days;

  const weightGrams = fabric.baseGrams + zari.gramsDelta + widthAdj.grams + densityAdj.grams;

  const fabricCode = fabric.id.slice(0, 3).toUpperCase();
  const zariCode = zari.id.slice(0, 2).toUpperCase();
  const motifCode = motif.id.slice(0, 2).toUpperCase();
  const colorCode = config.warpHex.replace('#', '').slice(0, 3).toUpperCase();
  const skuCode = `SPS-${fabricCode}-${zariCode}${motifCode}-${colorCode}`;

  const silkMarkGrade =
    weightGrams >= 750
      ? 'Pure Silk · Bridal Heirloom'
      : weightGrams >= 520
        ? 'Pure Silk · Classic Handloom'
        : 'Pure Silk · Fine Lightweight';

  return {
    fabricName: fabric.name,
    origin: fabric.origin,
    zariName: zari.name,
    borderStyleName: border.name,
    motifName: motif.name,
    palluStyleName: pallu.name,
    kuchuStyleName: kuchu.name,
    blouseStyleName: blouse.name,
    estimatedPrice,
    weavingDays,
    weightGrams,
    skuCode,
    silkMarkGrade,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

export function getNextOrderStage(current: OrderStage): OrderStage | null {
  const index = ORDER_STAGES.findIndex((s) => s.id === current);
  if (index === -1 || index >= ORDER_STAGES.length - 1) return null;
  return ORDER_STAGES[index + 1].id;
}

export function getStageIndex(stage: OrderStage): number {
  const idx = ORDER_STAGES.findIndex((s) => s.id === stage);
  return idx === -1 ? 0 : idx;
}

export function makeSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'doc';
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${cleanPrefix}-${ts}-${rand}`;
}
