import { create } from 'zustand';

export type StageFinish =
  | 'red-carpet'
  | 'grass-carpet'
  | 'white-carpet'
  | 'green-carpet'
  | 'black-carpet'
  | 'champagne-carpet'
  | 'checkered-vinyl'
  | 'glossy-black'
  | 'glossy-white'
  | 'warm-oak';

export type VenueEnvironment = 'indoor' | 'outdoor';

export type TimeOfDay = 'day' | 'evening' | 'night';

export type CameraPreset =
  | 'hero'
  | 'stage-closeup'
  | 'guest-view'
  | 'top-down'
  | 'cinematic-orbit';

export type BackdropType =
  | 'none'
  | 'ring'
  | 'double-ring'
  | 'chiara-triple'
  | 'arch-square-arch'
  | 'wave-square'
  | 'ring-shimmer'
  | 'sail-arch-combo'
  | 'square-frame'
  | 'hex-arch'
  | 'shimmer-wall'
  | 'drape-wall';

export type ModularPanelKind =
  | 'chiara-arch'
  | 'square-panel'
  | 'square-frame'
  | 'wave-arch'
  | 'half-arch'
  | 'ring'
  | 'shimmer-panel';

export type PanelFinish = 'matte' | 'fluted' | 'metallic';

export interface BackdropPanel {
  id: string;
  kind: ModularPanelKind;
  label: string;
  width: number;
  height: number;
  x: number;
  z: number;
  color: string;
  finish: PanelFinish;
}

export type BackCurtainType =
  | 'none'
  | 'pleated-sheer'
  | 'velvet-pleated'
  | 'satin-shimmer';

export type BalloonFinish = 'matte' | 'pearl' | 'chrome' | 'mixed';

export type BalloonSlotType =
  | 'matte'
  | 'pearl'
  | 'chrome'
  | 'transparent'
  | 'confetti'
  | 'foil-orb'
  | 'foil-star'
  | 'foil-heart';

export type BalloonSizeMix = 'uniform' | 'organic' | 'jumbo';

export interface BalloonCluster {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
  colorIndex: number; // -1 = all active colors, 0..4 = specific color slot
}

export type BalloonFullness = 'minimal' | 'classic' | 'lush' | 'grand';

export type BalloonLayout =
  | 'asymmetric-arch'
  | 'full-360'
  | 'full-arch'
  | 'crescent-half'
  | 'top-crown'
  | 'opposite-clusters'
  | 'left-cascade'
  | 'right-cascade'
  | 'double-pillars';

export type BalloonAttachmentType =
  | 'butterflies'
  | 'tropical-leaves'
  | 'climbers'
  | 'floral-tucks'
  | 'stars-sparkles'
  | 'satin-bows';

export type SignStyle = 'neon' | 'vinyl-sticker';

export type SignFont =
  | 'script'
  | 'brush'
  | 'playful'
  | 'editorial'
  | 'modern'
  | 'bold';

export interface SignItem {
  id: string;
  style: SignStyle;
  font: SignFont;
  text: string;
  subtext: string;
  color: string;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export type PropType =
  | 'plinth'
  | 'cake'
  | 'marquee'
  | 'sofa'
  | 'floral-urn'
  | 'spotlight'
  | 'gift-stack'
  | 'champagne-tower'
  | 'butterfly-wing'
  | 'cake-stand'
  | 'dessert-cart'
  | 'welcome-easel'
  | 'teddy-bear'
  | 'floral-meadow'
  | 'candle-cluster'
  | 'lantern-set'
  | 'peacock-chair'
  | 'acrylic-plinth'
  | 'crescent-lamp'
  | 'pampas-vase';

export type PlinthStyle = 'fluted' | 'smooth' | 'wood-bark' | 'velvet';

export type TableStyle =
  | 'round-8'
  | 'round-10'
  | 'imperial-long'
  | 'cocktail-high'
  | 'theater-rows';

export type LayoutPattern =
  | 'banquet-grid'
  | 'center-aisle'
  | 'u-shape'
  | 'cabaret'
  | 'lounge-clusters';

export type ChairStyle =
  | 'gold-chiavari'
  | 'black-velvet'
  | 'white-modern'
  | 'acrylic-ghost';

export interface StageProp {
  id: string;
  type: PropType;
  label: string;
  x: number;
  z: number;
  rotationY: number;
  scale: number;
  color: string;
  text?: string;
  plinthStyle?: PlinthStyle;
}

export interface EventState {
  showIntro: boolean;
  setShowIntro: (show: boolean) => void;
  studioMode: 'home' | 'builder';
  setStudioMode: (mode: 'home' | 'builder') => void;
  builderStep: number; // 0: Stage, 1: Backdrop, 2: Signage, 3: Balloons, 4: Props, 5: Seating
  setBuilderStep: (step: number) => void;
  showSummaryModal: boolean;
  setShowSummaryModal: (open: boolean) => void;

  eventTitle: string;
  setEventTitle: (title: string) => void;

  cameraPreset: CameraPreset;
  cameraVersion: number;
  cameraFocus: { pos: [number, number, number]; target: [number, number, number] } | null;
  setCameraPreset: (preset: CameraPreset) => void;
  focusCamera: (pos: [number, number, number], target: [number, number, number]) => void;
  venueEnvironment: VenueEnvironment;
  setVenueEnvironment: (env: VenueEnvironment) => void;
  timeOfDay: TimeOfDay;
  setTimeOfDay: (time: TimeOfDay) => void;

  // Stage & Carpet
  stageWidth: number;
  stageDepth: number;
  stageHeight: number;
  stageFinish: StageFinish;
  stageLedEdge: boolean;
  stageLedColor: string;
  setStage: (
    patch: Partial<
      Pick<
        EventState,
        'stageWidth' | 'stageDepth' | 'stageHeight' | 'stageFinish' | 'stageLedEdge' | 'stageLedColor'
      >
    >
  ) => void;

  // Backdrop
  backdropType: BackdropType;
  backdropSizeFt: number;
  backdropFrameColor: string;
  backdropPanelColor: string;
  backdropAccentColor: string;
  backdropInnerFill: boolean;
  ringDrapeEnabled: boolean;
  ringDrapeStyle: 'flowing' | 'clipped';
  ringDrapeColor: string;
  fairyLightsEnabled: boolean;
  backCurtainType: BackCurtainType;
  backCurtainColor: string;
  backCurtainAccentColor: string;
  backCurtainHeight: number;
  customPanels: BackdropPanel[];
  selectedPanelId: string | null;
  selectPanel: (id: string | null) => void;
  addCustomPanel: (kind: ModularPanelKind) => void;
  updateCustomPanel: (id: string, patch: Partial<BackdropPanel>) => void;
  removeCustomPanel: (id: string) => void;
  duplicateCustomPanel: (id: string) => void;
  clearCustomPanels: () => void;
  setBackdropSequenceCount: (count: number) => void;
  setBackdropSequencePreset: (kinds: ModularPanelKind[]) => void;
  changeCustomPanelKind: (id: string, kind: ModularPanelKind) => void;
  setBackdrop: (
    patch: Partial<
      Pick<
        EventState,
        | 'backdropType'
        | 'backdropSizeFt'
        | 'backdropFrameColor'
        | 'backdropPanelColor'
        | 'backdropAccentColor'
        | 'backdropInnerFill'
        | 'ringDrapeEnabled'
        | 'ringDrapeStyle'
        | 'ringDrapeColor'
        | 'fairyLightsEnabled'
        | 'backCurtainType'
        | 'backCurtainColor'
        | 'backCurtainAccentColor'
        | 'backCurtainHeight'
      >
    >
  ) => void;

  // Balloons (number of colors 1..5 + per-color type + fullness + custom freedom)
  balloonsEnabled: boolean;
  balloonColorCount: number; // 1 to 5
  balloonColors: string[]; // always length 5, first `balloonColorCount` are active
  balloonSlotTypes: BalloonSlotType[]; // always length 5, type/material per color slot
  balloonFullness: BalloonFullness;
  balloonFinish: BalloonFinish;
  balloonLayout: BalloonLayout;
  balloonScale: number;
  garlandStart: number; // 0..0.85 trim start along spine
  garlandEnd: number; // 0.15..1.0 trim end along spine
  garlandShift: number; // -0.5..0.5 slide/rotate along backdrop
  garlandSpread: number; // 0.65..1.55 cluster thickness
  balloonSizeMix: BalloonSizeMix;
  balloonClusters: BalloonCluster[];
  balloonAttachments: BalloonAttachmentType[];
  attachmentColor: string;
  setBalloons: (
    patch: Partial<
      Pick<
        EventState,
        | 'balloonsEnabled'
        | 'balloonColorCount'
        | 'balloonColors'
        | 'balloonSlotTypes'
        | 'balloonFullness'
        | 'balloonFinish'
        | 'balloonLayout'
        | 'balloonScale'
        | 'garlandStart'
        | 'garlandEnd'
        | 'garlandShift'
        | 'garlandSpread'
        | 'balloonSizeMix'
        | 'balloonClusters'
        | 'balloonAttachments'
        | 'attachmentColor'
      >
    >
  ) => void;
  toggleBalloonAttachment: (att: BalloonAttachmentType) => void;
  setBalloonColorAt: (index: number, hex: string) => void;
  setBalloonSlotTypeAt: (index: number, type: BalloonSlotType) => void;
  addBalloonCluster: (preset?: 'floor-left' | 'floor-right' | 'top-corner' | 'center-pop') => void;
  updateBalloonCluster: (id: string, patch: Partial<BalloonCluster>) => void;
  removeBalloonCluster: (id: string) => void;
  resetGarlandShape: () => void;

  // Center Signage (Unlimited Neon Lights & Vinyl Stickers!)
  signItems: SignItem[];
  selectedSignId: string | null;
  addSignItem: (style: SignStyle) => void;
  selectSignItem: (id: string | null) => void;
  updateSignItem: (id: string, patch: Partial<SignItem>) => void;
  duplicateSignItem: (id: string) => void;
  removeSignItem: (id: string) => void;
  // Legacy primary sign fields (kept in sync for presets & quote summary)
  neonEnabled: boolean;
  signStyle: SignStyle;
  signFont: SignFont;
  neonText: string;
  signSubtext: string;
  neonColor: string;
  plaqueBgColor: string;
  neonScale: number;
  neonOffsetX: number;
  neonHeightOffset: number;
  setNeon: (
    patch: Partial<
      Pick<
        EventState,
        | 'neonEnabled'
        | 'signStyle'
        | 'signFont'
        | 'neonText'
        | 'signSubtext'
        | 'neonColor'
        | 'plaqueBgColor'
        | 'neonScale'
        | 'neonOffsetX'
        | 'neonHeightOffset'
      >
    >
  ) => void;

  // Props
  props: StageProp[];
  selectedPropId: string | null;
  selectProp: (id: string | null) => void;
  addProp: (type: PropType) => void;
  updateProp: (id: string, patch: Partial<StageProp>) => void;
  removeProp: (id: string) => void;
  duplicateProp: (id: string) => void;

  // Seating
  seatingEnabled: boolean;
  seatingGapFt: number;
  guestCount: number;
  tableStyle: TableStyle;
  layoutPattern: LayoutPattern;
  linenColor: string;
  chairStyle: ChairStyle;
  centerpieces: boolean;
  setSeating: (
    patch: Partial<
      Pick<
        EventState,
        | 'seatingEnabled'
        | 'seatingGapFt'
        | 'guestCount'
        | 'tableStyle'
        | 'layoutPattern'
        | 'linenColor'
        | 'chairStyle'
        | 'centerpieces'
      >
    >
  ) => void;

  applyPreset: (presetId: string) => void;
  startFromScratch: () => void;
}

const PANEL_DEFAULTS: Record<ModularPanelKind, Omit<BackdropPanel, 'id'>> = {
  'chiara-arch': { kind: 'chiara-arch', label: 'Chiara Arch', width: 3.4, height: 7.4, x: 0, z: 0, color: '#f3e7d9', finish: 'matte' },
  'square-panel': { kind: 'square-panel', label: 'Square Panel', width: 3.8, height: 7.4, x: 0, z: 0, color: '#ffffff', finish: 'matte' },
  'square-frame': { kind: 'square-frame', label: 'Metal Frame', width: 4.4, height: 7.5, x: 0, z: 0.1, color: '#d4af37', finish: 'metallic' },
  'wave-arch': { kind: 'wave-arch', label: 'W-Arch Wave', width: 3.5, height: 7.2, x: 0, z: 0, color: '#e8d5e5', finish: 'matte' },
  'half-arch': { kind: 'half-arch', label: 'Half-Arch Sail', width: 3.2, height: 6.8, x: 0, z: 0, color: '#d9e4d1', finish: 'matte' },
  ring: { kind: 'ring', label: 'Circular Ring', width: 6.0, height: 6.0, x: 0, z: 0.16, color: '#d4af37', finish: 'metallic' },
  'shimmer-panel': { kind: 'shimmer-panel', label: 'Shimmer Wall', width: 4.0, height: 7.5, x: 0, z: -0.08, color: '#d4af37', finish: 'metallic' },
};

/** Auto-spaces ordered backdrop pieces cleanly left-to-right with subtle architectural overlap & center-forward layering */
function autoLayoutSequence(panels: BackdropPanel[]): BackdropPanel[] {
  if (panels.length === 0) return [];
  const overlap = 0.45;
  const effWidths = panels.map((p) => (p.kind === 'ring' ? p.height * 0.88 : p.width));
  const totalW =
    effWidths.reduce((sum, w) => sum + w, 0) - Math.max(0, panels.length - 1) * overlap;
  const midIdx = (panels.length - 1) / 2;
  let cursor = -totalW / 2;

  return panels.map((p, idx) => {
    const ew = effWidths[idx];
    const cx = Number((cursor + ew / 2).toFixed(2));
    cursor += ew - overlap;
    const distFromCenter = Math.abs(idx - midIdx);
    const zBase = p.kind === 'ring' ? 0.16 : Number((0.06 - distFromCenter * 0.14).toFixed(2));
    return { ...p, x: cx, z: zBase };
  });
}

const PROP_DEFAULTS: Record<PropType, Omit<StageProp, 'id'>> = {
  plinth: {
    type: 'plinth',
    label: 'Fluted Plinth',
    x: 0,
    z: 1.6,
    rotationY: 0,
    scale: 1,
    color: '#f5f2eb',
    plinthStyle: 'fluted',
  },
  cake: { type: 'cake', label: '3-Tier Cake', x: 0, z: 1.6, rotationY: 0, scale: 1, color: '#f9f3e8' },
  marquee: {
    type: 'marquee',
    label: 'Marquee Number',
    x: -3.6,
    z: 1.7,
    rotationY: 12,
    scale: 1,
    color: '#ffdf8e',
    text: '1',
  },
  sofa: { type: 'sofa', label: 'Velvet Loveseat', x: 0, z: 1.3, rotationY: 0, scale: 1, color: '#1f1b18' },
  'floral-urn': {
    type: 'floral-urn',
    label: 'Floral Arrangement',
    x: 3.8,
    z: 1.4,
    rotationY: 0,
    scale: 1,
    color: '#f2c6d4',
  },
  spotlight: {
    type: 'spotlight',
    label: 'Floor Uplight',
    x: -4.8,
    z: -1.5,
    rotationY: 0,
    scale: 1,
    color: '#d4af37',
  },
  'gift-stack': {
    type: 'gift-stack',
    label: 'Luxury Gift Stack',
    x: 2.8,
    z: 2.2,
    rotationY: -18,
    scale: 1,
    color: '#d4af37',
  },
  'champagne-tower': {
    type: 'champagne-tower',
    label: 'Champagne Tower',
    x: 2.9,
    z: 1.5,
    rotationY: 0,
    scale: 1,
    color: '#f6e1a2',
  },
  'butterfly-wing': {
    type: 'butterfly-wing',
    label: 'Giant Butterfly Wing',
    x: -6.2,
    z: 1.8,
    rotationY: 18,
    scale: 1,
    color: '#f8d0d8',
  },
  'cake-stand': {
    type: 'cake-stand',
    label: 'Tiered Dessert Stand',
    x: -2.2,
    z: 1.5,
    rotationY: 0,
    scale: 1,
    color: '#d4af37',
  },
  'dessert-cart': {
    type: 'dessert-cart',
    label: 'Luxury Candy Cart',
    x: 4.8,
    z: 1.2,
    rotationY: -18,
    scale: 1,
    color: '#f7efe4',
  },
  'welcome-easel': {
    type: 'welcome-easel',
    label: 'Welcome Sign Easel',
    x: -5.4,
    z: 2.2,
    rotationY: 22,
    scale: 1,
    color: '#d4af37',
  },
  'teddy-bear': {
    type: 'teddy-bear',
    label: 'Giant Plush Teddy',
    x: -3.2,
    z: 2.0,
    rotationY: 18,
    scale: 1,
    color: '#d7b490',
  },
  'floral-meadow': {
    type: 'floral-meadow',
    label: 'Floor Floral Meadow',
    x: 0,
    z: 2.4,
    rotationY: 0,
    scale: 1,
    color: '#f4c2d7',
  },
  'candle-cluster': {
    type: 'candle-cluster',
    label: 'Glass Pillar Candles',
    x: 2.2,
    z: 2.5,
    rotationY: 0,
    scale: 1,
    color: '#fff3d6',
  },
  'lantern-set': {
    type: 'lantern-set',
    label: 'Gold Floor Lanterns',
    x: -4.2,
    z: 2.4,
    rotationY: 12,
    scale: 1,
    color: '#d4af37',
  },
  'peacock-chair': {
    type: 'peacock-chair',
    label: 'Boho Peacock Chair',
    x: 0,
    z: 1.3,
    rotationY: 0,
    scale: 1,
    color: '#d5b284',
  },
  'acrylic-plinth': {
    type: 'acrylic-plinth',
    label: 'Clear Acrylic Plinth',
    x: 2.4,
    z: 1.6,
    rotationY: 0,
    scale: 1,
    color: '#d4af37',
  },
  'crescent-lamp': {
    type: 'crescent-lamp',
    label: 'Glowing Moon Lamp',
    x: 4.5,
    z: 1.6,
    rotationY: -15,
    scale: 1,
    color: '#ffe5a3',
  },
  'pampas-vase': {
    type: 'pampas-vase',
    label: 'Pampas Grass Urn',
    x: -4.4,
    z: 1.4,
    rotationY: 0,
    scale: 1,
    color: '#e5d5bc',
  },
};

export interface EventPreset {
  id: string;
  name: string;
  category: string;
  tagline: string;
  accent: string;
  patch: Partial<EventState>;
}

const INITIAL_PROPS: StageProp[] = [
  {
    id: 'p-plinth-1',
    type: 'plinth',
    label: 'Center Fluted Plinth',
    x: 0,
    z: 1.7,
    rotationY: 0,
    scale: 1.05,
    color: '#191922',
    plinthStyle: 'fluted',
  },
  {
    id: 'p-plinth-2',
    type: 'plinth',
    label: 'Left Fluted Plinth',
    x: -1.75,
    z: 2.0,
    rotationY: 0,
    scale: 0.82,
    color: '#d4af37',
    plinthStyle: 'fluted',
  },
  {
    id: 'p-plinth-3',
    type: 'plinth',
    label: 'Right Fluted Plinth',
    x: 1.75,
    z: 2.0,
    rotationY: 0,
    scale: 0.72,
    color: '#191922',
    plinthStyle: 'fluted',
  },
  {
    id: 'p-cake-1',
    type: 'cake',
    label: '3-Tier Birthday Cake',
    x: 0,
    z: 1.7,
    rotationY: 0,
    scale: 1,
    color: '#faf4e8',
  },
  {
    id: 'p-marquee-1',
    type: 'marquee',
    label: 'Marquee 25',
    x: -3.9,
    z: 1.7,
    rotationY: 16,
    scale: 1,
    color: '#ffdf8e',
    text: '25',
  },
  {
    id: 'p-floral-1',
    type: 'floral-urn',
    label: 'Gold Floral Stand',
    x: 3.9,
    z: 1.5,
    rotationY: 0,
    scale: 1.05,
    color: '#f2e4c9',
  },
  {
    id: 'p-gifts-1',
    type: 'gift-stack',
    label: 'Gift Boxes',
    x: 2.8,
    z: 2.4,
    rotationY: -20,
    scale: 0.95,
    color: '#d4af37',
  },
];

export const EVENT_PRESETS: EventPreset[] = [
  {
    id: 'fairy-butterfly-garden',
    name: 'Fairy Butterfly Garden',
    category: 'Lumos Signature',
    tagline: 'Peach, Blush & Lilac Grand Arch · Giant Butterfly Wings · Fluted Square',
    accent: '#f472b6',
    patch: {
      eventTitle: 'Fairy Butterfly Garden',
      venueEnvironment: 'outdoor',
      timeOfDay: 'evening',
      stageWidth: 18,
      stageDepth: 10,
      stageHeight: 0.5,
      stageFinish: 'glossy-white',
      stageLedEdge: false,
      stageLedColor: '#f7b6d2',
      backdropType: 'none',
      backdropSizeFt: 8,
      backdropFrameColor: '#ccb4e0',
      backdropPanelColor: '#f5c2b8',
      backdropAccentColor: '#f2b8c6',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#f5c2b8',
      backCurtainType: 'none',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: false,
      customPanels: [
        {
          id: 'fg-wave-left',
          kind: 'wave-arch',
          label: 'Lilac Wave Panel',
          width: 3.4,
          height: 6.8,
          x: -3.1,
          z: -0.14,
          color: '#cbb2df',
          finish: 'matte',
        },
        {
          id: 'fg-arch-center',
          kind: 'chiara-arch',
          label: 'Peach Center Arch',
          width: 4.3,
          height: 8.0,
          x: 0,
          z: 0.04,
          color: '#f5c2b8',
          finish: 'matte',
        },
        {
          id: 'fg-sq-right',
          kind: 'square-panel',
          label: 'Fluted Blush Square',
          width: 3.5,
          height: 7.4,
          x: 3.2,
          z: -0.12,
          color: '#f3beca',
          finish: 'fluted',
        },
      ],
      balloonsEnabled: true,
      balloonColorCount: 4,
      balloonColors: ['#ff9eb5', '#ffc2d1', '#b99ce8', '#c896b8', '#ffffff'],
      balloonFullness: 'grand',
      balloonFinish: 'pearl',
      balloonLayout: 'full-arch',
      balloonScale: 1.08,
      balloonAttachments: ['butterflies', 'floral-tucks'],
      attachmentColor: '#ffffff',
      neonEnabled: true,
      signStyle: 'vinyl-sticker',
      signFont: 'brush',
      neonText: 'Lumos',
      signSubtext: 'FAIRY 1ST BIRTHDAY',
      neonColor: '#d4af37',
      plaqueBgColor: '#ffffff',
      neonScale: 0.95,
      neonHeightOffset: 0.35,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#fff5f8',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        {
          id: 'fg-wing-l',
          type: 'butterfly-wing',
          label: 'Left Butterfly Wing',
          x: -5.4,
          z: 1.9,
          rotationY: 198,
          scale: 0.96,
          color: '#f8d0d8',
        },
        {
          id: 'fg-wing-r',
          type: 'butterfly-wing',
          label: 'Right Butterfly Wing',
          x: 5.4,
          z: 1.9,
          rotationY: -18,
          scale: 0.96,
          color: '#f8d0d8',
        },
        {
          id: 'fg-plinth',
          type: 'plinth',
          label: 'Gold Fluted Plinth',
          x: 0,
          z: 1.3,
          rotationY: 0,
          scale: 0.9,
          color: '#e5c17b',
          plinthStyle: 'fluted',
        },
        {
          id: 'fg-cake',
          type: 'cake',
          label: 'Fairy Garden Cake',
          x: 0,
          z: 1.3,
          rotationY: 0,
          scale: 0.9,
          color: '#fde4ee',
        },
        {
          id: 'fg-fl-l',
          type: 'floral-urn',
          label: 'Left Garden Florals',
          x: -2.6,
          z: 2.1,
          rotationY: 0,
          scale: 0.65,
          color: '#c8b6ff',
        },
        {
          id: 'fg-fl-c',
          type: 'floral-urn',
          label: 'Center Garden Florals',
          x: 0.4,
          z: 2.4,
          rotationY: 0,
          scale: 0.68,
          color: '#f7b6d2',
        },
      ],
    },
  },
  {
    id: 'emerald-ring-1st',
    name: 'Emerald & Gold Ring 1st',
    category: 'Lumos Signature',
    tagline: '7ft Gold Ring + Emerald Drape · Grass Turf · Fairy Lights',
    accent: '#10b981',
    patch: {
      eventTitle: 'Emerald & Gold Ring 1st',
      venueEnvironment: 'outdoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'grass-carpet',
      stageLedEdge: true,
      stageLedColor: '#ffda79',
      backdropType: 'ring',
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#0e5a3a',
      backdropAccentColor: '#d4af37',
      backdropInnerFill: false,
      ringDrapeEnabled: true,
      ringDrapeColor: '#0c5c39',
      fairyLightsEnabled: true,
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainAccentColor: '#d4af37',
      backCurtainHeight: 11,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#157347', '#4aa96c', '#ffffff', '#d4af37', '#141418'],
      balloonFullness: 'lush',
      balloonFinish: 'mixed',
      balloonLayout: 'right-cascade',
      balloonScale: 1,
      balloonAttachments: ['tropical-leaves', 'climbers'],
      attachmentColor: '#d4af37',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Happy Birthday',
      signSubtext: '',
      neonColor: '#ffdf8e',
      plaqueBgColor: '#111116',
      neonScale: 0.95,
      neonHeightOffset: 0.45,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#f5f1e8',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        {
          id: 'em-p1',
          type: 'plinth',
          label: 'Emerald Plinth Tall',
          x: 0.6,
          z: 1.7,
          rotationY: 0,
          scale: 1.0,
          color: '#114b32',
          plinthStyle: 'velvet',
        },
        {
          id: 'em-p2',
          type: 'plinth',
          label: 'Emerald Plinth Mid',
          x: 2.1,
          z: 1.9,
          rotationY: 0,
          scale: 0.82,
          color: '#114b32',
          plinthStyle: 'velvet',
        },
        {
          id: 'em-cake',
          type: 'cake',
          label: '1st Birthday Cake',
          x: 0.6,
          z: 1.7,
          rotationY: 0,
          scale: 0.95,
          color: '#f8f5ee',
        },
        {
          id: 'em-m',
          type: 'marquee',
          label: 'Marquee 1',
          x: -3.2,
          z: 1.8,
          rotationY: 14,
          scale: 1.05,
          color: '#ffe294',
          text: '1',
        },
        {
          id: 'em-f',
          type: 'floral-urn',
          label: 'White Botanical Urn',
          x: 4.1,
          z: 1.5,
          rotationY: 0,
          scale: 1.0,
          color: '#ffffff',
        },
      ],
    },
  },
  {
    id: 'pastel-chiara-3rd',
    name: 'Pastel Dream Chiara 3rd',
    category: 'Lumos Signature',
    tagline: 'Triple Pastel Arches · 4 Pastel Colors · Red Stage Carpet',
    accent: '#f0a6ca',
    patch: {
      eventTitle: 'Pastel Dream Chiara 3rd',
      venueEnvironment: 'outdoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'red-carpet',
      stageLedEdge: false,
      stageLedColor: '#f6b8d0',
      backdropType: 'chiara-triple',
      backdropSizeFt: 8,
      backdropFrameColor: '#c4b5fd',
      backdropPanelColor: '#f5b8d4',
      backdropAccentColor: '#d9f2d9',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeColor: '#f5b8d4',
      fairyLightsEnabled: false,
      balloonsEnabled: true,
      balloonColorCount: 4,
      balloonColors: ['#f7b6d2', '#c8b6ff', '#fef08a', '#bae6fd', '#ffffff'],
      balloonFullness: 'lush',
      balloonFinish: 'pearl',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.0,
      balloonAttachments: ['butterflies'],
      attachmentColor: '#c8b6ff',
      neonEnabled: true,
      signStyle: 'vinyl-sticker',
      signFont: 'brush',
      neonText: 'Happy Birthday',
      signSubtext: 'TURNS THREE',
      neonColor: '#5b3a6e',
      plaqueBgColor: '#ffffff',
      neonScale: 1.05,
      neonHeightOffset: 0.45,
      guestCount: 50,
      tableStyle: 'round-8',
      layoutPattern: 'center-aisle',
      linenColor: '#f7f2ec',
      chairStyle: 'white-modern',
      centerpieces: true,
      props: [
        {
          id: 'pc-1',
          type: 'plinth',
          label: 'Center Fluted Plinth',
          x: 0,
          z: 1.7,
          rotationY: 0,
          scale: 1.05,
          color: '#f8f6f2',
          plinthStyle: 'fluted',
        },
        {
          id: 'pc-2',
          type: 'plinth',
          label: 'Left Fluted Plinth',
          x: -1.65,
          z: 2.0,
          rotationY: 0,
          scale: 0.82,
          color: '#f8f6f2',
          plinthStyle: 'fluted',
        },
        {
          id: 'pc-3',
          type: 'plinth',
          label: 'Right Fluted Plinth',
          x: 1.65,
          z: 2.0,
          rotationY: 0,
          scale: 0.7,
          color: '#f8f6f2',
          plinthStyle: 'fluted',
        },
        {
          id: 'pc-cake',
          type: 'cake',
          label: 'Pastel 3-Tier Cake',
          x: 0,
          z: 1.7,
          rotationY: 0,
          scale: 1.0,
          color: '#fde4ee',
        },
        {
          id: 'pc-m',
          type: 'marquee',
          label: 'Marquee 3',
          x: 3.4,
          z: 1.7,
          rotationY: -12,
          scale: 1.0,
          color: '#fff3c4',
          text: '3',
        },
        {
          id: 'pc-f',
          type: 'floral-urn',
          label: 'Blush Florals',
          x: -3.8,
          z: 1.5,
          rotationY: 0,
          scale: 1.0,
          color: '#f4a8c4',
        },
      ],
    },
  },
  {
    id: 'jungle-safari-1st',
    name: 'Jungle Safari Adventure',
    category: 'Lumos Signature',
    tagline: 'Olive, Mustard & Terracotta Balloons · Wood Plinths · Grass Turf',
    accent: '#65a30d',
    patch: {
      eventTitle: 'Jungle Safari Adventure',
      venueEnvironment: 'outdoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'grass-carpet',
      stageLedEdge: false,
      stageLedColor: '#f59e0b',
      backdropType: 'chiara-triple',
      backdropSizeFt: 8,
      backdropFrameColor: '#e8e2d5',
      backdropPanelColor: '#f4efe6',
      backdropAccentColor: '#d9e4d1',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#3f6212',
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: false,
      balloonsEnabled: true,
      balloonColorCount: 4,
      balloonColors: ['#4d7c0f', '#eab308', '#a16207', '#9a3412', '#facc15'],
      balloonFullness: 'grand',
      balloonFinish: 'mixed',
      balloonLayout: 'full-arch',
      balloonScale: 1.05,
      balloonAttachments: ['tropical-leaves', 'climbers'],
      attachmentColor: '#d4af37',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Happy Birthday',
      signSubtext: '',
      neonColor: '#ffda79',
      plaqueBgColor: '#1c2b1a',
      neonScale: 0.95,
      neonHeightOffset: 0.6,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#f5efe4',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        {
          id: 'js-1',
          type: 'plinth',
          label: 'Wood Trunk Tall',
          x: 0,
          z: 1.8,
          rotationY: 0,
          scale: 1.05,
          color: '#7c4a26',
          plinthStyle: 'wood-bark',
        },
        {
          id: 'js-2',
          type: 'plinth',
          label: 'Wood Trunk Left',
          x: -1.8,
          z: 2.0,
          rotationY: 0,
          scale: 0.85,
          color: '#7c4a26',
          plinthStyle: 'wood-bark',
        },
        {
          id: 'js-3',
          type: 'plinth',
          label: 'Wood Trunk Right',
          x: 1.8,
          z: 2.0,
          rotationY: 0,
          scale: 0.72,
          color: '#7c4a26',
          plinthStyle: 'wood-bark',
        },
        {
          id: 'js-cake',
          type: 'cake',
          label: 'Safari Cake',
          x: 0,
          z: 1.8,
          rotationY: 0,
          scale: 0.95,
          color: '#f7f1e3',
        },
        {
          id: 'js-m',
          type: 'marquee',
          label: 'Marquee ONE',
          x: 3.7,
          z: 1.9,
          rotationY: -14,
          scale: 0.95,
          color: '#ffe08a',
          text: 'ONE',
        },
      ],
    },
  },
  {
    id: 'mermaid-under-sea',
    name: 'Mermaid Under the Sea',
    category: 'Lumos Signature',
    tagline: 'Silver Shimmer Wall · Blush, Mint & Sky Pearl Balloons · White Carpet',
    accent: '#38bdf8',
    patch: {
      eventTitle: 'Mermaid Under the Sea',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'white-carpet',
      stageLedEdge: true,
      stageLedColor: '#38bdf8',
      backdropType: 'shimmer-wall',
      backdropSizeFt: 8,
      backdropFrameColor: '#cbd5e1',
      backdropPanelColor: '#e2e8f0',
      backdropAccentColor: '#bae6fd',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#ffffff',
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: true,
      balloonsEnabled: true,
      balloonColorCount: 4,
      balloonColors: ['#f7b6d2', '#86efac', '#93c5fd', '#c8b6ff', '#ffffff'],
      balloonFullness: 'lush',
      balloonFinish: 'pearl',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.0,
      balloonAttachments: ['stars-sparkles'],
      attachmentColor: '#e2e8f0',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'playful',
      neonText: 'Happy Birthday',
      signSubtext: '',
      neonColor: '#ff85c0',
      plaqueBgColor: '#ffffff',
      neonScale: 1.0,
      neonHeightOffset: 0.45,
      guestCount: 50,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#ffffff',
      chairStyle: 'acrylic-ghost',
      centerpieces: true,
      props: [
        { id: 'ms-p1', type: 'plinth', label: 'Fluted Plinth Tall', x: 0, z: 1.7, rotationY: 0, scale: 1.05, color: '#f8f6f2', plinthStyle: 'fluted' },
        { id: 'ms-p2', type: 'plinth', label: 'Fluted Plinth Left', x: -1.8, z: 2.0, rotationY: 0, scale: 0.82, color: '#f7dce6', plinthStyle: 'fluted' },
        { id: 'ms-p3', type: 'plinth', label: 'Fluted Plinth Right', x: 1.8, z: 2.0, rotationY: 0, scale: 0.72, color: '#dbeafe', plinthStyle: 'fluted' },
        { id: 'ms-cake', type: 'cake', label: 'Mermaid Cake', x: 0, z: 1.7, rotationY: 0, scale: 1.0, color: '#e0f2fe' },
        { id: 'ms-f', type: 'floral-urn', label: 'Pastel Floral Stand', x: 3.9, z: 1.5, rotationY: 0, scale: 1.0, color: '#f7b6d2' },
      ],
    },
  },
  {
    id: 'baby-blue-gold-1st',
    name: 'Baby Blue & Gold 1st',
    category: 'Lumos Signature',
    tagline: 'Sky Blue, White & Chrome Gold Arch · Fairy Lights · Marquee 1',
    accent: '#60a5fa',
    patch: {
      eventTitle: 'Baby Blue & Gold 1st',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'white-carpet',
      stageLedEdge: true,
      stageLedColor: '#fff4d2',
      backdropType: 'ring',
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#ffffff',
      backdropAccentColor: '#dbeafe',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#ffffff',
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: true,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#93c5fd', '#ffffff', '#d4af37', '#dbeafe', '#cbd5e1'],
      balloonFullness: 'lush',
      balloonFinish: 'mixed',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.0,
      balloonAttachments: ['stars-sparkles'],
      attachmentColor: '#d4af37',
      neonEnabled: true,
      signStyle: 'vinyl-sticker',
      signFont: 'brush',
      neonText: 'Lumos',
      signSubtext: 'TURNS ONE',
      neonColor: '#d4af37',
      plaqueBgColor: '#ffffff',
      neonScale: 1.05,
      neonHeightOffset: 0.35,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#f8fafc',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        { id: 'bb-p1', type: 'plinth', label: 'White Fluted Plinth', x: 0.5, z: 1.7, rotationY: 0, scale: 1.0, color: '#ffffff', plinthStyle: 'fluted' },
        { id: 'bb-p2', type: 'plinth', label: 'Side Plinth', x: 2.1, z: 1.9, rotationY: 0, scale: 0.78, color: '#dbeafe', plinthStyle: 'fluted' },
        { id: 'bb-cake', type: 'cake', label: '1st Birthday Cake', x: 0.5, z: 1.7, rotationY: 0, scale: 0.95, color: '#eff6ff' },
        { id: 'bb-m', type: 'marquee', label: 'Marquee 1', x: -3.2, z: 1.7, rotationY: 14, scale: 1.05, color: '#ffdf8e', text: '1' },
      ],
    },
  },
  {
    id: 'lavender-butterfly-garden',
    name: 'Lavender Butterfly Garden',
    category: 'Lumos Signature',
    tagline: 'Outdoor Lawn · Lilac & White Arches · 3D Butterflies · Grass Turf',
    accent: '#c084fc',
    patch: {
      eventTitle: 'Lavender Butterfly Garden',
      venueEnvironment: 'outdoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.0,
      stageFinish: 'grass-carpet',
      stageLedEdge: false,
      stageLedColor: '#c8b6ff',
      backdropType: 'chiara-triple',
      backdropSizeFt: 8,
      backdropFrameColor: '#e9d5ff',
      backdropPanelColor: '#ffffff',
      backdropAccentColor: '#d8b4fe',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#ffffff',
      backCurtainType: 'none',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: false,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#c8b6ff', '#ffffff', '#e9d5ff', '#d4af37', '#f7b6d2'],
      balloonFullness: 'lush',
      balloonFinish: 'pearl',
      balloonLayout: 'full-arch',
      balloonScale: 1.0,
      balloonAttachments: ['butterflies', 'floral-tucks'],
      attachmentColor: '#c8b6ff',
      neonEnabled: true,
      signStyle: 'vinyl-sticker',
      signFont: 'brush',
      neonText: 'Lumos',
      signSubtext: 'HAPPY BIRTHDAY',
      neonColor: '#6b21a8',
      plaqueBgColor: '#ffffff',
      neonScale: 1.0,
      neonHeightOffset: 0.45,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'center-aisle',
      linenColor: '#faf5ff',
      chairStyle: 'white-modern',
      centerpieces: true,
      props: [
        { id: 'lg-p1', type: 'plinth', label: 'Center Fluted Plinth', x: 0, z: 1.7, rotationY: 0, scale: 1.0, color: '#ffffff', plinthStyle: 'fluted' },
        { id: 'lg-p2', type: 'plinth', label: 'Left Plinth', x: -1.7, z: 2.0, rotationY: 0, scale: 0.8, color: '#e9d5ff', plinthStyle: 'fluted' },
        { id: 'lg-cake', type: 'cake', label: 'Butterfly Cake', x: 0, z: 1.7, rotationY: 0, scale: 1.0, color: '#f3e8ff' },
        { id: 'lg-f1', type: 'floral-urn', label: 'Lavender Floral L', x: -3.9, z: 1.5, rotationY: 0, scale: 1.0, color: '#d8b4fe' },
        { id: 'lg-f2', type: 'floral-urn', label: 'Lavender Floral R', x: 3.9, z: 1.5, rotationY: 0, scale: 1.0, color: '#d8b4fe' },
      ],
    },
  },
  {
    id: 'kerala-noolukettu',
    name: 'Kerala Noolukettu Blessing',
    category: 'Baby Ceremony',
    tagline: '7ft Gold Ring + Ivory Drape · Marigold, Cream & Sage · Warm Oak',
    accent: '#eab308',
    patch: {
      eventTitle: 'Kerala Noolukettu Blessing',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'warm-oak',
      stageLedEdge: true,
      stageLedColor: '#ffda79',
      backdropType: 'ring',
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#f7f1e3',
      backdropAccentColor: '#d4af37',
      backdropInnerFill: false,
      ringDrapeEnabled: true,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#ffffff',
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: true,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#f5e1a4', '#eab308', '#ffffff', '#9db8a0', '#d4af37'],
      balloonFullness: 'classic',
      balloonFinish: 'pearl',
      balloonLayout: 'crescent-half',
      balloonScale: 0.95,
      balloonAttachments: ['floral-tucks', 'climbers'],
      attachmentColor: '#facc15',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Oh Baby',
      signSubtext: '',
      neonColor: '#ffdf8e',
      plaqueBgColor: '#ffffff',
      neonScale: 0.95,
      neonHeightOffset: 0.4,
      guestCount: 80,
      tableStyle: 'round-8',
      layoutPattern: 'center-aisle',
      linenColor: '#f7f1e3',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        { id: 'nk-sofa', type: 'sofa', label: 'Ivory Family Loveseat', x: 0, z: 1.5, rotationY: 0, scale: 1.0, color: '#f3ece0' },
        { id: 'nk-f1', type: 'floral-urn', label: 'Marigold Floral L', x: -3.8, z: 1.5, rotationY: 0, scale: 1.05, color: '#facc15' },
        { id: 'nk-f2', type: 'floral-urn', label: 'Marigold Floral R', x: 3.8, z: 1.5, rotationY: 0, scale: 1.05, color: '#facc15' },
      ],
    },
  },
  {
    id: 'bride-to-be-shower',
    name: 'Chic Bride to Be Shower',
    category: 'Bridal Shower',
    tagline: '7ft Gold Ring · Blush & Champagne Balloons · Satin Bows & Roses',
    accent: '#f472b6',
    patch: {
      eventTitle: 'Chic Bride to Be Shower',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'white-carpet',
      stageLedEdge: true,
      stageLedColor: '#fff4d2',
      backdropType: 'double-ring',
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#fdf2f8',
      backdropAccentColor: '#f7b6d2',
      backdropInnerFill: false,
      ringDrapeEnabled: true,
      ringDrapeStyle: 'clipped',
      ringDrapeColor: '#f5b8d4',
      backCurtainType: 'pleated-sheer',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: true,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#f7b6d2', '#f5e1a4', '#ffffff', '#d89b8d', '#d4af37'],
      balloonFullness: 'lush',
      balloonFinish: 'pearl',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.0,
      balloonAttachments: ['satin-bows', 'floral-tucks'],
      attachmentColor: '#f7b6d2',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'brush',
      neonText: 'Bride to Be',
      signSubtext: '',
      neonColor: '#fff4d2',
      plaqueBgColor: '#ffffff',
      neonScale: 1.05,
      neonHeightOffset: 0.35,
      seatingEnabled: false,
      seatingGapFt: 12,
      guestCount: 40,
      tableStyle: 'imperial-long',
      layoutPattern: 'center-aisle',
      linenColor: '#fdf2f8',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        { id: 'bs-sofa', type: 'sofa', label: 'Blush Velvet Loveseat', x: 0, z: 1.6, rotationY: 0, scale: 1.0, color: '#e6b8c8' },
        { id: 'bs-ct', type: 'champagne-tower', label: 'Champagne Tower', x: 3.6, z: 1.6, rotationY: 0, scale: 1.0, color: '#f6e1a2' },
        { id: 'bs-f', type: 'floral-urn', label: 'Blush Rose Stand', x: -3.7, z: 1.5, rotationY: 0, scale: 1.0, color: '#f7b6d2' },
      ],
    },
  },
  {
    id: 'grand-70th-milestone',
    name: 'Grand 70th Milestone',
    category: 'Milestone',
    tagline: '8ft Gold Shimmer Wall · Champagne Carpet · Marquee 70 · 100 Guests',
    accent: '#d4af37',
    patch: {
      eventTitle: 'Grand 70th Milestone',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 20,
      stageDepth: 11,
      stageHeight: 1.5,
      stageFinish: 'champagne-carpet',
      stageLedEdge: true,
      stageLedColor: '#ffda79',
      backdropType: 'shimmer-wall',
      backdropSizeFt: 8,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#d4af37',
      backdropAccentColor: '#f5e1a4',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#ffffff',
      backCurtainType: 'velvet-pleated',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 12,
      fairyLightsEnabled: true,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#ffffff', '#f5e1a4', '#d4af37', '#cbd5e1', '#141418'],
      balloonFullness: 'grand',
      balloonFinish: 'mixed',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.05,
      balloonAttachments: ['floral-tucks', 'stars-sparkles'],
      attachmentColor: '#f5e1a4',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Happy Birthday',
      signSubtext: '70',
      neonColor: '#fff4d2',
      plaqueBgColor: '#141418',
      neonScale: 1.05,
      neonHeightOffset: 0.45,
      guestCount: 100,
      tableStyle: 'round-10',
      layoutPattern: 'banquet-grid',
      linenColor: '#f5efe4',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: [
        { id: 'm70-p1', type: 'plinth', label: 'Center Fluted Plinth', x: 0, z: 1.8, rotationY: 0, scale: 1.05, color: '#ffffff', plinthStyle: 'fluted' },
        { id: 'm70-cake', type: 'cake', label: 'Milestone 3-Tier Cake', x: 0, z: 1.8, rotationY: 0, scale: 1.05, color: '#faf4e8' },
        { id: 'm70-m', type: 'marquee', label: 'Marquee 70', x: -4.4, z: 1.8, rotationY: 14, scale: 1.0, color: '#ffdf8e', text: '70' },
        { id: 'm70-ct', type: 'champagne-tower', label: 'Champagne Tower', x: 4.2, z: 1.7, rotationY: 0, scale: 1.05, color: '#f6e1a2' },
      ],
    },
  },
  {
    id: 'golden-25',
    name: 'Golden Milestone 25th',
    category: 'Luxury Birthday',
    tagline: '7ft Gold Ring · 3 Luxe Colors · Black Stage Carpet · 60 Guests',
    accent: '#d4af37',
    patch: {
      eventTitle: 'Golden Milestone 25th',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.5,
      stageFinish: 'black-carpet',
      stageLedEdge: true,
      stageLedColor: '#d4af37',
      backdropType: 'ring',
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#121218',
      backdropAccentColor: '#d4af37',
      backdropInnerFill: false,
      ringDrapeEnabled: false,
      ringDrapeColor: '#141418',
      fairyLightsEnabled: true,
      backCurtainType: 'velvet-pleated',
      backCurtainColor: '#ffffff',
      backCurtainAccentColor: '#d4af37',
      backCurtainHeight: 11,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#141418', '#d4af37', '#f5e1a4', '#ffffff', '#b8860b'],
      balloonSlotTypes: ['pearl', 'chrome', 'pearl', 'confetti', 'foil-orb'],
      balloonFullness: 'lush',
      balloonFinish: 'mixed',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1,
      balloonAttachments: ['stars-sparkles'],
      attachmentColor: '#d4af37',
      neonEnabled: true,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Happy Birthday',
      signSubtext: '25',
      neonColor: '#ffda79',
      plaqueBgColor: '#141418',
      neonScale: 1,
      neonHeightOffset: 0.3,
      guestCount: 60,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#14141a',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
      props: INITIAL_PROPS,
    },
  },
  {
    id: 'vip-shimmer',
    name: 'Midnight VIP Shimmer',
    category: 'Private Party',
    tagline: '8ft Gold Shimmer Wall · White Carpet · Cocktail Lounge',
    accent: '#c084fc',
    patch: {
      eventTitle: 'Midnight VIP Shimmer',
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 18,
      stageDepth: 11,
      stageHeight: 1.5,
      stageFinish: 'white-carpet',
      stageLedEdge: true,
      stageLedColor: '#a855f7',
      backdropType: 'shimmer-wall',
      backdropSizeFt: 8,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#d4af37',
      backdropAccentColor: '#d4af37',
      backdropInnerFill: true,
      ringDrapeEnabled: false,
      ringDrapeColor: '#141418',
      fairyLightsEnabled: false,
      balloonsEnabled: true,
      balloonColorCount: 3,
      balloonColors: ['#141418', '#d4af37', '#7c3aed', '#ffffff', '#cbd5e1'],
      balloonFullness: 'lush',
      balloonFinish: 'chrome',
      balloonLayout: 'asymmetric-arch',
      balloonScale: 1.0,
      balloonAttachments: ['stars-sparkles'],
      attachmentColor: '#e9d5ff',
      neonEnabled: true,
      signStyle: 'neon',
      neonText: 'VIP NIGHTS',
      signSubtext: '',
      neonColor: '#c084fc',
      plaqueBgColor: '#12101a',
      neonScale: 1.05,
      neonHeightOffset: 0.4,
      guestCount: 80,
      tableStyle: 'cocktail-high',
      layoutPattern: 'lounge-clusters',
      linenColor: '#12101a',
      chairStyle: 'black-velvet',
      centerpieces: true,
      props: [
        { id: 'vp-sofa', type: 'sofa', label: 'Velvet VIP Sofa', x: 0, z: 1.5, rotationY: 0, scale: 1.1, color: '#24172b' },
        { id: 'vp-ct', type: 'champagne-tower', label: 'Champagne Tower', x: 3.9, z: 1.6, rotationY: 0, scale: 1.05, color: '#f6df96' },
        { id: 'vp-m', type: 'marquee', label: 'Marquee 30', x: -4.4, z: 1.7, rotationY: 16, scale: 1.0, color: '#e9d5ff', text: '30' },
        { id: 'vp-s1', type: 'spotlight', label: 'Left Uplight', x: -6.2, z: -1.8, rotationY: 0, scale: 1, color: '#a855f7' },
        { id: 'vp-s2', type: 'spotlight', label: 'Right Uplight', x: 6.2, z: -1.8, rotationY: 0, scale: 1, color: '#d4af37' },
      ],
    },
  },
];

export const useEventStore = create<EventState>((set) => ({
  showIntro: true,
  setShowIntro: (showIntro) => set({ showIntro }),
  studioMode: 'home',
  setStudioMode: (studioMode) =>
    set((s) => ({
      studioMode,
      cameraFocus:
        studioMode === 'home'
          ? { pos: [12, 9.5, 13], target: [0, 3.6, -7.5] }
          : s.cameraFocus,
      cameraVersion: studioMode === 'home' ? s.cameraVersion + 1 : s.cameraVersion,
    })),
  builderStep: 0,
  setBuilderStep: (step) =>
    set((s) => {
      const clamped = Math.max(0, Math.min(5, step));
      const stageTop = s.stageHeight;
      const stepFocusMap: Record<
        number,
        { pos: [number, number, number]; target: [number, number, number] }
      > = {
        // 0: Stage & Carpet
        0: { pos: [10.5, stageTop + 5.8, 7.5], target: [0, stageTop + 1.5, -9.5] },
        // 1: Backdrop & Curtain
        1: { pos: [0, stageTop + 4.4, 6.2], target: [0, stageTop + 3.8, -12.5] },
        // 2: Center Signage (close-up focus on text!)
        2: {
          pos: [s.neonOffsetX, stageTop + 4.4 + s.neonHeightOffset * 0.5, 1.4],
          target: [s.neonOffsetX, stageTop + 4.1 + s.neonHeightOffset * 0.5, -13.0],
        },
        // 3: Balloons & Attachments
        3: { pos: [0, stageTop + 5.0, 5.4], target: [0, stageTop + 4.4, -12.2] },
        // 4: Stage Props
        4: { pos: [0, stageTop + 3.6, 4.2], target: [0, stageTop + 2.2, -9.2] },
        // 5: Guests & Seating (elevated floor plan overview)
        5: { pos: [13, 17, 23], target: [0, 1.5, 2] },
      };
      return {
        builderStep: clamped,
        cameraFocus: stepFocusMap[clamped],
        cameraVersion: s.cameraVersion + 1,
      };
    }),
  showSummaryModal: false,
  setShowSummaryModal: (showSummaryModal) => set({ showSummaryModal }),

  eventTitle: 'Golden Milestone 25th',
  setEventTitle: (eventTitle) => set({ eventTitle }),

  cameraPreset: 'hero',
  cameraVersion: 0,
  cameraFocus: null,
  setCameraPreset: (cameraPreset) =>
    set((s) => ({ cameraPreset, cameraFocus: null, cameraVersion: s.cameraVersion + 1 })),
  focusCamera: (pos, target) =>
    set((s) => ({ cameraFocus: { pos, target }, cameraVersion: s.cameraVersion + 1 })),
  venueEnvironment: 'indoor',
  setVenueEnvironment: (venueEnvironment) => set({ venueEnvironment }),
  timeOfDay: 'evening',
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),

  stageWidth: 16,
  stageDepth: 10,
  stageHeight: 1.5,
  stageFinish: 'black-carpet',
  stageLedEdge: true,
  stageLedColor: '#d4af37',
  setStage: (patch) => set((s) => ({ ...s, ...patch })),

  backdropType: 'ring',
  backdropSizeFt: 7,
  backdropFrameColor: '#d4af37',
  backdropPanelColor: '#121218',
  backdropAccentColor: '#e8d9c5',
  backdropInnerFill: false,
  ringDrapeEnabled: false,
  ringDrapeStyle: 'flowing',
  ringDrapeColor: '#0c5c39',
  fairyLightsEnabled: true,
  backCurtainType: 'pleated-sheer',
  backCurtainColor: '#ffffff',
  backCurtainAccentColor: '#d4af37',
  backCurtainHeight: 11,
  customPanels: [],
  selectedPanelId: null,
  selectPanel: (selectedPanelId) =>
    set((s) => {
      if (!selectedPanelId) return { selectedPanelId: null };
      const p = s.customPanels.find((cp) => cp.id === selectedPanelId);
      if (!p) return { selectedPanelId };
      return {
        selectedPanelId,
        cameraFocus: {
          pos: [p.x * 0.75, s.stageHeight + p.height * 0.55, 3.8],
          target: [p.x, s.stageHeight + p.height * 0.48, -10 - s.stageDepth / 2 + 1.8],
        },
        cameraVersion: s.cameraVersion + 1,
      };
    }),
  addCustomPanel: (kind) =>
    set((s) => {
      const base = PANEL_DEFAULTS[kind];
      const offsetX =
        s.customPanels.length === 0
          ? base.x
          : Number((((s.customPanels.length % 2 === 0 ? 1 : -1) * (1.8 + Math.floor(s.customPanels.length / 2) * 1.4))).toFixed(1));
      const newPanel: BackdropPanel = {
        ...base,
        id: `panel-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        x: offsetX,
      };
      return {
        customPanels: [...s.customPanels, newPanel],
        selectedPanelId: newPanel.id,
      };
    }),
  updateCustomPanel: (id, patch) =>
    set((s) => {
      const updated = s.customPanels.map((p) => (p.id === id ? { ...p, ...patch } : p));
      // If width changed (and user didn't manually override x/z), keep sequence neatly auto-aligned!
      const shouldRelayout =
        patch.width !== undefined && patch.x === undefined && patch.z === undefined;
      return {
        customPanels: shouldRelayout ? autoLayoutSequence(updated) : updated,
      };
    }),
  removeCustomPanel: (id) =>
    set((s) => {
      const remaining = s.customPanels.filter((p) => p.id !== id);
      return {
        customPanels: autoLayoutSequence(remaining),
        selectedPanelId: s.selectedPanelId === id ? remaining[0]?.id ?? null : s.selectedPanelId,
      };
    }),
  duplicateCustomPanel: (id) =>
    set((s) => {
      const found = s.customPanels.find((p) => p.id === id);
      if (!found || s.customPanels.length >= 5) return s;
      const copy: BackdropPanel = {
        ...found,
        id: `panel-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        label: `${found.label}`,
      };
      return {
        customPanels: autoLayoutSequence([...s.customPanels, copy]),
        selectedPanelId: copy.id,
      };
    }),
  clearCustomPanels: () => set({ customPanels: [], selectedPanelId: null }),
  setBackdropSequenceCount: (count) =>
    set((s) => {
      const clamped = Math.max(1, Math.min(5, count));
      const palette = ['#e8d5e5', '#f5c2b8', '#f3beca', '#d9e4d1', '#f5e1a4'];
      const next: BackdropPanel[] = [...s.customPanels];
      while (next.length < clamped) {
        const idx = next.length;
        const kind: ModularPanelKind =
          clamped === 3 && idx === 1 ? 'square-panel' : 'chiara-arch';
        const base = PANEL_DEFAULTS[kind];
        next.push({
          ...base,
          id: `seq-${Date.now()}-${idx}-${Math.floor(Math.random() * 999)}`,
          color: palette[idx % palette.length],
        });
      }
      const trimmed = next.slice(0, clamped);
      const mid = (trimmed.length - 1) / 2;
      const stepped = trimmed.map((p, i) => ({
        ...p,
        height: p.kind === 'ring' ? 6.5 : Number((8.0 - Math.abs(i - mid) * 0.55).toFixed(1)),
      }));
      const laid = autoLayoutSequence(stepped);
      return {
        backdropType: 'none',
        customPanels: laid,
        selectedPanelId: laid[Math.floor(laid.length / 2)]?.id ?? null,
      };
    }),
  setBackdropSequencePreset: (kinds) =>
    set(() => {
      const palette = ['#d8c4e8', '#f5e1c8', '#f3c6d3', '#d9e4d1', '#f5e1a4'];
      const mid = (kinds.length - 1) / 2;
      const created: BackdropPanel[] = kinds.map((kind, idx) => {
        const base = PANEL_DEFAULTS[kind];
        return {
          ...base,
          id: `seq-${Date.now()}-${idx}-${Math.floor(Math.random() * 999)}`,
          height: kind === 'ring' ? 6.6 : Number((8.0 - Math.abs(idx - mid) * 0.6).toFixed(1)),
          color:
            kind === 'ring' || kind === 'square-frame' || kind === 'shimmer-panel'
              ? '#d4af37'
              : palette[idx % palette.length],
        };
      });
      const laid = autoLayoutSequence(created);
      return {
        backdropType: 'none',
        customPanels: laid,
        selectedPanelId: laid[Math.floor(laid.length / 2)]?.id ?? null,
      };
    }),
  changeCustomPanelKind: (id, kind) =>
    set((s) => {
      const base = PANEL_DEFAULTS[kind];
      const updated = s.customPanels.map((p) =>
        p.id === id
          ? {
              ...p,
              kind,
              label: base.label,
              width: base.width,
              height: kind === 'ring' ? 6.5 : p.height,
              finish: base.finish,
              color:
                kind === 'ring' || kind === 'square-frame' || kind === 'shimmer-panel'
                  ? '#d4af37'
                  : p.color,
            }
          : p
      );
      return { customPanels: autoLayoutSequence(updated) };
    }),
  setBackdrop: (patch) => set((s) => ({ ...s, ...patch })),

  balloonsEnabled: true,
  balloonColorCount: 3,
  balloonColors: ['#141418', '#d4af37', '#f5e1a4', '#ffffff', '#b8860b'],
  balloonSlotTypes: ['pearl', 'chrome', 'pearl', 'confetti', 'foil-orb'],
  balloonFullness: 'lush',
  balloonFinish: 'mixed',
  balloonLayout: 'asymmetric-arch',
  balloonScale: 1,
  garlandStart: 0,
  garlandEnd: 1,
  garlandShift: 0,
  garlandSpread: 1,
  balloonSizeMix: 'organic',
  balloonClusters: [],
  balloonAttachments: ['stars-sparkles'],
  attachmentColor: '#d4af37',
  setBalloons: (patch) => set((s) => ({ ...s, ...patch })),
  toggleBalloonAttachment: (att) =>
    set((s) => ({
      balloonAttachments: s.balloonAttachments.includes(att)
        ? s.balloonAttachments.filter((a) => a !== att)
        : [...s.balloonAttachments, att],
    })),
  setBalloonColorAt: (index, hex) =>
    set((s) => {
      const next = [...s.balloonColors];
      next[index] = hex;
      return { balloonColors: next };
    }),
  setBalloonSlotTypeAt: (index, type) =>
    set((s) => {
      const next = [...s.balloonSlotTypes];
      next[index] = type;
      return { balloonSlotTypes: next };
    }),
  addBalloonCluster: (preset = 'floor-left') =>
    set((s) => {
      const cfg = {
        'floor-left': { label: 'Floor Left Cluster', x: -5.2, y: 1.1, size: 1.0 },
        'floor-right': { label: 'Floor Right Cluster', x: 5.2, y: 1.1, size: 1.0 },
        'top-corner': { label: 'Top Corner Pop', x: 3.8, y: Math.min(8.2, s.backdropSizeFt * 0.92), size: 0.95 },
        'center-pop': { label: 'Accent Cluster', x: 0, y: 1.1, size: 0.85 },
      }[preset];
      const newCluster: BalloonCluster = {
        id: `bcluster-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        label: cfg.label,
        x: cfg.x,
        y: cfg.y,
        size: cfg.size,
        colorIndex: -1,
      };
      return { balloonClusters: [...s.balloonClusters, newCluster] };
    }),
  updateBalloonCluster: (id, patch) =>
    set((s) => ({
      balloonClusters: s.balloonClusters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })),
  removeBalloonCluster: (id) =>
    set((s) => ({
      balloonClusters: s.balloonClusters.filter((c) => c.id !== id),
    })),
  resetGarlandShape: () =>
    set({
      garlandStart: 0,
      garlandEnd: 1,
      garlandShift: 0,
      garlandSpread: 1,
      balloonSizeMix: 'organic',
      balloonScale: 1,
    }),

  signItems: [
    {
      id: 'sign-1',
      style: 'neon',
      font: 'script',
      text: 'Happy Birthday',
      subtext: 'LUMOS',
      color: '#fff4d2',
      scale: 1,
      offsetX: 0,
      offsetY: 0.25,
    },
  ],
  selectedSignId: 'sign-1',
  addSignItem: (style) =>
    set((s) => {
      const idx = s.signItems.length;
      const newItem: SignItem = {
        id: `sign-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        style,
        font: style === 'neon' ? 'script' : 'editorial',
        text: style === 'neon' ? 'Happy Birthday' : 'LUMOS',
        subtext: style === 'vinyl-sticker' ? 'CELEBRATE' : '',
        color: style === 'neon' ? '#fff4d2' : '#d4af37',
        scale: style === 'vinyl-sticker' ? 0.85 : 1,
        offsetX: 0,
        offsetY: idx === 0 ? 0.25 : idx === 1 ? -1.1 : 1.35,
      };
      const next = [...s.signItems, newItem];
      return {
        signItems: next,
        selectedSignId: newItem.id,
        neonEnabled: true,
        neonText: next[0]?.text ?? '',
      };
    }),
  selectSignItem: (selectedSignId) => set({ selectedSignId }),
  updateSignItem: (id, patch) =>
    set((s) => {
      const next = s.signItems.map((item) => (item.id === id ? { ...item, ...patch } : item));
      const first = next[0];
      return {
        signItems: next,
        neonEnabled: next.length > 0,
        ...(first
          ? {
              signStyle: first.style,
              signFont: first.font,
              neonText: first.text,
              signSubtext: first.subtext,
              neonColor: first.color,
              neonScale: first.scale,
              neonOffsetX: first.offsetX,
              neonHeightOffset: first.offsetY,
            }
          : {}),
      };
    }),
  duplicateSignItem: (id) =>
    set((s) => {
      const found = s.signItems.find((item) => item.id === id);
      if (!found) return s;
      const copy: SignItem = {
        ...found,
        id: `sign-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        offsetY: Math.max(-2.4, Number((found.offsetY - 1.1).toFixed(1))),
      };
      return {
        signItems: [...s.signItems, copy],
        selectedSignId: copy.id,
        neonEnabled: true,
      };
    }),
  removeSignItem: (id) =>
    set((s) => {
      const next = s.signItems.filter((item) => item.id !== id);
      const first = next[0];
      return {
        signItems: next,
        selectedSignId: s.selectedSignId === id ? next[0]?.id ?? null : s.selectedSignId,
        neonEnabled: next.length > 0,
        ...(first ? { neonText: first.text } : { neonText: '' }),
      };
    }),

  neonEnabled: true,
  signStyle: 'neon',
  signFont: 'script',
  neonText: 'Happy Birthday',
  signSubtext: 'LUMOS',
  neonColor: '#fff4d2',
  plaqueBgColor: '#141418',
  neonScale: 1,
  neonOffsetX: 0,
  neonHeightOffset: 0.25,
  setNeon: (patch) =>
    set((s) => {
      const merged = { ...s, ...patch };
      // Also sync active primary signItem if edited via legacy setNeon
      if (s.signItems.length > 0) {
        const targetId = s.selectedSignId ?? s.signItems[0].id;
        merged.signItems = s.signItems.map((item) =>
          item.id === targetId
            ? {
                ...item,
                style: patch.signStyle ?? item.style,
                font: patch.signFont ?? item.font,
                text: patch.neonText ?? item.text,
                subtext: patch.signSubtext ?? item.subtext,
                color: patch.neonColor ?? item.color,
                scale: patch.neonScale ?? item.scale,
                offsetX: patch.neonOffsetX ?? item.offsetX,
                offsetY: patch.neonHeightOffset ?? item.offsetY,
              }
            : item
        );
      }
      return merged;
    }),

  props: INITIAL_PROPS,
  selectedPropId: null,
  selectProp: (selectedPropId) =>
    set((s) => {
      if (!selectedPropId) return { selectedPropId: null };
      const prop = s.props.find((p) => p.id === selectedPropId);
      if (!prop) return { selectedPropId };
      const worldZ = -10 + prop.z;
      const focusY = s.stageHeight + (prop.type === 'butterfly-wing' ? 2.6 : 1.8);
      return {
        selectedPropId,
        cameraFocus: {
          pos: [prop.x + (prop.x >= 0 ? 1.8 : -1.8), focusY + 1.6, worldZ + 7.2],
          target: [prop.x, focusY, worldZ],
        },
        cameraVersion: s.cameraVersion + 1,
      };
    }),
  addProp: (type) =>
    set((s) => {
      const base = PROP_DEFAULTS[type];
      const jitterX = Number(((Math.random() - 0.5) * 4).toFixed(1));
      const jitterZ = Number((1.0 + Math.random() * 1.6).toFixed(1));
      const newProp: StageProp = {
        ...base,
        id: `prop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        x: jitterX,
        z: jitterZ,
      };
      const worldZ = -10 + newProp.z;
      const focusY = s.stageHeight + (type === 'butterfly-wing' ? 2.6 : 1.8);
      return {
        props: [...s.props, newProp],
        selectedPropId: newProp.id,
        cameraFocus: {
          pos: [newProp.x + 1.5, focusY + 1.8, worldZ + 7.5],
          target: [newProp.x, focusY, worldZ],
        },
        cameraVersion: s.cameraVersion + 1,
      };
    }),
  updateProp: (id, patch) =>
    set((s) => ({
      props: s.props.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),
  removeProp: (id) =>
    set((s) => ({
      props: s.props.filter((p) => p.id !== id),
      selectedPropId: s.selectedPropId === id ? null : s.selectedPropId,
    })),
  duplicateProp: (id) =>
    set((s) => {
      const found = s.props.find((p) => p.id === id);
      if (!found) return s;
      const copy: StageProp = {
        ...found,
        id: `prop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        label: `${found.label} Copy`,
        x: Math.min(s.stageWidth / 2 - 1, Number((found.x + 1.4).toFixed(1))),
      };
      return {
        props: [...s.props, copy],
        selectedPropId: copy.id,
      };
    }),

  seatingEnabled: false,
  seatingGapFt: 12,
  guestCount: 60,
  tableStyle: 'round-8',
  layoutPattern: 'banquet-grid',
  linenColor: '#14141a',
  chairStyle: 'gold-chiavari',
  centerpieces: true,
  setSeating: (patch) => set((s) => ({ ...s, ...patch })),

  applyPreset: (presetId) =>
    set((s) => {
      const preset = EVENT_PRESETS.find((p) => p.id === presetId);
      if (!preset) return s;
      const fin = preset.patch.balloonFinish ?? 'mixed';
      const defaultSlotTypes: BalloonSlotType[] =
        fin === 'matte'
          ? ['matte', 'matte', 'matte', 'matte', 'matte']
          : fin === 'pearl'
          ? ['pearl', 'pearl', 'pearl', 'pearl', 'pearl']
          : fin === 'chrome'
          ? ['chrome', 'chrome', 'chrome', 'chrome', 'chrome']
          : ['matte', 'chrome', 'pearl', 'matte', 'pearl'];
      const p = preset.patch;
      const presetEnabled = p.neonEnabled ?? true;
      const presetSignItems: SignItem[] = presetEnabled
        ? [
            {
              id: `sign-${preset.id}-1`,
              style: p.signStyle ?? 'neon',
              font: p.signFont ?? 'script',
              text: p.neonText ?? 'Happy Birthday',
              subtext: p.signSubtext ?? '',
              color: p.neonColor ?? '#fff4d2',
              scale: p.neonScale ?? 1,
              offsetX: p.neonOffsetX ?? 0,
              offsetY: p.neonHeightOffset ?? 0.25,
            },
          ]
        : [];
      return {
        ...s,
        customPanels: [],
        neonOffsetX: 0,
        garlandStart: 0,
        garlandEnd: 1,
        garlandShift: 0,
        garlandSpread: 1,
        balloonSizeMix: 'organic',
        balloonClusters: [],
        balloonSlotTypes: defaultSlotTypes,
        ...preset.patch,
        signItems: presetSignItems,
        selectedSignId: presetSignItems[0]?.id ?? null,
        selectedPanelId: null,
        selectedPropId: null,
      };
    }),

  startFromScratch: () =>
    set((s) => ({
      ...s,
      eventTitle: 'Custom Event Design',
      studioMode: 'builder',
      builderStep: 0,
      venueEnvironment: 'indoor',
      timeOfDay: 'evening',
      stageWidth: 16,
      stageDepth: 10,
      stageHeight: 1.25,
      stageFinish: 'white-carpet',
      stageLedEdge: false,
      stageLedColor: '#d4af37',
      backdropType: 'none',
      customPanels: [],
      selectedPanelId: null,
      backdropSizeFt: 7,
      backdropFrameColor: '#d4af37',
      backdropPanelColor: '#f5f2eb',
      backdropAccentColor: '#e8dfd1',
      backdropInnerFill: false,
      ringDrapeEnabled: false,
      ringDrapeStyle: 'flowing',
      ringDrapeColor: '#0c5c39',
      backCurtainType: 'none',
      backCurtainColor: '#ffffff',
      backCurtainHeight: 11,
      fairyLightsEnabled: false,
      balloonsEnabled: false,
      balloonColorCount: 3,
      balloonColors: ['#141418', '#d4af37', '#ffffff', '#f5e1a4', '#cbd5e1'],
      balloonFullness: 'classic',
      balloonFinish: 'mixed',
      balloonSlotTypes: ['matte', 'chrome', 'pearl', 'confetti', 'foil-orb'],
      balloonLayout: 'asymmetric-arch',
      garlandStart: 0,
      garlandEnd: 1,
      garlandShift: 0,
      garlandSpread: 1,
      balloonSizeMix: 'organic',
      balloonClusters: [],
      balloonAttachments: [],
      neonEnabled: false,
      signItems: [],
      selectedSignId: null,
      signStyle: 'neon',
      signFont: 'script',
      neonText: 'Happy Birthday',
      signSubtext: '',
      neonColor: '#fff4d2',
      neonOffsetX: 0,
      props: [],
      selectedPropId: null,
      seatingEnabled: false,
      seatingGapFt: 12,
      guestCount: 40,
      tableStyle: 'round-8',
      layoutPattern: 'banquet-grid',
      linenColor: '#f5f2eb',
      chairStyle: 'gold-chiavari',
      centerpieces: true,
    })),
}));
