export type ViewRoute = 'home' | 'studio' | 'archives' | 'connect' | 'vault' | 'founder' | 'login';

export type BorderWidth = 'narrow' | 'classic' | 'grand' | 'bridal';
export type MotifDensity = 'minimal' | 'classic' | 'rich' | 'allover';
export type DrapeStyle = 'nivi' | 'seedha' | 'royal';
export type LightingMode = 'daylight' | 'gallery' | 'evening';
export type OrderStage = 'confirmed' | 'yarn_dyed' | 'on_loom' | 'quality_check' | 'delivered';

export interface SareeConfig {
  name: string;
  fabricId: string;
  warpHex: string;
  weftHex: string;
  borderHex: string;
  palluHex: string;
  zariId: string;
  borderStyle: string;
  borderWidth: BorderWidth;
  motifId: string;
  motifDensity: MotifDensity;
  palluStyle: string;
  kuchuStyle: string;
  blouseStyle: string;
  drapeStyle: DrapeStyle;
  notes: string;
}

export interface FabricOption {
  id: string;
  name: string;
  origin: string;
  description: string;
  sheen: string;
  weightLabel: string;
  basePrice: number;
  baseGrams: number;
  baseDays: number;
}

export interface ZariOption {
  id: string;
  name: string;
  purityNote: string;
  hex: string;
  highlightHex: string;
  priceDelta: number;
  gramsDelta: number;
}

export interface StyleOption {
  id: string;
  name: string;
  detail: string;
  priceDelta: number;
  daysDelta: number;
}

export interface ColorPalettePreset {
  id: string;
  name: string;
  story: string;
  warpHex: string;
  weftHex: string;
  borderHex: string;
  palluHex: string;
}

export interface ArchiveItem {
  id: string;
  sku: string;
  title: string;
  collection: 'Bridal' | 'Temple' | 'Contemporary' | 'Tissue';
  cluster: string;
  subtitle: string;
  config: SareeConfig;
}

export interface WeaverProfile {
  weaverId: string;
  name: string;
  cluster: string;
  specialty: string;
  yearsExperience: number;
  loomCount: number;
  completedSarees: number;
  verified: boolean;
  bio: string;
  ownerUid?: string;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  targetRoute: ViewRoute;
}

export const PRIMARY_FOUNDER_EMAIL = 'logu3912@gmail.com';
export const FOUNDER_NAME = 'Logu R, B.Tech';

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  { number: '1', title: 'Login', description: 'Customer or weaver account', targetRoute: 'login' },
  { number: '2', title: 'Design', description: 'Pick colors, borders, motifs', targetRoute: 'studio' },
  { number: '3', title: 'Connect', description: 'Chat with a verified weaver', targetRoute: 'connect' },
  { number: '4', title: 'Order', description: 'Confirm design and price', targetRoute: 'studio' },
  { number: '5', title: 'Deliver', description: 'Track weaving to doorstep', targetRoute: 'connect' },
];

export const FABRICS: FabricOption[] = [
  {
    id: 'kanchipuram',
    name: 'Kanchipuram Mulberry Pure Silk',
    origin: 'Kanchipuram, Tamil Nadu',
    description: 'Three-ply twisted mulberry silk joined with interlocking Korvai handloom border seams.',
    sheen: 'Rich Subtle Glow',
    weightLabel: 'Heavy (Wedding)',
    basePrice: 28500,
    baseGrams: 720,
    baseDays: 24,
  },
  {
    id: 'banarasi',
    name: 'Banarasi Kadwa Brocade',
    origin: 'Varanasi, Uttar Pradesh',
    description: 'Heirloom silk brocade with fine hand-interlocked kadwa jaal and crisp architectural drape.',
    sheen: 'High Metallic Shimmer',
    weightLabel: 'Heavy (Wedding)',
    basePrice: 32000,
    baseGrams: 680,
    baseDays: 28,
  },
  {
    id: 'paithani',
    name: 'Maharani Paithani Handloom',
    origin: 'Paithan, Maharashtra',
    description: 'Oblique square tapestry pallu woven with peacock and floral narrative zari threads.',
    sheen: 'High Metallic Shimmer',
    weightLabel: 'Heavy (Wedding)',
    basePrice: 36500,
    baseGrams: 700,
    baseDays: 35,
  },
  {
    id: 'chanderi',
    name: 'Chanderi Silk Tissue',
    origin: 'Chanderi, Madhya Pradesh',
    description: 'Featherweight gossamer silk interwoven with liquid metallic weft for airy luminosity.',
    sheen: 'Luminous Tissue',
    weightLabel: 'Ultra-Light',
    basePrice: 18500,
    baseGrams: 380,
    baseDays: 14,
  },
  {
    id: 'raw_silk',
    name: 'Heritage Textured Raw Silk',
    origin: 'Salem & South India',
    description: 'Organic slub texture with sculptural crispness ideal for geometric contemporary drapes.',
    sheen: 'Rich Subtle Glow',
    weightLabel: 'Medium (Festive)',
    basePrice: 16200,
    baseGrams: 540,
    baseDays: 12,
  },
  {
    id: 'organza',
    name: 'Glass Organza Silk',
    origin: 'Varanasi & Bengaluru',
    description: 'Crisp, translucent sheer silk holding sculpted pleats with understated zari borders.',
    sheen: 'Sheer Lustre',
    weightLabel: 'Lightweight',
    basePrice: 15800,
    baseGrams: 310,
    baseDays: 11,
  },
  {
    id: 'kasavu',
    name: 'Kerala Heritage Kasavu',
    origin: 'Balaramapuram, Kerala',
    description: 'Unbleached ivory silk-cotton ground bordered with broad mirror-clean gold kasavu bands.',
    sheen: 'Rich Subtle Glow',
    weightLabel: 'Lightweight',
    basePrice: 12900,
    baseGrams: 460,
    baseDays: 10,
  },
  {
    id: 'tussar',
    name: 'Wild Tussar / Kosa Silk',
    origin: 'Bhagalpur & Chhattisgarh',
    description: 'Honeyed wild silk with breathable natural grain and matte architectural elegance.',
    sheen: 'Organic Warm Glow',
    weightLabel: 'Medium (Festive)',
    basePrice: 14500,
    baseGrams: 490,
    baseDays: 13,
  },
];

export const ZARI_OPTIONS: ZariOption[] = [
  {
    id: 'pure_gold',
    name: 'Pure Gold Zari',
    purityNote: 'Silver core dipped in 24K gold bath',
    hex: '#C59B3A',
    highlightHex: '#EBD38A',
    priceDelta: 9500,
    gramsDelta: 110,
  },
  {
    id: 'antique_brass',
    name: 'Antique Burnished Brass',
    purityNote: 'Oxidized heritage matte gold tone',
    hex: '#9E7334',
    highlightHex: '#C9A464',
    priceDelta: 6800,
    gramsDelta: 95,
  },
  {
    id: 'sterling_silver',
    name: 'Sterling Silver Zari',
    purityNote: 'Cool platinum-sheen silver thread',
    hex: '#A7B1B7',
    highlightHex: '#DDE4E8',
    priceDelta: 8200,
    gramsDelta: 105,
  },
  {
    id: 'rose_copper',
    name: 'Rose Copper Zari',
    purityNote: 'Contemporary warm copper weft',
    hex: '#B36F52',
    highlightHex: '#E0AE97',
    priceDelta: 6200,
    gramsDelta: 90,
  },
];

export const BORDER_STYLES: StyleOption[] = [
  { id: 'korvai_temple', name: 'Korvai Temple Spire', detail: 'Classic interlocking sawtooth gopuram edge', priceDelta: 3800, daysDelta: 4 },
  { id: 'rekku_plain', name: 'Architectural Satin Band', detail: 'Minimal wide metallic border with crisp pinstripes', priceDelta: 2100, daysDelta: 2 },
  { id: 'peacock_panel', name: 'Mayil Peacock Panel', detail: 'Repeated symmetrical peacock medallions along selvedge', priceDelta: 4600, daysDelta: 6 },
  { id: 'rudraksha_wave', name: 'Rudraksha Bead Line', detail: 'Fine raised bead geometry framing a contrast border', priceDelta: 2900, daysDelta: 3 },
];

export const MOTIF_OPTIONS: StyleOption[] = [
  { id: 'mayil', name: 'Mayil (Peacock)', detail: 'Kanchipuram signature royal bird motif', priceDelta: 2600, daysDelta: 3 },
  { id: 'annapakshi', name: 'Annapakshi (Swan)', detail: 'Mythical temple swan woven in twin pairs', priceDelta: 3200, daysDelta: 4 },
  { id: 'lotus', name: 'Thamarai (Lotus)', detail: 'Architectural geometric lotus blossom', priceDelta: 2200, daysDelta: 2 },
  { id: 'mango', name: 'Manga (Paisley)', detail: 'Curved heritage mango butti with zari tip', priceDelta: 2400, daysDelta: 3 },
  { id: 'diamond', name: 'Vairam (Diamond)', detail: 'Minimalist modern geometric diamond grid', priceDelta: 1800, daysDelta: 2 },
  { id: 'coin', name: 'Kasu (Coin Dot)', detail: 'Uniform fine circular zari coin buttis', priceDelta: 1500, daysDelta: 1 },
];

export const PALLU_OPTIONS: StyleOption[] = [
  { id: 'grand_brocade', name: 'Grand Zari Brocade', detail: 'Dense full-width woven metallic pallu panel', priceDelta: 4800, daysDelta: 5 },
  { id: 'striped_modern', name: 'Linear Zari Stripes', detail: 'Clean graduated horizontal bands in contemporary rhythm', priceDelta: 2200, daysDelta: 2 },
  { id: 'temple_framed', name: 'Temple Framed Jaal', detail: 'Geometric lattice enclosed by twin spire borders', priceDelta: 3900, daysDelta: 4 },
];

export const KUCHU_OPTIONS: StyleOption[] = [
  { id: 'hand_knotted', name: 'Hand-Knotted Silk Tassels', detail: 'Classic twisted silk ends finished in pairs', priceDelta: 900, daysDelta: 1 },
  { id: 'zari_bead', name: 'Zari Bead Kuchu', detail: 'Weighted antique metal beads with silk tassel drops', priceDelta: 1800, daysDelta: 2 },
  { id: 'raw_minimal', name: 'Clean Loom Hem', detail: 'Unadorned pressed handloom edge for modern styling', priceDelta: 0, daysDelta: 0 },
];

export const BLOUSE_OPTIONS: StyleOption[] = [
  { id: 'contrast_border', name: 'Contrast Border Blouse', detail: 'Matched to border dye with sleeve zari band (0.9m)', priceDelta: 0, daysDelta: 0 },
  { id: 'matching_butti', name: 'Self-Weave Butti Blouse', detail: 'Continuity warp tone with scattered micro buttis', priceDelta: 1600, daysDelta: 2 },
  { id: 'brocade_statement', name: 'Full Brocade Blouse', detail: 'All-over zari jacquard weave for ceremonial wear', priceDelta: 3900, daysDelta: 3 },
];

export const COLOR_SWATCHES = [
  { name: 'Peacock Slate', hex: '#0D4A52' },
  { name: 'Midnight Indigo', hex: '#14253D' },
  { name: 'Forest Pine', hex: '#183C31' },
  { name: 'Burgundy Silk', hex: '#631D30' },
  { name: 'Aubergine Plum', hex: '#432040' },
  { name: 'Cobalt Sapphire', hex: '#193C6E' },
  { name: 'Terracotta Rust', hex: '#8A3E2A' },
  { name: 'Ochre Bronze', hex: '#9A6C2E' },
  { name: 'Porcelain Ivory', hex: '#EAE7DF' },
  { name: 'Slate Graphite', hex: '#344047' },
  { name: 'Sage Mist', hex: '#6C847E' },
  { name: 'Rosewood', hex: '#7A3E48' },
];

export const COLOR_PRESETS: ColorPalettePreset[] = [
  {
    id: 'obsidian_peacock',
    name: 'Nocturne Peacock',
    story: 'Deep slate-teal warp layered over midnight indigo with antique bronze border.',
    warpHex: '#0D4A52',
    weftHex: '#14253D',
    borderHex: '#0B1B21',
    palluHex: '#092B31',
  },
  {
    id: 'ivory_emerald',
    name: 'Gallery Ivory & Pine',
    story: 'Architectural porcelain silk ground anchored by deep forest pine borders.',
    warpHex: '#EAE7DF',
    weftHex: '#DFDBD0',
    borderHex: '#183C31',
    palluHex: '#122E25',
  },
  {
    id: 'sapphire_plum',
    name: 'Deccan Twilight',
    story: 'Royal sapphire shot silk shifting softly into deep plum on the pallu.',
    warpHex: '#193C6E',
    weftHex: '#253363',
    borderHex: '#432040',
    palluHex: '#331630',
  },
  {
    id: 'wine_sage',
    name: 'Modern Madurai',
    story: 'Heritage burgundy body balanced with muted slate-sage contemporary contrast.',
    warpHex: '#631D30',
    weftHex: '#75253A',
    borderHex: '#0D4A52',
    palluHex: '#0A353B',
  },
  {
    id: 'slate_rose',
    name: 'Graphite & Rosewood',
    story: 'Cool charcoal weft elevated by subtle rosewood border geometry.',
    warpHex: '#344047',
    weftHex: '#283238',
    borderHex: '#7A3E48',
    palluHex: '#5E2D36',
  },
  {
    id: 'terracotta_obsidian',
    name: 'Salem Earth',
    story: 'Kiln terracotta silk framed against deep obsidian ink selvedge.',
    warpHex: '#8A3E2A',
    weftHex: '#9E4B33',
    borderHex: '#0F1C22',
    palluHex: '#1A2B33',
  },
];

export const DEFAULT_CONFIG: SareeConfig = {
  name: 'Nocturne Peacock Kanchipuram',
  fabricId: 'kanchipuram',
  warpHex: '#0D4A52',
  weftHex: '#14253D',
  borderHex: '#0B1B21',
  palluHex: '#092B31',
  zariId: 'pure_gold',
  borderStyle: 'korvai_temple',
  borderWidth: 'grand',
  motifId: 'mayil',
  motifDensity: 'classic',
  palluStyle: 'grand_brocade',
  kuchuStyle: 'zari_bead',
  blouseStyle: 'contrast_border',
  drapeStyle: 'nivi',
  notes: '',
};

export const ARCHIVE_COLLECTION: ArchiveItem[] = [
  {
    id: 'arch-01',
    sku: 'SPS-K26-01',
    title: 'Nocturne Peacock Kanchipuram',
    collection: 'Bridal',
    cluster: 'Kanchipuram',
    subtitle: 'Three-ply mulberry Korvai silk in slate teal with pure gold Mayil buttis.',
    config: DEFAULT_CONFIG,
  },
  {
    id: 'arch-02',
    sku: 'SPS-K26-02',
    title: 'Gallery Ivory & Pine Kasavu',
    collection: 'Contemporary',
    cluster: 'Balaramapuram',
    subtitle: 'Unbleached ivory silk grounded by crisp forest pine architectural borders.',
    config: {
      name: 'Gallery Ivory & Pine Kasavu',
      fabricId: 'kasavu',
      warpHex: '#EAE7DF',
      weftHex: '#DFDBD0',
      borderHex: '#183C31',
      palluHex: '#122E25',
      zariId: 'antique_brass',
      borderStyle: 'rekku_plain',
      borderWidth: 'grand',
      motifId: 'diamond',
      motifDensity: 'minimal',
      palluStyle: 'striped_modern',
      kuchuStyle: 'hand_knotted',
      blouseStyle: 'contrast_border',
      drapeStyle: 'nivi',
      notes: 'Clean architectural drape for daytime ceremonies.',
    },
  },
  {
    id: 'arch-03',
    sku: 'SPS-B26-03',
    title: 'Deccan Twilight Banarasi',
    collection: 'Bridal',
    cluster: 'Varanasi',
    subtitle: 'Kadwa silk brocade weaving cobalt sapphire into deep aubergine plum.',
    config: {
      name: 'Deccan Twilight Banarasi',
      fabricId: 'banarasi',
      warpHex: '#193C6E',
      weftHex: '#253363',
      borderHex: '#432040',
      palluHex: '#331630',
      zariId: 'sterling_silver',
      borderStyle: 'peacock_panel',
      borderWidth: 'bridal',
      motifId: 'lotus',
      motifDensity: 'rich',
      palluStyle: 'temple_framed',
      kuchuStyle: 'zari_bead',
      blouseStyle: 'brocade_statement',
      drapeStyle: 'royal',
      notes: 'Evening reception edition in cool silver zari.',
    },
  },
  {
    id: 'arch-04',
    sku: 'SPS-C26-04',
    title: 'Graphite Rose Chanderi Tissue',
    collection: 'Tissue',
    cluster: 'Chanderi',
    subtitle: 'Ultra-light liquid metallic silk with warm rose copper linear weave.',
    config: {
      name: 'Graphite Rose Chanderi Tissue',
      fabricId: 'chanderi',
      warpHex: '#344047',
      weftHex: '#283238',
      borderHex: '#7A3E48',
      palluHex: '#5E2D36',
      zariId: 'rose_copper',
      borderStyle: 'rekku_plain',
      borderWidth: 'classic',
      motifId: 'coin',
      motifDensity: 'classic',
      palluStyle: 'striped_modern',
      kuchuStyle: 'raw_minimal',
      blouseStyle: 'matching_butti',
      drapeStyle: 'seedha',
      notes: 'Featherweight modern cocktail weave.',
    },
  },
  {
    id: 'arch-05',
    sku: 'SPS-S26-05',
    title: 'Modern Madurai Raw Silk',
    collection: 'Temple',
    cluster: 'Salem',
    subtitle: 'Structured mulberry raw silk balancing deep burgundy against teal Korvai.',
    config: {
      name: 'Modern Madurai Raw Silk',
      fabricId: 'raw_silk',
      warpHex: '#631D30',
      weftHex: '#75253A',
      borderHex: '#0D4A52',
      palluHex: '#0A353B',
      zariId: 'antique_brass',
      borderStyle: 'rudraksha_wave',
      borderWidth: 'classic',
      motifId: 'annapakshi',
      motifDensity: 'classic',
      palluStyle: 'temple_framed',
      kuchuStyle: 'hand_knotted',
      blouseStyle: 'contrast_border',
      drapeStyle: 'nivi',
      notes: 'Architectural crisp pleats suited for gallery weddings.',
    },
  },
  {
    id: 'arch-06',
    sku: 'SPS-T26-06',
    title: 'Salem Earth Wild Tussar',
    collection: 'Contemporary',
    cluster: 'Bhagalpur',
    subtitle: 'Organic honey-terracotta wild silk anchored by deep obsidian borders.',
    config: {
      name: 'Salem Earth Wild Tussar',
      fabricId: 'tussar',
      warpHex: '#8A3E2A',
      weftHex: '#9E4B33',
      borderHex: '#0F1C22',
      palluHex: '#1A2B33',
      zariId: 'rose_copper',
      borderStyle: 'korvai_temple',
      borderWidth: 'narrow',
      motifId: 'mango',
      motifDensity: 'minimal',
      palluStyle: 'striped_modern',
      kuchuStyle: 'hand_knotted',
      blouseStyle: 'matching_butti',
      drapeStyle: 'seedha',
      notes: 'Breathable handloom craft for warm outdoor gatherings.',
    },
  },
];

export const DEFAULT_WEAVERS: WeaverProfile[] = [
  {
    weaverId: 'weaver-kpm-01',
    name: 'M. Sundaramurthy',
    cluster: 'Kanchipuram, Tamil Nadu',
    specialty: 'Three-ply Korvai Temple Borders',
    yearsExperience: 34,
    loomCount: 6,
    completedSarees: 482,
    verified: true,
    bio: 'Fourth-generation master weaver specializing in interlocking pure mulberry silk Korvai seams and heavy bridal Mayil pallus.',
  },
  {
    weaverId: 'weaver-slm-02',
    name: 'K. Kavitha Devi',
    cluster: 'Salem, Tamil Nadu',
    specialty: 'Contemporary Slate & Contrast Silk',
    yearsExperience: 19,
    loomCount: 4,
    completedSarees: 318,
    verified: true,
    bio: 'Leads an all-women loom collective crafting architectural dual-tone raw silk and lightweight festive drapes.',
  },
  {
    weaverId: 'weaver-vns-03',
    name: 'H. Tariq Ansari',
    cluster: 'Varanasi, Uttar Pradesh',
    specialty: 'Kadwa Brocade & Silver Zari',
    yearsExperience: 27,
    loomCount: 8,
    completedSarees: 612,
    verified: true,
    bio: 'Known for zero-float hand-interlocked Kadwa floral jaal and cool sterling silver zari tissue sarees.',
  },
  {
    weaverId: 'weaver-chn-04',
    name: 'P. Maheshwari',
    cluster: 'Chanderi, Madhya Pradesh',
    specialty: 'Silk Tissue & Glass Organza',
    yearsExperience: 16,
    loomCount: 5,
    completedSarees: 274,
    verified: true,
    bio: 'Balances fine silk warp with liquid copper and antique brass weft for modern featherweight heirlooms.',
  },
];

export const ORDER_STAGES: { id: OrderStage; label: string; detail: string }[] = [
  { id: 'confirmed', label: 'Confirmed', detail: 'Design locked & loom slot reserved' },
  { id: 'yarn_dyed', label: 'Yarn Dyed', detail: 'Mulberry silk skeins vat-dyed to spec' },
  { id: 'on_loom', label: 'On Loom', detail: 'Active handloom weaving & zari work' },
  { id: 'quality_check', label: 'Silk Mark QC', detail: 'Purity audit & kuchu tassel finish' },
  { id: 'delivered', label: 'Delivered', detail: 'Insured archival box shipped to doorstep' },
];
