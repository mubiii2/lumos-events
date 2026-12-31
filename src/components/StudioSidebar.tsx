import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Maximize2,
  Circle,
  Type,
  Palette,
  Box,
  Users,
  Plus,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Wand2,
  Check,
  FileText,
  ImagePlus,
} from 'lucide-react';
import {
  useEventStore,
  EVENT_PRESETS,
  BackdropType,
  BackCurtainType,
  ModularPanelKind,
  PanelFinish,
  BalloonSlotType,
  BalloonSizeMix,
  BalloonFullness,
  BalloonLayout,
  BalloonAttachmentType,
  SignStyle,
  SignFont,
  StageFinish,
  PropType,
  PlinthStyle,
  TableStyle,
  LayoutPattern,
  ChairStyle,
} from '../store/useEventStore';
import { calculateSeatingMetrics } from '../scene/SeatingLayout3D';
import { SIGN_FONT_MAP } from '../scene/Signage3D';
import { analyzeReferencePhotoTo3D } from '../utils/photoTo3D';

const COLOR_SWATCHES = [
  { name: 'Obsidian', hex: '#141418' },
  { name: 'Gold', hex: '#d4af37' },
  { name: 'Champagne', hex: '#f5e1a4' },
  { name: 'Ivory', hex: '#ffffff' },
  { name: 'Blush', hex: '#f7b6d2' },
  { name: 'Rose Gold', hex: '#d89b8d' },
  { name: 'Lilac', hex: '#c8b6ff' },
  { name: 'Royal Purple', hex: '#7c3aed' },
  { name: 'Emerald', hex: '#157347' },
  { name: 'Sage / Olive', hex: '#4d7c0f' },
  { name: 'Mustard', hex: '#eab308' },
  { name: 'Terracotta', hex: '#9a3412' },
  { name: 'Sky Blue', hex: '#93c5fd' },
  { name: 'Midnight Navy', hex: '#0f172a' },
  { name: 'Crimson', hex: '#b91c1c' },
  { name: 'Silver', hex: '#cbd5e1' },
];

const CURATED_BALLOON_PALETTES: { name: string; count: number; colors: string[] }[] = [
  { name: 'Black & Gold', count: 3, colors: ['#141418', '#d4af37', '#f5e1a4', '#ffffff', '#b8860b'] },
  { name: 'Emerald & White', count: 3, colors: ['#157347', '#4aa96c', '#ffffff', '#d4af37', '#141418'] },
  { name: 'Pastel Dream', count: 4, colors: ['#f7b6d2', '#c8b6ff', '#fef08a', '#bae6fd', '#ffffff'] },
  { name: 'Jungle Safari', count: 4, colors: ['#4d7c0f', '#eab308', '#a16207', '#9a3412', '#facc15'] },
  { name: 'Baby Blue & Gold', count: 3, colors: ['#93c5fd', '#ffffff', '#d4af37', '#dbeafe', '#1e3a8a'] },
];

const STAGE_CARPET_OPTIONS: { id: StageFinish; label: string; dot: string }[] = [
  { id: 'red-carpet', label: 'Red Carpet', dot: '#a61c24' },
  { id: 'grass-carpet', label: 'Grass Turf', dot: '#2d6a2e' },
  { id: 'white-carpet', label: 'White Carpet', dot: '#f3f1ec' },
  { id: 'green-carpet', label: 'Emerald Carpet', dot: '#0f5c3a' },
  { id: 'black-carpet', label: 'Black Carpet', dot: '#16161c' },
  { id: 'champagne-carpet', label: 'Champagne', dot: '#dfd2ba' },
  { id: 'checkered-vinyl', label: 'Checkered Vinyl', dot: '#e5e0d5' },
  { id: 'glossy-black', label: 'Glossy Black', dot: '#0b0b10' },
  { id: 'glossy-white', label: 'Glossy White', dot: '#ffffff' },
  { id: 'warm-oak', label: 'Warm Oak', dot: '#7b5537' },
];

const NEON_COLORS = [
  { name: 'Warm White', hex: '#fff4d2' },
  { name: 'Warm Gold', hex: '#ffda79' },
  { name: 'Hot Pink', hex: '#ff6eb4' },
  { name: 'Electric Purple', hex: '#c084fc' },
  { name: 'Ice White', hex: '#f0f9ff' },
  { name: 'Cyan', hex: '#38bdf8' },
  { name: 'Emerald', hex: '#34d399' },
];

const BACKDROP_OPTIONS: { id: BackdropType; label: string; desc: string }[] = [
  { id: 'none', label: 'No Backdrop', desc: 'Open / custom only' },
  { id: 'ring', label: 'Circular Ring', desc: '6–10ft halo' },
  { id: 'double-ring', label: 'Double Ring', desc: 'Concentric gold' },
  { id: 'chiara-triple', label: 'Triple Arches', desc: '3 curved panels' },
  { id: 'arch-square-arch', label: 'Arch + Square', desc: 'Square in middle' },
  { id: 'wave-square', label: 'W-Arch + Square', desc: 'Wave-top combo' },
  { id: 'ring-shimmer', label: 'Ring + Shimmer', desc: 'Layered glam' },
  { id: 'sail-arch-combo', label: 'Sail + Arch', desc: 'Modern half-arch' },
  { id: 'square-frame', label: 'Square Frame', desc: 'Open metal frame' },
  { id: 'hex-arch', label: 'Hexagon Arch', desc: 'Geometric' },
  { id: 'shimmer-wall', label: 'Shimmer Wall', desc: 'Full sequin wall' },
  { id: 'drape-wall', label: 'Pleated Drapes', desc: 'Fabric wall' },
];

const MODULAR_PANEL_CATALOG: { kind: ModularPanelKind; label: string }[] = [
  { kind: 'chiara-arch', label: 'Arch' },
  { kind: 'square-panel', label: 'Square' },
  { kind: 'wave-arch', label: 'Wave' },
  { kind: 'half-arch', label: 'Half-Arch' },
  { kind: 'ring', label: 'Ring' },
  { kind: 'square-frame', label: 'Frame' },
  { kind: 'shimmer-panel', label: 'Shimmer' },
];

/** Crisp miniature SVG silhouette icons so clients immediately recognize every backdrop shape */
const BackdropMiniIcon: React.FC<{ id: BackdropType | ModularPanelKind }> = ({ id }) => {
  switch (id) {
    case 'ring':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <circle cx="18" cy="14" r="10.5" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
    case 'double-ring':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <circle cx="18" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="18" cy="14" r="7.5" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.65" />
        </svg>
      );
    case 'chiara-triple':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M5 25V12a5 5 0 0 1 10 0v13" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M21 25V13a5 5 0 0 1 10 0v12" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M12 25V9a6 6 0 0 1 12 0v16" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'arch-square-arch':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M4 25V13a4.5 4.5 0 0 1 9 0v12" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M23 25V13a4.5 4.5 0 0 1 9 0v12" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <rect x="12" y="5" width="12" height="20" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'wave-square':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M4 25V11c2-4 5-4 6-1c1-3 3-3 4 0" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M22 10c1-3 3-3 4 0c1-3 4-3 6 1v14" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <rect x="12" y="5" width="12" height="20" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'ring-shimmer':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <rect x="6" y="4" width="24" height="21" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 2" strokeOpacity="0.6" />
          <circle cx="18" cy="14.5" r="8.5" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'sail-arch-combo':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M4 25V15Q4 8 12 8v17" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M24 25V8Q32 8 32 15v10" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M12 25V9a6 6 0 0 1 12 0v16" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'square-frame':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <rect x="7" y="4" width="22" height="21" stroke="currentColor" strokeWidth="2.1" />
        </svg>
      );
    case 'square-panel':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <rect x="9" y="4" width="18" height="21" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'chiara-arch':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M10 25V12a8 8 0 0 1 16 0v13" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'wave-arch':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M9 25V11c2-6 7-6 9-1c2-5 7-5 9 1v14" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'half-arch':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <path d="M10 25V15Q10 5 26 5v20" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'hex-arch':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <polygon points="18,3 29,9.5 29,21.5 18,26 7,21.5 7,9.5" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'shimmer-wall':
    case 'shimmer-panel':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <rect x="6" y="4" width="24" height="21" stroke="currentColor" strokeWidth="1.6" />
          <path d="M14 4v21M22 4v21M6 11h24M6 18h24" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
        </svg>
      );
    case 'drape-wall':
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <line x1="5" y1="5" x2="31" y2="5" stroke="currentColor" strokeWidth="2" />
          <path d="M8 5v20M13 5v20M18 5v20M23 5v20M28 5v20" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 28" className="w-8 h-6 shrink-0" fill="none">
          <line x1="7" y1="22" x2="29" y2="22" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 3" />
        </svg>
      );
  }
};

const BALLOON_TYPE_OPTIONS: { id: BalloonSlotType; label: string; badge: string }[] = [
  { id: 'matte', label: 'Matte', badge: '●' },
  { id: 'pearl', label: 'Pearl', badge: '◐' },
  { id: 'chrome', label: 'Chrome', badge: '◈' },
  { id: 'transparent', label: 'Clear Bobo', badge: '○' },
  { id: 'confetti', label: 'Confetti', badge: '◌' },
  { id: 'foil-orb', label: '4D Foil Orb', badge: '◉' },
  { id: 'foil-star', label: 'Foil Star', badge: '★' },
  { id: 'foil-heart', label: 'Foil Heart', badge: '♥' },
];

const BACK_CURTAIN_OPTIONS: { id: BackCurtainType; label: string; desc: string }[] = [
  { id: 'none', label: 'No Curtain', desc: 'Open background' },
  { id: 'pleated-sheer', label: 'Pleated Sheer', desc: 'Airy soft voile' },
  { id: 'velvet-pleated', label: 'Velvet Drape', desc: 'Rich matte folds' },
  { id: 'satin-shimmer', label: 'Satin Shimmer', desc: 'Metallic sheen' },
];

type PropCatId = 'plinths-cake' | 'florals' | 'lighting' | 'kids' | 'seating';

const PROP_CATEGORIES: { id: PropCatId; label: string; emoji: string }[] = [
  { id: 'plinths-cake', label: 'Plinths & Cake', emoji: '🎂' },
  { id: 'florals', label: 'Florals', emoji: '🌸' },
  { id: 'lighting', label: 'Lighting & Candles', emoji: '🕯️' },
  { id: 'kids', label: 'Kids & Statement', emoji: '🧸' },
  { id: 'seating', label: 'Seating & Decor', emoji: '🛋️' },
];

const PROP_CATALOG: {
  type: PropType;
  label: string;
  desc: string;
  emoji: string;
  cat: PropCatId;
}[] = [
  // Plinths & Cake
  { type: 'plinth', label: 'Fluted Plinth', desc: 'Cylinder display stand', emoji: '🏛️', cat: 'plinths-cake' },
  { type: 'acrylic-plinth', label: 'Clear Acrylic Plinth', desc: 'Glass pedestal w/ roses', emoji: '🧊', cat: 'plinths-cake' },
  { type: 'cake', label: '3-Tier Cake', desc: 'Auto-stacks on plinths', emoji: '🎂', cat: 'plinths-cake' },
  { type: 'cake-stand', label: 'Dessert Stand', desc: 'Macarons & cupcakes', emoji: '🧁', cat: 'plinths-cake' },
  { type: 'dessert-cart', label: 'Candy / Dessert Cart', desc: 'Awning cart & jars', emoji: '🛒', cat: 'plinths-cake' },
  { type: 'champagne-tower', label: 'Champagne Tower', desc: 'Vintage coupe pyramid', emoji: '🥂', cat: 'plinths-cake' },

  // Florals
  { type: 'floral-urn', label: 'Floral Column Stand', desc: 'Tall gold rose stand', emoji: '💐', cat: 'florals' },
  { type: 'floral-meadow', label: 'Floor Floral Meadow', desc: 'Lush ground rose runner', emoji: '🌸', cat: 'florals' },
  { type: 'pampas-vase', label: 'Pampas Grass Urn', desc: 'Amphora & plumes', emoji: '🌾', cat: 'florals' },

  // Lighting & Candles
  { type: 'candle-cluster', label: 'Glass Pillar Candles', desc: '5 glowing hurricanes', emoji: '🕯️', cat: 'lighting' },
  { type: 'lantern-set', label: 'Gold Floor Lanterns', desc: 'Moroccan dome pair', emoji: '🏮', cat: 'lighting' },
  { type: 'crescent-lamp', label: 'Glowing Moon Lamp', desc: 'Crescent w/ star charms', emoji: '🌙', cat: 'lighting' },
  { type: 'spotlight', label: 'Floor Uplight', desc: 'Stage accent beam', emoji: '🔦', cat: 'lighting' },

  // Kids & Statement
  { type: 'marquee', label: 'Marquee Number', desc: '3D lit Edison letters', emoji: '✨', cat: 'kids' },
  { type: 'teddy-bear', label: 'Giant Plush Teddy', desc: 'Seated 1st-bday bear', emoji: '🧸', cat: 'kids' },
  { type: 'butterfly-wing', label: 'Butterfly Wing', desc: 'Laser-cut giant wing', emoji: '🦋', cat: 'kids' },

  // Seating & Decor
  { type: 'sofa', label: 'Velvet Loveseat', desc: 'Scallop tufted sofa', emoji: '🛋️', cat: 'seating' },
  { type: 'peacock-chair', label: 'Boho Peacock Chair', desc: 'Woven rattan throne', emoji: '🪑', cat: 'seating' },
  { type: 'welcome-easel', label: 'Welcome Sign Easel', desc: 'Gold A-frame & florals', emoji: '🖼️', cat: 'seating' },
  { type: 'gift-stack', label: 'Luxury Gift Boxes', desc: 'Ribbon & 3D satin bow', emoji: '🎁', cat: 'seating' },
];

const BUILDER_STEPS = [
  { label: 'Stage', title: 'Stage & Carpet', subtitle: 'Set stage dimensions & floor carpet', icon: <Maximize2 className="w-3.5 h-3.5" /> },
  { label: 'Backdrop', title: 'Backdrop & Curtain', subtitle: 'Choose main structure & back curtain', icon: <Circle className="w-3.5 h-3.5" /> },
  { label: 'Signage', title: 'Center Signage', subtitle: 'Neon boards, vinyl stickers & fonts', icon: <Type className="w-3.5 h-3.5" /> },
  { label: 'Balloons', title: 'Balloons & Accents', subtitle: 'Colors, garland shape & 3D stickers', icon: <Palette className="w-3.5 h-3.5" /> },
  { label: 'Props', title: 'Stage Props', subtitle: 'Plinths, cakes, marquees & florals', icon: <Box className="w-3.5 h-3.5" /> },
  { label: 'Seating', title: 'Guests & Seating', subtitle: 'Guest capacity & table arrangement', icon: <Users className="w-3.5 h-3.5" /> },
];

export const StudioSidebar: React.FC = () => {
  // Open by default on BOTH mobile (split-screen bottom half!) and desktop (left floating panel)
  const [collapsed, setCollapsed] = useState(false);
  const [themeFilter, setThemeFilter] = useState<'all' | 'kids' | 'milestone' | 'ceremony'>('all');
  const [backdropSubTab, setBackdropSubTab] = useState<'templates' | 'custom' | 'curtain'>('templates');
  const [balloonSubTab, setBalloonSubTab] = useState<'colors' | 'shape' | 'stickers'>('colors');
  const [propSubTab, setPropSubTab] = useState<'browse' | 'stage'>('browse');
  const [propCategory, setPropCategory] = useState<'all' | PropCatId>('all');
  const [propSearch, setPropSearch] = useState('');
  const [showFinePos, setShowFinePos] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoSummary, setPhotoSummary] = useState<string | null>(null);
  const [photoColors, setPhotoColors] = useState<string[]>([]);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzingPhoto(true);
    try {
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreview(previewUrl);
      const result = await analyzeReferencePhotoTo3D(file);
      useEventStore.setState((s) => ({
        ...s,
        ...result.patch,
        selectedPropId: null,
        selectedPanelId: null,
      }));
      setPhotoColors(result.extractedColors);
      setPhotoSummary(result.detectedSummary);
    } finally {
      setAnalyzingPhoto(false);
      e.target.value = '';
    }
  };

  const studioMode = useEventStore((s) => s.studioMode);
  const setStudioMode = useEventStore((s) => s.setStudioMode);
  const builderStep = useEventStore((s) => s.builderStep);
  const setBuilderStep = useEventStore((s) => s.setBuilderStep);
  const setShowSummaryModal = useEventStore((s) => s.setShowSummaryModal);
  const eventTitle = useEventStore((s) => s.eventTitle);

  // Stage
  const stageWidth = useEventStore((s) => s.stageWidth);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageFinish = useEventStore((s) => s.stageFinish);
  const stageLedEdge = useEventStore((s) => s.stageLedEdge);
  const stageLedColor = useEventStore((s) => s.stageLedColor);
  const setStage = useEventStore((s) => s.setStage);

  // Backdrop & Curtain
  const backdropType = useEventStore((s) => s.backdropType);
  const backdropSizeFt = useEventStore((s) => s.backdropSizeFt);
  const backdropFrameColor = useEventStore((s) => s.backdropFrameColor);
  const backdropPanelColor = useEventStore((s) => s.backdropPanelColor);
  const backdropAccentColor = useEventStore((s) => s.backdropAccentColor);
  const backdropInnerFill = useEventStore((s) => s.backdropInnerFill);
  const ringDrapeEnabled = useEventStore((s) => s.ringDrapeEnabled);
  const ringDrapeStyle = useEventStore((s) => s.ringDrapeStyle);
  const ringDrapeColor = useEventStore((s) => s.ringDrapeColor);
  const fairyLightsEnabled = useEventStore((s) => s.fairyLightsEnabled);
  const backCurtainType = useEventStore((s) => s.backCurtainType);
  const backCurtainColor = useEventStore((s) => s.backCurtainColor);
  const backCurtainHeight = useEventStore((s) => s.backCurtainHeight);
  const customPanels = useEventStore((s) => s.customPanels);
  const selectedPanelId = useEventStore((s) => s.selectedPanelId);
  const selectPanel = useEventStore((s) => s.selectPanel);
  const updateCustomPanel = useEventStore((s) => s.updateCustomPanel);
  const removeCustomPanel = useEventStore((s) => s.removeCustomPanel);
  const duplicateCustomPanel = useEventStore((s) => s.duplicateCustomPanel);
  const setBackdropSequenceCount = useEventStore((s) => s.setBackdropSequenceCount);
  const setBackdropSequencePreset = useEventStore((s) => s.setBackdropSequencePreset);
  const changeCustomPanelKind = useEventStore((s) => s.changeCustomPanelKind);
  const setBackdrop = useEventStore((s) => s.setBackdrop);

  // When entering Step 2 (Backdrop), automatically open the active mode tab
  useEffect(() => {
    if (studioMode === 'builder' && builderStep === 1) {
      if (customPanels.length > 0 && backdropType === 'none') {
        setBackdropSubTab('custom');
      } else if (backdropSubTab === 'custom' && customPanels.length === 0) {
        setBackdropSubTab('templates');
      }
    }
  }, [studioMode, builderStep]);

  // Signage (Unlimited Multi-Sign Layers)
  const signItems = useEventStore((s) => s.signItems);
  const selectedSignId = useEventStore((s) => s.selectedSignId);
  const addSignItem = useEventStore((s) => s.addSignItem);
  const selectSignItem = useEventStore((s) => s.selectSignItem);
  const updateSignItem = useEventStore((s) => s.updateSignItem);
  const duplicateSignItem = useEventStore((s) => s.duplicateSignItem);
  const removeSignItem = useEventStore((s) => s.removeSignItem);
  const activeSign =
    signItems.find((si) => si.id === selectedSignId) || signItems[0] || null;

  // Balloons
  const balloonsEnabled = useEventStore((s) => s.balloonsEnabled);
  const balloonColorCount = useEventStore((s) => s.balloonColorCount);
  const balloonColors = useEventStore((s) => s.balloonColors);
  const balloonSlotTypes = useEventStore((s) => s.balloonSlotTypes);
  const balloonFullness = useEventStore((s) => s.balloonFullness);
  const balloonLayout = useEventStore((s) => s.balloonLayout);
  const garlandStart = useEventStore((s) => s.garlandStart);
  const garlandEnd = useEventStore((s) => s.garlandEnd);
  const garlandShift = useEventStore((s) => s.garlandShift);
  const garlandSpread = useEventStore((s) => s.garlandSpread);
  const balloonSizeMix = useEventStore((s) => s.balloonSizeMix);
  const balloonClusters = useEventStore((s) => s.balloonClusters);
  const balloonAttachments = useEventStore((s) => s.balloonAttachments);
  const attachmentColor = useEventStore((s) => s.attachmentColor);
  const setBalloons = useEventStore((s) => s.setBalloons);
  const toggleBalloonAttachment = useEventStore((s) => s.toggleBalloonAttachment);
  const setBalloonColorAt = useEventStore((s) => s.setBalloonColorAt);
  const setBalloonSlotTypeAt = useEventStore((s) => s.setBalloonSlotTypeAt);
  const addBalloonCluster = useEventStore((s) => s.addBalloonCluster);
  const updateBalloonCluster = useEventStore((s) => s.updateBalloonCluster);
  const removeBalloonCluster = useEventStore((s) => s.removeBalloonCluster);
  const resetGarlandShape = useEventStore((s) => s.resetGarlandShape);

  // Props
  const props = useEventStore((s) => s.props);
  const selectedPropId = useEventStore((s) => s.selectedPropId);
  const selectProp = useEventStore((s) => s.selectProp);
  const addProp = useEventStore((s) => s.addProp);
  const updateProp = useEventStore((s) => s.updateProp);
  const removeProp = useEventStore((s) => s.removeProp);
  const duplicateProp = useEventStore((s) => s.duplicateProp);

  // Seating
  const seatingEnabled = useEventStore((s) => s.seatingEnabled);
  const seatingGapFt = useEventStore((s) => s.seatingGapFt);
  const guestCount = useEventStore((s) => s.guestCount);
  const tableStyle = useEventStore((s) => s.tableStyle);
  const layoutPattern = useEventStore((s) => s.layoutPattern);
  const linenColor = useEventStore((s) => s.linenColor);
  const chairStyle = useEventStore((s) => s.chairStyle);
  const centerpieces = useEventStore((s) => s.centerpieces);
  const setSeating = useEventStore((s) => s.setSeating);

  const applyPreset = useEventStore((s) => s.applyPreset);
  const startFromScratch = useEventStore((s) => s.startFromScratch);

  const selectedProp = props.find((p) => p.id === selectedPropId) || null;
  const selectedPanel = customPanels.find((p) => p.id === selectedPanelId) || null;

  // When a prop is clicked in 3D while on Step 5, jump straight to the On Stage editor tab
  useEffect(() => {
    if (studioMode === 'builder' && builderStep === 4 && selectedPropId) {
      setPropSubTab('stage');
    }
  }, [selectedPropId]);
  const filteredPresets = EVENT_PRESETS.filter((p) => {
    if (themeFilter === 'all') return true;
    const text = `${p.name} ${p.category}`.toLowerCase();
    if (themeFilter === 'kids') {
      return text.includes('1st') || text.includes('3rd') || text.includes('fairy') || text.includes('safari') || text.includes('mermaid') || text.includes('lavender');
    }
    if (themeFilter === 'ceremony') {
      return text.includes('bridal') || text.includes('baby') || text.includes('noolukettu');
    }
    return text.includes('25') || text.includes('70') || text.includes('vip') || text.includes('milestone') || text.includes('party');
  });
  const isThreeColorBackdrop =
    backdropType === 'chiara-triple' ||
    backdropType === 'arch-square-arch' ||
    backdropType === 'wave-square' ||
    backdropType === 'sail-arch-combo';
  const seatingMetrics = calculateSeatingMetrics(guestCount, tableStyle);
  const currentStep = BUILDER_STEPS[builderStep];

  return (
    <aside
      className={`z-30 transition-all duration-300 shrink-0 ${
        collapsed
          ? 'w-full lg:w-auto lg:fixed lg:top-20 lg:left-4 lg:pointer-events-none'
          : 'w-full h-[52dvh] lg:h-auto lg:fixed lg:top-20 lg:bottom-4 lg:left-4 lg:w-[372px]'
      }`}
    >
      {collapsed ? (
        <>
          {/* Mobile Collapsed Bottom Bar */}
          <button
            onClick={() => setCollapsed(false)}
            className="lg:hidden w-full py-3 px-4 bg-[#0c0c12] border-t border-[#d4af37]/35 text-[#f4df9e] flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
            <span>Open Customize Studio</span>
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          {/* Desktop Collapsed Pill */}
          <button
            onClick={() => setCollapsed(false)}
            className="hidden lg:inline-flex pointer-events-auto items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0c0c12]/90 backdrop-blur-xl border border-[#d4af37]/40 text-[#f4df9e] hover:bg-[#d4af37]/15 shadow-2xl cursor-pointer text-xs font-medium"
            title="Open Event Designer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Design Studio</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      ) : (
        <div className="w-full h-full flex flex-col rounded-t-2xl lg:rounded-2xl bg-[#0c0c12]/95 lg:bg-[#0c0c12]/90 backdrop-blur-2xl border-t lg:border border-[#d4af37]/30 lg:border-[#d4af37]/25 shadow-[0_-12px_40px_rgba(0,0,0,0.65)] lg:shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
          {/* Mobile Bottom-Sheet Collapse Handle */}
          <button
            onClick={() => setCollapsed(true)}
            className="lg:hidden w-full pt-2 pb-1 flex flex-col items-center justify-center gap-1 bg-black/20 hover:bg-white/5 cursor-pointer shrink-0"
            title="Minimize to Full 3D"
          >
            <span className="w-10 h-1 rounded-full bg-white/25" />
          </button>
          {/* ====================================================================
              MODE A: CLEAN HOME VIEW (Signature Themes + Build From Scratch)
             ==================================================================== */}
          {studioMode === 'home' ? (
            <>
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
                <div>
                  <h2 className="font-editorial text-xl text-[#f7e9c4] tracking-wide leading-none">
                    Design Your Event
                  </h2>
                  <p className="text-[11px] text-white/50 mt-1">
                    Pick a signature look or build from scratch
                  </p>
                </div>
                <button
                  onClick={() => setCollapsed(true)}
                  className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/8 transition cursor-pointer"
                  title="Hide Panel"
                >
                  <ChevronDown className="w-4 h-4 lg:hidden" />
                  <ChevronLeft className="w-4 h-4 hidden lg:block" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {/* Primary CTA: Build From Scratch (Start at 0) */}
                <button
                  onClick={startFromScratch}
                  className="w-full group p-4 rounded-2xl bg-gradient-to-br from-[#d4af37]/22 via-[#d4af37]/10 to-transparent border border-[#d4af37]/45 hover:border-[#f4df9e] text-left transition cursor-pointer shadow-[0_8px_28px_rgba(212,175,55,0.12)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#d4af37] text-[#09090d] flex items-center justify-center shrink-0">
                        <Wand2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#f8ecc8]">
                          Build From Scratch
                        </div>
                        <div className="text-[11px] text-white/60">
                          Start from 0 — stage size to seating, step by step
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#f4df9e] transition-transform group-hover:translate-x-1 shrink-0" />
                  </div>
                </button>

                {/* 100% Free On-Device Reference Photo -> 3D Matcher */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#d4af37]/45 transition space-y-2.5">
                  <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white/8 border border-white/12 text-[#f4df9e] flex items-center justify-center shrink-0">
                        <ImagePlus className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[#f5efe6]">
                          {analyzingPhoto ? 'Matching Photo in 3D…' : 'Match From Reference Photo'}
                        </div>
                        <div className="text-[10.5px] text-white/50">
                          100% Free · Auto-extracts colors, floor & mood
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/40 text-[10px] font-semibold text-[#f4df9e] shrink-0">
                      Upload
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {photoPreview && (
                    <div className="space-y-2.5 pt-2 border-t border-white/8">
                      <div className="flex items-center gap-3">
                        <img
                          src={photoPreview}
                          alt="Reference preview"
                          className="w-12 h-12 rounded-lg object-cover border border-white/15 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10.5px] text-[#f4df9e] font-medium truncate">
                            {photoSummary}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            {photoColors.map((hex, i) => (
                              <span
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-white/30"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                            <button
                              onClick={() => {
                                setBuilderStep(1);
                                setStudioMode('builder');
                              }}
                              className="ml-auto text-[10px] font-semibold text-[#f4df9e] hover:underline cursor-pointer"
                            >
                              Fine-tune →
                            </button>
                          </div>
                        </div>
                      </div>
                      {/* 1-tap Backdrop Shape Override (keeps extracted colors, carpet & lighting!) */}
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            ['Ring', () => setBackdrop({ backdropType: 'ring' })],
                            ['Triple Arch', () => setBackdrop({ backdropType: 'chiara-triple' })],
                            ['Arch·Sq·Arch', () => setBackdropSequencePreset(['chiara-arch', 'square-panel', 'chiara-arch'])],
                            ['Arch·Arch·Sq', () => setBackdropSequencePreset(['wave-arch', 'chiara-arch', 'square-panel'])],
                            ['Ring+Shimmer', () => setBackdrop({ backdropType: 'ring-shimmer' })],
                          ] as [string, () => void][]
                        ).map(([lbl, action]) => (
                          <button
                            key={lbl}
                            onClick={() => {
                              if (lbl === 'Ring' || lbl === 'Triple Arch' || lbl === 'Ring+Shimmer') {
                                useEventStore.setState({ customPanels: [] });
                              }
                              action();
                            }}
                            className="px-2 py-0.5 rounded-md bg-black/35 hover:bg-[#d4af37]/20 border border-white/10 text-[9.5px] text-white/75 cursor-pointer"
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Signature Themes Gallery with Clean Category Filters */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
                      Signature Themes
                    </span>
                    <span className="text-[10px] text-[#d4af37]/85">
                      {filteredPresets.length} {filteredPresets.length === 1 ? 'theme' : 'themes'}
                    </span>
                  </div>

                  {/* Quick Category Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {(
                      [
                        ['all', 'All'],
                        ['kids', 'Kids & 1st'],
                        ['milestone', 'Birthdays & VIP'],
                        ['ceremony', 'Bridal & Baby'],
                      ] as const
                    ).map(([id, lbl]) => (
                      <button
                        key={id}
                        onClick={() => setThemeFilter(id)}
                        className={`px-3 py-1 rounded-full text-[10.5px] font-medium border transition shrink-0 cursor-pointer ${
                          themeFilter === id
                            ? 'bg-[#d4af37] text-[#09090d] border-[#f4df9e] font-semibold'
                            : 'bg-white/[0.04] text-white/65 border-white/10 hover:text-white'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {filteredPresets.map((preset) => {
                      const isActive = eventTitle === preset.name;
                      const previewColors = (preset.patch.balloonColors || []).slice(
                        0,
                        preset.patch.balloonColorCount || 3
                      );
                      return (
                        <div
                          key={preset.id}
                          onClick={() => applyPreset(preset.id)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer ${
                            isActive
                              ? 'bg-[#d4af37]/12 border-[#d4af37]/55'
                              : 'bg-white/[0.025] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#f5efe6]">
                                  {preset.name}
                                </span>
                                {isActive && <Check className="w-3.5 h-3.5 text-[#f4df9e]" />}
                              </div>
                              <p className="text-[11px] text-white/50 mt-0.5 leading-snug">
                                {preset.tagline}
                              </p>
                            </div>
                            <span
                              className="text-[9.5px] px-2 py-0.5 rounded-full font-medium shrink-0"
                              style={{
                                backgroundColor: `${preset.accent}20`,
                                color: preset.accent,
                                border: `1px solid ${preset.accent}40`,
                              }}
                            >
                              {preset.category}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {previewColors.map((hex, i) => (
                                <span
                                  key={i}
                                  className="w-3.5 h-3.5 rounded-full border border-white/25"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                            {isActive && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setBuilderStep(0);
                                  setStudioMode('builder');
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#f4df9e] hover:underline cursor-pointer"
                              >
                                <span>Customize This</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Clean Footer CTA */}
              <div className="p-3.5 border-t border-white/8 bg-black/30">
                <button
                  onClick={() => {
                    setBuilderStep(0);
                    setStudioMode('builder');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#c89d2a] via-[#e9cc78] to-[#c89d2a] text-[#09090d] font-semibold text-xs tracking-wide flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer"
                >
                  <span>Customize Current Setup</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            /* ====================================================================
               MODE B: GUIDED 6-STEP BUILDER (Progressive Disclosure & Clean Flow)
               ==================================================================== */
            <>
              {/* Top Step Header */}
              <div className="px-4 py-3 border-b border-white/8 flex items-center justify-between gap-2">
                <button
                  onClick={() => setStudioMode('home')}
                  className="inline-flex items-center gap-1.5 text-[11px] text-white/60 hover:text-[#f4df9e] transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Themes</span>
                </button>
                <div className="text-center">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#d4af37] font-semibold">
                    Step {builderStep + 1} of {BUILDER_STEPS.length}
                  </div>
                  <div className="text-xs font-semibold text-[#f5efe6]">{currentStep.title}</div>
                </div>
                <button
                  onClick={() => setCollapsed(true)}
                  className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/8 transition cursor-pointer"
                  title="Collapse Panel"
                >
                  <ChevronDown className="w-4 h-4 lg:hidden" />
                  <ChevronLeft className="w-4 h-4 hidden lg:block" />
                </button>
              </div>

              {/* Clean 6-Step Interactive Stepper Bar */}
              <div className="grid grid-cols-6 gap-1 px-3 py-2 border-b border-white/8 bg-black/25">
                {BUILDER_STEPS.map((st, idx) => {
                  const active = builderStep === idx;
                  const done = idx < builderStep;
                  return (
                    <button
                      key={st.label}
                      onClick={() => setBuilderStep(idx)}
                      title={st.title}
                      className={`flex flex-col items-center gap-1 py-1.5 rounded-lg text-[9.5px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-[#d4af37]/20 text-[#f7e7b4] border border-[#d4af37]/50'
                          : done
                          ? 'text-[#d4af37]/80 hover:bg-white/5 border border-transparent'
                          : 'text-white/45 hover:text-white/80 hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      {st.icon}
                      <span className="truncate max-w-full">{st.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Step Content Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
                {/* ==================== STEP 1: STAGE & CARPET ==================== */}
                {builderStep === 0 && (
                  <div className="space-y-5">
                    {/* Quick Stage Size Presets (Hick's Law) */}
                    <div>
                      <span className="block text-white/80 font-medium mb-2">Stage Size Preset</span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Compact', sub: '12 × 8 ft', w: 12, d: 8, h: 1.0 },
                          { label: 'Standard', sub: '16 × 10 ft', w: 16, d: 10, h: 1.25 },
                          { label: 'Grand', sub: '22 × 12 ft', w: 22, d: 12, h: 1.5 },
                        ].map((sz) => {
                          const active = stageWidth === sz.w && stageDepth === sz.d;
                          return (
                            <button
                              key={sz.label}
                              onClick={() =>
                                setStage({ stageWidth: sz.w, stageDepth: sz.d, stageHeight: sz.h })
                              }
                              className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                                active
                                  ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                  : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.07]'
                              }`}
                            >
                              <div className="font-semibold text-[11px]">{sz.label}</div>
                              <div className="text-[10px] text-white/50 mt-0.5">{sz.sub}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Fine-tune Dimensions */}
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3.5">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-white/75">Width</span>
                          <span className="text-[#f4df9e] font-semibold">{stageWidth} ft</span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={32}
                          step={1}
                          value={stageWidth}
                          onChange={(e) => setStage({ stageWidth: Number(e.target.value) })}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-white/75">Depth</span>
                          <span className="text-[#f4df9e] font-semibold">{stageDepth} ft</span>
                        </div>
                        <input
                          type="range"
                          min={6}
                          max={20}
                          step={1}
                          value={stageDepth}
                          onChange={(e) => setStage({ stageDepth: Number(e.target.value) })}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-white/75">Height</span>
                          <span className="text-[#f4df9e] font-semibold">{stageHeight.toFixed(1)} ft</span>
                        </div>
                        <input
                          type="range"
                          min={0.5}
                          max={3.0}
                          step={0.25}
                          value={stageHeight}
                          onChange={(e) => setStage({ stageHeight: Number(e.target.value) })}
                          className="w-full"
                        />
                      </div>
                    </div>

                    {/* Stage Floor Carpet */}
                    <div>
                      <span className="block text-white/80 font-medium mb-2">Stage Floor Carpet</span>
                      <div className="grid grid-cols-2 gap-2">
                        {STAGE_CARPET_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setStage({ stageFinish: opt.id })}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left text-[11px] border transition cursor-pointer ${
                              stageFinish === opt.id
                                ? 'bg-[#d4af37]/20 border-[#d4af37]/65 text-[#f7e7b4]'
                                : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.07]'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                              style={{ backgroundColor: opt.dot }}
                            />
                            <span className="truncate">{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* LED Edge Glow */}
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-white/80 font-medium">Stage LED Edge Glow</span>
                        <button
                          onClick={() => setStage({ stageLedEdge: !stageLedEdge })}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                            stageLedEdge ? 'bg-[#d4af37] text-[#08080c]' : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {stageLedEdge ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      {stageLedEdge && (
                        <div className="flex flex-wrap gap-2">
                          {NEON_COLORS.map((c) => (
                            <button
                              key={c.hex}
                              onClick={() => setStage({ stageLedColor: c.hex })}
                              title={c.name}
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                stageLedColor === c.hex ? 'border-white scale-115' : 'border-white/20'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ==================== STEP 2: BACKDROP & CURTAIN (CLEAN 3-TAB SUB-SWITCHER) ==================== */}
                {builderStep === 1 && (
                  <div className="space-y-4">
                    {/* Clean 3-Mode Segmented Control: Templates | Custom Build | Back Curtain */}
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/45 border border-white/10">
                      {(
                        [
                          ['templates', 'Templates'],
                          ['custom', `Custom${customPanels.length ? ` (${customPanels.length})` : ''}`],
                          ['curtain', 'Curtain'],
                        ] as const
                      ).map(([tabId, lbl]) => {
                        const active = backdropSubTab === tabId;
                        return (
                          <button
                            key={tabId}
                            onClick={() => {
                              setBackdropSubTab(tabId);
                              if (tabId === 'custom' && customPanels.length === 0) {
                                setBackdropSequenceCount(3);
                              }
                            }}
                            className={`py-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                              active
                                ? 'bg-[#d4af37] text-[#08080c] shadow-sm'
                                : 'text-white/65 hover:text-white'
                            }`}
                          >
                            {lbl}
                          </button>
                        );
                      })}
                    </div>

                    {/* ---------- SUB-TAB A: READY-MADE BACKDROP TEMPLATES ---------- */}
                    {backdropSubTab === 'templates' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          {BACKDROP_OPTIONS.map((opt) => {
                            const active = backdropType === opt.id && customPanels.length === 0;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => {
                                  useEventStore.setState({ customPanels: [], selectedPanelId: null });
                                  setBackdrop({ backdropType: opt.id });
                                }}
                                className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left border transition cursor-pointer ${
                                  active
                                    ? 'bg-[#d4af37]/20 border-[#d4af37]/65 text-[#f7e7b4]'
                                    : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.07]'
                                }`}
                              >
                                <BackdropMiniIcon id={opt.id} />
                                <div className="min-w-0">
                                  <div className="font-semibold text-[11px] truncate">{opt.label}</div>
                                  <div className="text-[9.5px] text-white/45 truncate">{opt.desc}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {backdropType !== 'none' && customPanels.length === 0 && (
                          <>
                            <div>
                              <span className="block text-white/75 font-medium mb-2">Backdrop Size</span>
                              <div className="grid grid-cols-4 gap-2">
                                {[6, 7, 8, 10].map((ft) => (
                                  <button
                                    key={ft}
                                    onClick={() => setBackdrop({ backdropSizeFt: ft })}
                                    className={`py-2 rounded-xl font-semibold text-xs border transition cursor-pointer ${
                                      backdropSizeFt === ft
                                        ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e]'
                                        : 'bg-white/[0.03] text-white/75 border-white/10 hover:bg-white/[0.08]'
                                    }`}
                                  >
                                    {ft} ft
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                              <div className="space-y-1.5">
                                <span className="block text-[11px] text-white/75 font-medium">
                                  {isThreeColorBackdrop ? 'Left Panel Color' : 'Frame Color'}
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {COLOR_SWATCHES.slice(0, 12).map((sw) => (
                                    <button
                                      key={sw.hex}
                                      onClick={() => setBackdrop({ backdropFrameColor: sw.hex })}
                                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                        backdropFrameColor === sw.hex
                                          ? 'border-white scale-115'
                                          : 'border-white/20'
                                      }`}
                                      style={{ backgroundColor: sw.hex }}
                                    />
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] text-white/75 font-medium">
                                    {isThreeColorBackdrop ? 'Center Panel Color' : 'Panel / Sequin Color'}
                                  </span>
                                  {(backdropType === 'ring' ||
                                    backdropType === 'double-ring' ||
                                    backdropType === 'square-frame') && (
                                    <button
                                      onClick={() =>
                                        setBackdrop({ backdropInnerFill: !backdropInnerFill })
                                      }
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                                        backdropInnerFill
                                          ? 'bg-[#d4af37] text-[#08080c]'
                                          : 'bg-white/10 text-white/55'
                                      }`}
                                    >
                                      {backdropInnerFill ? 'Filled' : 'Open'}
                                    </button>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {COLOR_SWATCHES.slice(0, 14).map((sw) => (
                                    <button
                                      key={sw.hex}
                                      onClick={() => setBackdrop({ backdropPanelColor: sw.hex })}
                                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                        backdropPanelColor === sw.hex
                                          ? 'border-white scale-115'
                                          : 'border-white/20'
                                      }`}
                                      style={{ backgroundColor: sw.hex }}
                                    />
                                  ))}
                                </div>
                              </div>

                              {isThreeColorBackdrop && (
                                <div className="space-y-1.5">
                                  <span className="block text-[11px] text-white/75 font-medium">
                                    Right Panel Color
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {COLOR_SWATCHES.slice(0, 12).map((sw) => (
                                      <button
                                        key={sw.hex}
                                        onClick={() => setBackdrop({ backdropAccentColor: sw.hex })}
                                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                          backdropAccentColor === sw.hex
                                            ? 'border-white scale-115'
                                            : 'border-white/20'
                                        }`}
                                        style={{ backgroundColor: sw.hex }}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {(backdropType === 'ring' || backdropType === 'double-ring') && (
                              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-white/80 font-medium">Side Fabric Drape</span>
                                  <button
                                    onClick={() =>
                                      setBackdrop({ ringDrapeEnabled: !ringDrapeEnabled })
                                    }
                                    className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                                      ringDrapeEnabled
                                        ? 'bg-[#d4af37] text-[#08080c]'
                                        : 'bg-white/10 text-white/50'
                                    }`}
                                  >
                                    {ringDrapeEnabled ? 'ON' : 'OFF'}
                                  </button>
                                </div>
                                {ringDrapeEnabled && (
                                  <div className="space-y-2.5">
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <button
                                        onClick={() => setBackdrop({ ringDrapeStyle: 'flowing' })}
                                        className={`py-1.5 px-2 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                                          ringDrapeStyle === 'flowing'
                                            ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                            : 'bg-black/25 border-white/10 text-white/70'
                                        }`}
                                      >
                                        Free Flowing
                                      </button>
                                      <button
                                        onClick={() => setBackdrop({ ringDrapeStyle: 'clipped' })}
                                        className={`py-1.5 px-2 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                                          ringDrapeStyle === 'clipped'
                                            ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                            : 'bg-black/25 border-white/10 text-white/70'
                                        }`}
                                      >
                                        Clipped to Side
                                      </button>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {['#0c5c39', '#ffffff', '#f5b8d4', '#141418', '#991b1b', '#d4af37', '#1e3a8a'].map(
                                        (hex) => (
                                          <button
                                            key={hex}
                                            onClick={() => setBackdrop({ ringDrapeColor: hex })}
                                            className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                              ringDrapeColor === hex
                                                ? 'border-white scale-115'
                                                : 'border-white/25'
                                            }`}
                                            style={{ backgroundColor: hex }}
                                          />
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {/* ---------- SUB-TAB B: VISUAL CUSTOM ORDERED BUILDER (1–5 PIECES) ---------- */}
                    {backdropSubTab === 'custom' && (
                      <div className="space-y-4">
                        {/* 1. How Many Pieces */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-white/80 font-medium">How Many Pieces?</span>
                            <span className="text-[10px] text-white/45">Auto-spaced left to right</span>
                          </div>
                          <div className="grid grid-cols-5 gap-1.5">
                            {[1, 2, 3, 4, 5].map((n) => {
                              const active = backdropType === 'none' && customPanels.length === n;
                              return (
                                <button
                                  key={n}
                                  onClick={() => setBackdropSequenceCount(n)}
                                  className={`py-2 rounded-xl font-semibold text-xs border transition cursor-pointer ${
                                    active
                                      ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e]'
                                      : 'bg-white/[0.03] text-white/75 border-white/12 hover:bg-white/10'
                                  }`}
                                >
                                  {n}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Quick Order Presets */}
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              ['Arch · Square · Arch', ['chiara-arch', 'square-panel', 'chiara-arch']],
                              ['Arch · Ring · Arch', ['chiara-arch', 'ring', 'chiara-arch']],
                              ['Wave · Arch · Square', ['wave-arch', 'chiara-arch', 'square-panel']],
                              ['Arch · Shimmer · Arch', ['chiara-arch', 'shimmer-panel', 'chiara-arch']],
                            ] as [string, ModularPanelKind[]][]
                          ).map(([lbl, seq]) => (
                            <button
                              key={lbl}
                              onClick={() => setBackdropSequencePreset(seq)}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-[#d4af37]/20 border border-white/10 hover:border-[#d4af37]/45 text-[10px] text-white/80 cursor-pointer transition"
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>

                        {/* 2. Visual Left -> Right Stage Strip (Tap any slot to focus & edit!) */}
                        {customPanels.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="block text-[10.5px] text-white/60">
                              Tap a Piece to Edit (Left → Right)
                            </span>
                            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                              {customPanels.map((cp, idx) => {
                                const isSel = selectedPanelId === cp.id;
                                return (
                                  <button
                                    key={cp.id}
                                    onClick={() => selectPanel(cp.id)}
                                    className={`flex-1 min-w-[74px] p-2 rounded-xl border flex flex-col items-center gap-1 transition cursor-pointer ${
                                      isSel
                                        ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#f7e7b4]'
                                        : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1 text-[9.5px] font-bold">
                                      <span>#{idx + 1}</span>
                                      <span
                                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                                        style={{ backgroundColor: cp.color }}
                                      />
                                    </div>
                                    <BackdropMiniIcon id={cp.kind} />
                                    <span className="text-[9.5px] truncate max-w-full">
                                      {cp.kind === 'ring'
                                        ? `${cp.height.toFixed(0)}ft`
                                        : `${cp.width.toFixed(1)}×${cp.height.toFixed(0)}ft`}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* 3. Focused Single-Piece Editor */}
                        {selectedPanel && (
                          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#d4af37]/35 space-y-3.5">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#f7e7b4] text-xs">
                                Piece #{customPanels.findIndex((p) => p.id === selectedPanel.id) + 1} · {selectedPanel.label}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => duplicateCustomPanel(selectedPanel.id)}
                                  title="Duplicate Piece"
                                  className="p-1.5 rounded-lg bg-black/35 text-white/75 hover:text-[#f4df9e] cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => removeCustomPanel(selectedPanel.id)}
                                  title="Remove Piece"
                                  className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/35 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Visual Shape Picker (no clunky dropdown!) */}
                            <div>
                              <span className="block text-[10px] text-white/55 mb-1.5">Shape</span>
                              <div className="grid grid-cols-4 gap-1.5">
                                {MODULAR_PANEL_CATALOG.map((opt) => {
                                  const active = selectedPanel.kind === opt.kind;
                                  return (
                                    <button
                                      key={opt.kind}
                                      onClick={() => changeCustomPanelKind(selectedPanel.id, opt.kind)}
                                      className={`py-1.5 px-1 rounded-lg border flex flex-col items-center gap-0.5 text-[9.5px] transition cursor-pointer ${
                                        active
                                          ? 'bg-[#d4af37]/25 border-[#d4af37] text-[#f7e7b4] font-semibold'
                                          : 'bg-black/30 border-white/10 text-white/70 hover:bg-white/8'
                                      }`}
                                    >
                                      <BackdropMiniIcon id={opt.kind} />
                                      <span className="truncate max-w-full">{opt.label}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Size Sliders */}
                            <div className="grid grid-cols-2 gap-3">
                              {selectedPanel.kind !== 'ring' && (
                                <div>
                                  <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                    <span>Width</span>
                                    <span className="text-[#f4df9e]">{selectedPanel.width.toFixed(1)} ft</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={2}
                                    max={9}
                                    step={0.2}
                                    value={selectedPanel.width}
                                    onChange={(e) =>
                                      updateCustomPanel(selectedPanel.id, {
                                        width: Number(e.target.value),
                                      })
                                    }
                                    className="w-full"
                                  />
                                </div>
                              )}
                              <div>
                                <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                  <span>{selectedPanel.kind === 'ring' ? 'Ring Size' : 'Height'}</span>
                                  <span className="text-[#f4df9e]">{selectedPanel.height.toFixed(1)} ft</span>
                                </div>
                                <input
                                  type="range"
                                  min={4}
                                  max={10}
                                  step={0.2}
                                  value={selectedPanel.height}
                                  onChange={(e) =>
                                    updateCustomPanel(selectedPanel.id, {
                                      height: Number(e.target.value),
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>
                            </div>

                            {/* Surface Finish + Colors */}
                            <div className="grid grid-cols-3 gap-1.5">
                              {(
                                [
                                  ['matte', 'Smooth'],
                                  ['fluted', 'Fluted'],
                                  ['metallic', 'Metallic'],
                                ] as [PanelFinish, string][]
                              ).map(([fn, lbl]) => (
                                <button
                                  key={fn}
                                  onClick={() => updateCustomPanel(selectedPanel.id, { finish: fn })}
                                  className={`py-1.5 rounded-lg text-[10.5px] border cursor-pointer ${
                                    selectedPanel.finish === fn
                                      ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e] font-semibold'
                                      : 'bg-black/30 text-white/70 border-white/10'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {COLOR_SWATCHES.slice(0, 14).map((sw) => (
                                <button
                                  key={sw.hex}
                                  onClick={() => updateCustomPanel(selectedPanel.id, { color: sw.hex })}
                                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                                    selectedPanel.color === sw.hex
                                      ? 'border-white scale-115 ring-1 ring-[#d4af37]'
                                      : 'border-white/20'
                                  }`}
                                  style={{ backgroundColor: sw.hex }}
                                />
                              ))}
                            </div>

                            {/* Optional Fine Position (tucked cleanly out of the way!) */}
                            <div className="pt-1 border-t border-white/8">
                              <button
                                onClick={() => setShowFinePos((v) => !v)}
                                className="text-[10px] text-white/55 hover:text-[#f4df9e] cursor-pointer"
                              >
                                {showFinePos ? '▾ Hide Fine Position (X / Depth)' : '▸ Fine Position (X / Depth)'}
                              </button>
                              {showFinePos && (
                                <div className="grid grid-cols-2 gap-3 mt-2">
                                  <div>
                                    <div className="flex justify-between text-[10px] text-white/60 mb-0.5">
                                      <span>Left / Right</span>
                                      <span>{selectedPanel.x.toFixed(1)} ft</span>
                                    </div>
                                    <input
                                      type="range"
                                      min={-stageWidth / 2 + 1}
                                      max={stageWidth / 2 - 1}
                                      step={0.2}
                                      value={selectedPanel.x}
                                      onChange={(e) =>
                                        updateCustomPanel(selectedPanel.id, {
                                          x: Number(e.target.value),
                                        })
                                      }
                                      className="w-full"
                                    />
                                  </div>
                                  <div>
                                    <div className="flex justify-between text-[10px] text-white/60 mb-0.5">
                                      <span>Front / Back</span>
                                      <span>{selectedPanel.z.toFixed(2)} ft</span>
                                    </div>
                                    <input
                                      type="range"
                                      min={-0.6}
                                      max={0.6}
                                      step={0.05}
                                      value={selectedPanel.z}
                                      onChange={(e) =>
                                        updateCustomPanel(selectedPanel.id, {
                                          z: Number(e.target.value),
                                        })
                                      }
                                      className="w-full"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ---------- SUB-TAB C: STAGE BACK CURTAIN ---------- */}
                    {backdropSubTab === 'curtain' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          {BACK_CURTAIN_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              onClick={() => setBackdrop({ backCurtainType: opt.id })}
                              className={`p-3 rounded-xl text-left border transition cursor-pointer ${
                                backCurtainType === opt.id
                                  ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                  : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.07]'
                              }`}
                            >
                              <div className="font-semibold text-xs">{opt.label}</div>
                              <div className="text-[10px] text-white/45 mt-0.5">{opt.desc}</div>
                            </button>
                          ))}
                        </div>

                        {backCurtainType !== 'none' && (
                          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3.5">
                            <div>
                              <span className="block text-[11px] text-white/75 font-medium mb-2">
                                Curtain Color
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {COLOR_SWATCHES.slice(0, 14).map((sw) => (
                                  <button
                                    key={sw.hex}
                                    onClick={() => setBackdrop({ backCurtainColor: sw.hex })}
                                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                      backCurtainColor === sw.hex
                                        ? 'border-white scale-115 ring-1 ring-[#d4af37]'
                                        : 'border-white/20'
                                    }`}
                                    style={{ backgroundColor: sw.hex }}
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2.5 border-t border-white/8">
                              <div>
                                <div className="text-white/85 font-medium text-xs">LED Hang Lights</div>
                                <div className="text-[10px] text-white/45">
                                  Warm vertical fairy lights on curtain
                                </div>
                              </div>
                              <button
                                onClick={() =>
                                  setBackdrop({ fairyLightsEnabled: !fairyLightsEnabled })
                                }
                                className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                                  fairyLightsEnabled
                                    ? 'bg-[#d4af37] text-[#08080c]'
                                    : 'bg-white/10 text-white/50'
                                }`}
                              >
                                {fairyLightsEnabled ? 'ON' : 'OFF'}
                              </button>
                            </div>

                            <div>
                              <div className="flex justify-between text-[10.5px] text-white/65 mb-1">
                                <span>Curtain Height</span>
                                <span className="text-[#f4df9e] font-semibold">{backCurtainHeight} ft</span>
                              </div>
                              <input
                                type="range"
                                min={8}
                                max={14}
                                step={0.5}
                                value={backCurtainHeight}
                                onChange={(e) =>
                                  setBackdrop({ backCurtainHeight: Number(e.target.value) })
                                }
                                className="w-full"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== STEP 3: CENTER SIGNAGE (UNLIMITED MULTI-SIGN LAYERS) ==================== */}
                {builderStep === 2 && (
                  <div className="space-y-4">
                    {/* 1-Tap Add Buttons */}
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-white">Add Multiple Signs</div>
                          <div className="text-[10px] text-white/50">
                            Mix Neon Lights & Vinyl Stickers freely ({signItems.length} active)
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => addSignItem('neon')}
                          className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#d4af37]/18 hover:bg-[#d4af37]/28 border border-[#d4af37]/50 text-[#f7e7b4] text-[11px] font-semibold transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Neon Light</span>
                        </button>
                        <button
                          onClick={() => addSignItem('vinyl-sticker')}
                          className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white/90 text-[11px] font-semibold transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Vinyl Sticker</span>
                        </button>
                      </div>
                    </div>

                    {/* Active Sign Layers Strip */}
                    {signItems.length > 0 ? (
                      <div className="space-y-1.5">
                        <span className="block text-[10px] uppercase tracking-wider text-white/45 font-medium">
                          Your Signs (Tap to Edit)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {signItems.map((si, idx) => {
                            const isSel = activeSign?.id === si.id;
                            return (
                              <button
                                key={si.id}
                                onClick={() => selectSignItem(si.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] transition cursor-pointer ${
                                  isSel
                                    ? 'bg-[#d4af37]/22 border-[#d4af37]/70 text-[#f7e7b4] font-semibold'
                                    : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07]'
                                }`}
                              >
                                <span>{si.style === 'neon' ? '✨' : '🏷️'}</span>
                                <span className="max-w-[110px] truncate">
                                  {si.text.trim() || `Sign ${idx + 1}`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-dashed border-white/15 text-center text-[11px] text-white/50">
                        No signs added yet. Tap <strong>+ Neon Light</strong> or{' '}
                        <strong>+ Vinyl Sticker</strong> above!
                      </div>
                    )}

                    {/* Active Sign Editor */}
                    {activeSign && (
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#d4af37]/30 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#f7e7b4]">
                            Editing: {activeSign.style === 'neon' ? 'Neon Hanging' : 'Vinyl Sticker'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => duplicateSignItem(activeSign.id)}
                              title="Duplicate Sign"
                              className="p-1.5 rounded-lg bg-black/35 text-white/75 hover:text-[#f4df9e] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeSignItem(activeSign.id)}
                              title="Delete Sign"
                              className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/35 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Switch style of this sign */}
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              ['neon', '✨ Neon Hanging'],
                              ['vinyl-sticker', '🏷️ Vinyl Sticker'],
                            ] as [SignStyle, string][]
                          ).map(([st, lbl]) => (
                            <button
                              key={st}
                              onClick={() => updateSignItem(activeSign.id, { style: st })}
                              className={`py-1.5 px-2.5 rounded-xl text-[11px] font-medium border cursor-pointer transition ${
                                activeSign.style === st
                                  ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                  : 'bg-black/25 border-white/10 text-white/70 hover:bg-white/[0.07]'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>

                        {/* Text Inputs + Quick Phrases */}
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={activeSign.text}
                            maxLength={24}
                            onChange={(e) => updateSignItem(activeSign.id, { text: e.target.value })}
                            placeholder="Main text (e.g. Happy Birthday)"
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#d4af37] outline-none"
                          />
                          {activeSign.style === 'vinyl-sticker' && (
                            <input
                              type="text"
                              value={activeSign.subtext}
                              maxLength={18}
                              onChange={(e) =>
                                updateSignItem(activeSign.id, { subtext: e.target.value })
                              }
                              placeholder="Second line (e.g. LUMOS, TURNS ONE)"
                              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#d4af37] outline-none"
                            />
                          )}
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {[
                              'Happy Birthday',
                              'Bride to Be',
                              'Mom to Be',
                              'Oh Baby',
                              "Let's Party",
                              'Happy Anniversary',
                              'Better Together',
                              'Cheers',
                            ].map((txt) => (
                              <button
                                key={txt}
                                onClick={() => updateSignItem(activeSign.id, { text: txt })}
                                className="px-2 py-1 rounded-lg bg-white/5 hover:bg-[#d4af37]/20 text-[10px] text-white/75 cursor-pointer"
                              >
                                {txt}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Font Style */}
                        <div>
                          <span className="block text-[10.5px] text-white/70 font-medium mb-1.5">
                            Font Style (Cursive & Non-Cursive)
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(Object.keys(SIGN_FONT_MAP) as SignFont[]).map((fKey) => {
                              const fInfo = SIGN_FONT_MAP[fKey];
                              const active = activeSign.font === fKey;
                              return (
                                <button
                                  key={fKey}
                                  onClick={() => updateSignItem(activeSign.id, { font: fKey })}
                                  className={`py-1.5 px-2.5 rounded-xl border text-left transition cursor-pointer ${
                                    active
                                      ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                      : 'bg-black/25 border-white/10 text-white/75 hover:bg-white/[0.07]'
                                  }`}
                                >
                                  <div
                                    className="text-sm leading-tight truncate"
                                    style={{ fontFamily: fInfo.cssFamily }}
                                  >
                                    {fInfo.label}
                                  </div>
                                  <div className="text-[9px] text-white/40 mt-0.5">
                                    {fInfo.isCursive ? 'Cursive' : 'Non-Cursive'}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Color + Size + Position */}
                        <div className="space-y-2.5 pt-1">
                          <div>
                            <span className="block text-[10.5px] text-white/65 mb-1.5">
                              {activeSign.style === 'vinyl-sticker' ? 'Sticker Color' : 'Neon Glow Color'}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                ...NEON_COLORS,
                                { name: 'Black', hex: '#141418' },
                                { name: 'Gold', hex: '#d4af37' },
                                { name: 'Plum', hex: '#5b3a6e' },
                              ].map((c) => (
                                <button
                                  key={c.hex}
                                  onClick={() => updateSignItem(activeSign.id, { color: c.hex })}
                                  title={c.name}
                                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                    activeSign.color === c.hex ? 'border-white scale-115' : 'border-white/20'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10.5px] text-white/65 font-medium">
                              Position & Size (Clipped to Backdrop)
                            </span>
                            {(activeSign.offsetX !== 0 || activeSign.offsetY !== 0.25) && (
                              <button
                                onClick={() =>
                                  updateSignItem(activeSign.id, { offsetX: 0, offsetY: 0.25 })
                                }
                                className="text-[10px] text-[#f4df9e] hover:underline cursor-pointer"
                              >
                                Center
                              </button>
                            )}
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] text-white/60 mb-1">
                              <span>Size</span>
                              <span>{Math.round(activeSign.scale * 100)}%</span>
                            </div>
                            <input
                              type="range"
                              min={0.45}
                              max={1.5}
                              step={0.05}
                              value={activeSign.scale}
                              onChange={(e) =>
                                updateSignItem(activeSign.id, { scale: Number(e.target.value) })
                              }
                              className="w-full"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex justify-between text-[10px] text-white/60 mb-1">
                                <span>Position X</span>
                                <span>{activeSign.offsetX.toFixed(1)} ft</span>
                              </div>
                              <input
                                type="range"
                                min={-5.5}
                                max={5.5}
                                step={0.1}
                                value={activeSign.offsetX}
                                onChange={(e) =>
                                  updateSignItem(activeSign.id, { offsetX: Number(e.target.value) })
                                }
                                className="w-full"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between text-[10px] text-white/60 mb-1">
                                <span>Position Y</span>
                                <span>{activeSign.offsetY.toFixed(1)} ft</span>
                              </div>
                              <input
                                type="range"
                                min={-2.5}
                                max={2.8}
                                step={0.1}
                                value={activeSign.offsetY}
                                onChange={(e) =>
                                  updateSignItem(activeSign.id, { offsetY: Number(e.target.value) })
                                }
                                className="w-full"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== STEP 4: BALLOONS & ATTACHMENTS ==================== */}
                {builderStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/10">
                      <div>
                        <div className="font-semibold text-white">Organic Balloon Garland</div>
                        <div className="text-[10px] text-white/50">
                          Per-color types, foil, clear & custom shape
                        </div>
                      </div>
                      <button
                        onClick={() => setBalloons({ balloonsEnabled: !balloonsEnabled })}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                          balloonsEnabled ? 'bg-[#d4af37] text-[#08080c]' : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {balloonsEnabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    {balloonsEnabled && (
                      <>
                        {/* Clean 3-Tab Sub-Switcher */}
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                          {(
                            [
                              ['colors', 'Colors & Types'],
                              ['shape', `Shape & Custom${balloonClusters.length ? ` (${balloonClusters.length})` : ''}`],
                              ['stickers', `3D Stickers${balloonAttachments.length ? ` (${balloonAttachments.length})` : ''}`],
                            ] as const
                          ).map(([tabId, label]) => (
                            <button
                              key={tabId}
                              onClick={() => setBalloonSubTab(tabId)}
                              className={`py-2 px-1.5 rounded-lg text-[10.5px] font-semibold transition cursor-pointer truncate ${
                                balloonSubTab === tabId
                                  ? 'bg-[#d4af37] text-[#08080c] shadow'
                                  : 'text-white/65 hover:text-white'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {/* TAB 1: COLORS & PER-COLOR BALLOON TYPES */}
                        {balloonSubTab === 'colors' && (
                          <div className="space-y-3.5">
                            <div>
                              <span className="block text-white/80 font-medium mb-1.5">
                                How Many Balloon Colors?
                              </span>
                              <div className="grid grid-cols-5 gap-1.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <button
                                    key={n}
                                    onClick={() => setBalloons({ balloonColorCount: n })}
                                    className={`py-2 rounded-xl font-semibold text-xs border transition cursor-pointer ${
                                      balloonColorCount === n
                                        ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e]'
                                        : 'bg-white/[0.03] text-white/75 border-white/10 hover:bg-white/[0.08]'
                                    }`}
                                  >
                                    {n}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Individual Color + Type Cards */}
                            <div className="space-y-2.5">
                              {Array.from({ length: balloonColorCount }).map((_, idx) => {
                                const currentHex = balloonColors[idx] || '#d4af37';
                                const currentType: BalloonSlotType = balloonSlotTypes[idx] || 'matte';
                                return (
                                  <div
                                    key={idx}
                                    className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5"
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="w-4 h-4 rounded-full border border-white/40"
                                          style={{
                                            backgroundColor:
                                              currentType === 'transparent' || currentType === 'confetti'
                                                ? 'rgba(255,255,255,0.2)'
                                                : currentHex,
                                          }}
                                        />
                                        <span className="text-[11px] font-semibold text-white/90">
                                          Color {idx + 1}
                                        </span>
                                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-[#d4af37]/15 text-[#f4df9e] capitalize">
                                          {BALLOON_TYPE_OPTIONS.find((o) => o.id === currentType)?.label}
                                        </span>
                                      </div>
                                      <label className="text-[10px] text-[#f4df9e] cursor-pointer flex items-center gap-1">
                                        <span>Custom</span>
                                        <input
                                          type="color"
                                          value={currentHex}
                                          onChange={(e) => setBalloonColorAt(idx, e.target.value)}
                                          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                                        />
                                      </label>
                                    </div>

                                    {/* Color Swatches */}
                                    <div className="flex flex-wrap gap-1.5">
                                      {COLOR_SWATCHES.slice(0, 12).map((sw) => (
                                        <button
                                          key={sw.hex}
                                          onClick={() => setBalloonColorAt(idx, sw.hex)}
                                          className={`w-5 h-5 rounded-full border cursor-pointer ${
                                            currentHex.toLowerCase() === sw.hex.toLowerCase()
                                              ? 'border-white scale-115 ring-1 ring-[#d4af37]'
                                              : 'border-white/20'
                                          }`}
                                          style={{ backgroundColor: sw.hex }}
                                        />
                                      ))}
                                    </div>

                                    {/* Per-Color Balloon Type Picker */}
                                    <div>
                                      <span className="block text-[9.5px] text-white/45 mb-1">
                                        Balloon Type for Color {idx + 1}
                                      </span>
                                      <div className="grid grid-cols-4 gap-1">
                                        {BALLOON_TYPE_OPTIONS.map((opt) => {
                                          const active = currentType === opt.id;
                                          return (
                                            <button
                                              key={opt.id}
                                              onClick={() => setBalloonSlotTypeAt(idx, opt.id)}
                                              className={`py-1 px-1 rounded-lg text-[9.5px] font-medium border transition cursor-pointer truncate ${
                                                active
                                                  ? 'bg-[#d4af37]/22 border-[#d4af37]/65 text-[#f7e7b4]'
                                                  : 'bg-black/25 border-white/10 text-white/65 hover:bg-white/[0.07]'
                                              }`}
                                              title={opt.label}
                                            >
                                              {opt.badge} {opt.label}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Quick Combos */}
                            <div>
                              <span className="block text-[10px] text-white/50 mb-1.5">
                                Quick Color Combos
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {CURATED_BALLOON_PALETTES.map((pal) => (
                                  <button
                                    key={pal.name}
                                    onClick={() =>
                                      setBalloons({
                                        balloonColorCount: pal.count,
                                        balloonColors: pal.colors,
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#d4af37]/15 border border-white/10 text-[10px] text-white/80 cursor-pointer"
                                  >
                                    <span className="flex -space-x-1">
                                      {pal.colors.slice(0, pal.count).map((c, i) => (
                                        <span
                                          key={i}
                                          className="w-2.5 h-2.5 rounded-full border border-black/50"
                                          style={{ backgroundColor: c }}
                                        />
                                      ))}
                                    </span>
                                    <span>{pal.name}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* TAB 2: GARLAND SHAPE, CUSTOM FREEDOM & FLOATING CLUSTERS */}
                        {balloonSubTab === 'shape' && (
                          <div className="space-y-4">
                            <div>
                              <span className="block text-white/80 font-medium mb-2">Base Garland Shape</span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {(
                                  [
                                    ['asymmetric-arch', 'Asymmetric Sweep'],
                                    [
                                      'full-360',
                                      backdropType === 'ring' || backdropType === 'double-ring'
                                        ? 'Full 360° Ring'
                                        : backdropType === 'hex-arch'
                                        ? 'Full 360° Hexagon'
                                        : 'Full Frame Wrap',
                                    ],
                                    ['full-arch', 'Full Framing Arch'],
                                    ['crescent-half', 'Half-Moon Crescent'],
                                    [
                                      'top-crown',
                                      backdropType === 'ring' ||
                                      backdropType === 'double-ring' ||
                                      backdropType === 'chiara-triple' ||
                                      backdropType === 'hex-arch'
                                        ? 'Curved Top Crown'
                                        : 'Top Header Cloud',
                                    ],
                                    ['opposite-clusters', 'Diagonal Clusters'],
                                    ['left-cascade', 'Left Cascade'],
                                    ['right-cascade', 'Right Cascade'],
                                    ['double-pillars', 'Twin Pillars'],
                                  ] as [BalloonLayout, string][]
                                ).map(([id, label]) => (
                                  <button
                                    key={id}
                                    onClick={() => setBalloons({ balloonLayout: id })}
                                    className={`py-2 px-2.5 rounded-xl text-[11px] font-medium border transition cursor-pointer ${
                                      balloonLayout === id
                                        ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                        : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07]'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Fullness + Size Mix */}
                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <span className="block text-[10.5px] text-white/70 font-medium mb-1.5">
                                  Fullness
                                </span>
                                <div className="grid grid-cols-2 gap-1">
                                  {(
                                    [
                                      ['minimal', 'Minimal'],
                                      ['classic', 'Classic'],
                                      ['lush', 'Lush'],
                                      ['grand', 'Grand'],
                                    ] as [BalloonFullness, string][]
                                  ).map(([id, lbl]) => (
                                    <button
                                      key={id}
                                      onClick={() => setBalloons({ balloonFullness: id })}
                                      className={`py-1.5 rounded-lg text-[10px] border cursor-pointer ${
                                        balloonFullness === id
                                          ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                          : 'bg-white/[0.03] border-white/10 text-white/70'
                                      }`}
                                    >
                                      {lbl}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <span className="block text-[10.5px] text-white/70 font-medium mb-1.5">
                                  Balloon Size Style
                                </span>
                                <div className="grid grid-cols-1 gap-1">
                                  {(
                                    [
                                      ['uniform', 'Neat & Uniform'],
                                      ['organic', 'Organic Mix'],
                                      ['jumbo', 'Jumbo Statement'],
                                    ] as [BalloonSizeMix, string][]
                                  ).map(([id, lbl]) => (
                                    <button
                                      key={id}
                                      onClick={() => setBalloons({ balloonSizeMix: id })}
                                      className={`py-1 rounded-lg text-[10px] border cursor-pointer ${
                                        balloonSizeMix === id
                                          ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                          : 'bg-white/[0.03] border-white/10 text-white/70'
                                      }`}
                                    >
                                      {lbl}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Easy Custom Garland Sculpting Sliders */}
                            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#d4af37]/25 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-[#f4df9e]">
                                  Freely Sculpt Garland
                                </span>
                                {(garlandStart !== 0 ||
                                  garlandEnd !== 1 ||
                                  garlandShift !== 0 ||
                                  garlandSpread !== 1) && (
                                  <button
                                    onClick={resetGarlandShape}
                                    className="text-[10px] text-[#f4df9e] hover:underline cursor-pointer"
                                  >
                                    Reset
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                    <span>Start Trim</span>
                                    <span>{Math.round(garlandStart * 100)}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={0.75}
                                    step={0.05}
                                    value={garlandStart}
                                    onChange={(e) => {
                                      const v = Number(e.target.value);
                                      setBalloons({
                                        garlandStart: v,
                                        garlandEnd: Math.max(garlandEnd, v + 0.2),
                                      });
                                    }}
                                    className="w-full"
                                  />
                                </div>
                                <div>
                                  <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                    <span>End Trim</span>
                                    <span>{Math.round(garlandEnd * 100)}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0.25}
                                    max={1}
                                    step={0.05}
                                    value={garlandEnd}
                                    onChange={(e) => {
                                      const v = Number(e.target.value);
                                      setBalloons({
                                        garlandEnd: v,
                                        garlandStart: Math.min(garlandStart, v - 0.2),
                                      });
                                    }}
                                    className="w-full"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                    <span>Slide / Rotate</span>
                                    <span>{Math.round(garlandShift * 100)}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={-0.45}
                                    max={0.45}
                                    step={0.05}
                                    value={garlandShift}
                                    onChange={(e) => setBalloons({ garlandShift: Number(e.target.value) })}
                                    className="w-full"
                                  />
                                </div>
                                <div>
                                  <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                    <span>Thickness</span>
                                    <span>{Math.round(garlandSpread * 100)}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0.65}
                                    max={1.55}
                                    step={0.05}
                                    value={garlandSpread}
                                    onChange={(e) => setBalloons({ garlandSpread: Number(e.target.value) })}
                                    className="w-full"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Extra Custom Floating Clusters */}
                            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                              <div>
                                <div className="text-[11px] font-semibold text-white/90">
                                  Add Extra Balloon Clusters Anywhere
                                </div>
                                <div className="text-[10px] text-white/45">
                                  Tap to drop extra floor or corner clusters & move freely
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                {(
                                  [
                                    ['floor-left', '+ Floor Left'],
                                    ['floor-right', '+ Floor Right'],
                                    ['top-corner', '+ Top Corner'],
                                    ['center-pop', '+ Center Accent'],
                                  ] as const
                                ).map(([preset, label]) => (
                                  <button
                                    key={preset}
                                    onClick={() => addBalloonCluster(preset)}
                                    className="py-1.5 px-2 rounded-lg bg-white/[0.05] hover:bg-[#d4af37]/20 border border-white/10 hover:border-[#d4af37]/45 text-[10.5px] font-medium text-white/85 cursor-pointer"
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>

                              {balloonClusters.length > 0 && (
                                <div className="space-y-2 pt-1">
                                  {balloonClusters.map((cl, ci) => (
                                    <div
                                      key={cl.id}
                                      className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10.5px] font-semibold text-[#f4df9e]">
                                          #{ci + 1} {cl.label}
                                        </span>
                                        <button
                                          onClick={() => removeBalloonCluster(cl.id)}
                                          className="p-1 rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/35 cursor-pointer"
                                          title="Remove Cluster"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                      <div className="grid grid-cols-3 gap-2">
                                        <div>
                                          <div className="flex justify-between text-[9.5px] text-white/55 mb-0.5">
                                            <span>Left/Right</span>
                                            <span>{cl.x.toFixed(1)}</span>
                                          </div>
                                          <input
                                            type="range"
                                            min={-7.5}
                                            max={7.5}
                                            step={0.2}
                                            value={cl.x}
                                            onChange={(e) =>
                                              updateBalloonCluster(cl.id, { x: Number(e.target.value) })
                                            }
                                            className="w-full"
                                          />
                                        </div>
                                        <div>
                                          <div className="flex justify-between text-[9.5px] text-white/55 mb-0.5">
                                            <span>Height</span>
                                            <span>{cl.y.toFixed(1)}</span>
                                          </div>
                                          <input
                                            type="range"
                                            min={0.7}
                                            max={8.5}
                                            step={0.2}
                                            value={cl.y}
                                            onChange={(e) =>
                                              updateBalloonCluster(cl.id, { y: Number(e.target.value) })
                                            }
                                            className="w-full"
                                          />
                                        </div>
                                        <div>
                                          <div className="flex justify-between text-[9.5px] text-white/55 mb-0.5">
                                            <span>Size</span>
                                            <span>{Math.round(cl.size * 100)}%</span>
                                          </div>
                                          <input
                                            type="range"
                                            min={0.6}
                                            max={1.5}
                                            step={0.1}
                                            value={cl.size}
                                            onChange={(e) =>
                                              updateBalloonCluster(cl.id, { size: Number(e.target.value) })
                                            }
                                            className="w-full"
                                          />
                                        </div>
                                      </div>
                                      {/* Color slot selector for this cluster */}
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() => updateBalloonCluster(cl.id, { colorIndex: -1 })}
                                          className={`px-2 py-0.5 rounded-md text-[9.5px] border cursor-pointer ${
                                            cl.colorIndex === -1
                                              ? 'bg-[#d4af37]/25 border-[#d4af37]/60 text-[#f7e7b4]'
                                              : 'bg-white/5 border-white/10 text-white/60'
                                          }`}
                                        >
                                          Mix All
                                        </button>
                                        {Array.from({ length: balloonColorCount }).map((_, sIdx) => (
                                          <button
                                            key={sIdx}
                                            onClick={() =>
                                              updateBalloonCluster(cl.id, { colorIndex: sIdx })
                                            }
                                            className={`w-4.5 h-4.5 rounded-full border cursor-pointer ${
                                              cl.colorIndex === sIdx
                                                ? 'border-white scale-115 ring-1 ring-[#d4af37]'
                                                : 'border-white/25'
                                            }`}
                                            style={{ backgroundColor: balloonColors[sIdx] || '#d4af37' }}
                                            title={`Use Color ${sIdx + 1}`}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* TAB 3: 3D STICKERS & ATTACHMENTS */}
                        {balloonSubTab === 'stickers' && (
                          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#d4af37]/25 space-y-3">
                            <span className="block text-[#f4df9e] font-semibold">
                              3D Attachments & Stickers
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {(
                                [
                                  ['butterflies', '🦋 3D Butterflies'],
                                  ['tropical-leaves', '🌿 Monstera Leaves'],
                                  ['climbers', '🌱 Hanging Climbers'],
                                  ['floral-tucks', '🌸 3D Roses'],
                                  ['stars-sparkles', '✨ Foil Stars'],
                                  ['satin-bows', '🎀 Satin Bows'],
                                ] as [BalloonAttachmentType, string][]
                              ).map(([att, label]) => {
                                const active = balloonAttachments.includes(att);
                                return (
                                  <button
                                    key={att}
                                    onClick={() => toggleBalloonAttachment(att)}
                                    className={`py-2 px-2.5 rounded-xl text-left text-[11px] font-medium border cursor-pointer ${
                                      active
                                        ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                        : 'bg-black/25 border-white/10 text-white/70 hover:bg-white/[0.07]'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                            {balloonAttachments.some(
                              (a) =>
                                a === 'butterflies' ||
                                a === 'floral-tucks' ||
                                a === 'stars-sparkles' ||
                                a === 'satin-bows'
                            ) && (
                              <div>
                                <span className="block text-[10px] text-white/55 mb-1.5">
                                  Sticker / Accent Color
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {COLOR_SWATCHES.slice(0, 14).map((sw) => (
                                    <button
                                      key={sw.hex}
                                      onClick={() => setBalloons({ attachmentColor: sw.hex })}
                                      className={`w-5 h-5 rounded-full border cursor-pointer ${
                                        attachmentColor === sw.hex
                                          ? 'border-white scale-115 ring-1 ring-[#d4af37]'
                                          : 'border-white/20'
                                      }`}
                                      style={{ backgroundColor: sw.hex }}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* ==================== STEP 5: STAGE PROPS (CLASSIFIED 2-TAB STUDIO) ==================== */}
                {builderStep === 4 && (
                  <div className="space-y-3.5">
                    {/* Clean 2-Tab Sub-Switcher: Browse Library vs Edit On-Stage Props */}
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                      <button
                        onClick={() => setPropSubTab('browse')}
                        className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          propSubTab === 'browse'
                            ? 'bg-[#d4af37] text-[#08080c] shadow'
                            : 'text-white/70 hover:text-white'
                        }`}
                      >
                        + Add Props ({PROP_CATALOG.length})
                      </button>
                      <button
                        onClick={() => setPropSubTab('stage')}
                        className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          propSubTab === 'stage'
                            ? 'bg-[#d4af37] text-[#08080c] shadow'
                            : 'text-white/70 hover:text-white'
                        }`}
                      >
                        On Stage ({props.length})
                      </button>
                    </div>

                    {/* TAB 1: CLASSIFIED PROP LIBRARY BROWSER */}
                    {propSubTab === 'browse' && (
                      <div className="space-y-3">
                        {/* Quick Search Input */}
                        <input
                          type="text"
                          value={propSearch}
                          onChange={(e) => setPropSearch(e.target.value)}
                          placeholder="Search props (cake, sofa, teddy, lantern...)"
                          className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/12 text-[11.5px] text-white placeholder:text-white/35 focus:border-[#d4af37] outline-none"
                        />

                        {/* Classification Filter Pills */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          <button
                            onClick={() => setPropCategory('all')}
                            className={`px-2.5 py-1.5 rounded-full text-[10.5px] font-medium border shrink-0 transition cursor-pointer ${
                              propCategory === 'all'
                                ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e] font-semibold'
                                : 'bg-white/[0.04] text-white/70 border-white/10 hover:text-white'
                            }`}
                          >
                            All
                          </button>
                          {PROP_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              onClick={() => setPropCategory(cat.id)}
                              className={`px-2.5 py-1.5 rounded-full text-[10.5px] font-medium border shrink-0 transition cursor-pointer ${
                                propCategory === cat.id
                                  ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e] font-semibold'
                                  : 'bg-white/[0.04] text-white/70 border-white/10 hover:text-white'
                              }`}
                            >
                              {cat.emoji} {cat.label}
                            </button>
                          ))}
                        </div>

                        {/* Grouped by Classification (when All & no search) or Filtered Grid */}
                        {(() => {
                          const q = propSearch.trim().toLowerCase();
                          const renderCard = (item: (typeof PROP_CATALOG)[number]) => (
                            <button
                              key={item.type}
                              onClick={() => {
                                addProp(item.type);
                                setPropSubTab('stage');
                              }}
                              className="group flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.03] hover:bg-[#d4af37]/15 border border-white/10 hover:border-[#d4af37]/50 text-left transition cursor-pointer"
                            >
                              <div className="w-8 h-8 rounded-lg bg-black/35 border border-white/10 flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition">
                                {item.emoji}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-semibold text-white/90 truncate">
                                  {item.label}
                                </div>
                                <div className="text-[9.5px] text-white/45 leading-tight truncate mt-0.5">
                                  {item.desc}
                                </div>
                              </div>
                              <Plus className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                            </button>
                          );

                          if (propCategory === 'all' && !q) {
                            return (
                              <div className="space-y-3.5">
                                {PROP_CATEGORIES.map((cat) => {
                                  const items = PROP_CATALOG.filter((i) => i.cat === cat.id);
                                  return (
                                    <div key={cat.id} className="space-y-1.5">
                                      <div className="flex items-center justify-between px-0.5">
                                        <span className="text-[10px] uppercase tracking-wider font-semibold text-[#f4df9e]/85">
                                          {cat.emoji} {cat.label}
                                        </span>
                                        <span className="text-[9.5px] text-white/35">
                                          {items.length} items
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-2 gap-1.5">
                                        {items.map(renderCard)}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          }

                          const filtered = PROP_CATALOG.filter((item) => {
                            const matchCat = propCategory === 'all' || item.cat === propCategory;
                            const matchQ =
                              !q ||
                              item.label.toLowerCase().includes(q) ||
                              item.desc.toLowerCase().includes(q);
                            return matchCat && matchQ;
                          });

                          if (filtered.length === 0) {
                            return (
                              <div className="p-4 rounded-xl bg-white/[0.02] border border-dashed border-white/12 text-center text-[11px] text-white/45">
                                No props match &ldquo;{propSearch}&rdquo;.
                              </div>
                            );
                          }

                          return <div className="grid grid-cols-2 gap-1.5">{filtered.map(renderCard)}</div>;
                        })()}
                      </div>
                    )}

                    {/* TAB 2: ON-STAGE PROPS & INSTANT EDITOR */}
                    {propSubTab === 'stage' && (
                      <div className="space-y-3.5">
                        {/* Active Props Horizontal Strip + Quick Add Button */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                          <button
                            onClick={() => setPropSubTab('browse')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#d4af37]/18 hover:bg-[#d4af37]/28 border border-[#d4af37]/50 text-[#f7e7b4] text-[10.5px] font-semibold shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add More</span>
                          </button>
                          {props.map((p) => {
                            const catItem = PROP_CATALOG.find((c) => c.type === p.type);
                            const isSel = selectedPropId === p.id;
                            return (
                              <button
                                key={p.id}
                                onClick={() => selectProp(p.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10.5px] shrink-0 transition cursor-pointer ${
                                  isSel
                                    ? 'bg-[#d4af37]/22 border-[#d4af37]/70 text-[#f7e7b4] font-semibold'
                                    : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.07]'
                                }`}
                              >
                                <span>{catItem?.emoji ?? '✨'}</span>
                                <span className="max-w-[96px] truncate">{p.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        {props.length === 0 ? (
                          <div className="p-5 rounded-xl bg-white/[0.02] border border-dashed border-white/12 text-center space-y-2">
                            <div className="text-[11px] text-white/50">
                              No props on stage yet.
                            </div>
                            <button
                              onClick={() => setPropSubTab('browse')}
                              className="px-3.5 py-1.5 rounded-lg bg-[#d4af37] text-[#08080c] text-[11px] font-semibold cursor-pointer"
                            >
                              Browse 20 Props
                            </button>
                          </div>
                        ) : !selectedProp ? (
                          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-center text-[11px] text-white/60">
                            Tap any prop above (or click it in 3D) to move, resize, or change its color.
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/40 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#f7e7b4]">
                                {PROP_CATALOG.find((c) => c.type === selectedProp.type)?.emoji}{' '}
                                {selectedProp.label}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => duplicateProp(selectedProp.id)}
                                  title="Duplicate"
                                  className="p-1.5 rounded-lg bg-black/35 text-white/75 hover:text-[#f4df9e] cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => removeProp(selectedProp.id)}
                                  title="Delete"
                                  className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/35 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* 1-Tap Quick Placement Shortcuts */}
                            <div>
                              <span className="block text-[9.5px] text-white/50 mb-1">
                                Quick Placement
                              </span>
                              <div className="grid grid-cols-5 gap-1">
                                {(
                                  [
                                    ['Left', { x: -4.2 }],
                                    ['Center', { x: 0 }],
                                    ['Right', { x: 4.2 }],
                                    ['Front', { z: 2.6 }],
                                    ['Back', { z: 0.4 }],
                                  ] as [string, Partial<typeof selectedProp>][]
                                ).map(([lbl, patch]) => (
                                  <button
                                    key={lbl}
                                    onClick={() => updateProp(selectedProp.id, patch)}
                                    className="py-1 rounded-lg bg-black/35 hover:bg-[#d4af37]/25 border border-white/10 text-[9.5px] text-white/85 cursor-pointer"
                                  >
                                    {lbl}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {selectedProp.type === 'plinth' && (
                              <div className="grid grid-cols-4 gap-1">
                                {(
                                  [
                                    ['fluted', 'Fluted'],
                                    ['smooth', 'Smooth'],
                                    ['wood-bark', 'Wood'],
                                    ['velvet', 'Velvet'],
                                  ] as [PlinthStyle, string][]
                                ).map(([st, lbl]) => (
                                  <button
                                    key={st}
                                    onClick={() => updateProp(selectedProp.id, { plinthStyle: st })}
                                    className={`py-1 rounded-lg text-[10px] border cursor-pointer ${
                                      (selectedProp.plinthStyle || 'fluted') === st
                                        ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e] font-semibold'
                                        : 'bg-black/35 text-white/70 border-white/10'
                                    }`}
                                  >
                                    {lbl}
                                  </button>
                                ))}
                              </div>
                            )}

                            {selectedProp.type === 'marquee' && (
                              <input
                                type="text"
                                maxLength={4}
                                value={selectedProp.text || '1'}
                                onChange={(e) =>
                                  updateProp(selectedProp.id, { text: e.target.value.toUpperCase() })
                                }
                                placeholder="Number / Text (e.g. 25, ONE)"
                                className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-[#d4af37]"
                              />
                            )}

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                  <span>Left / Right</span>
                                  <span>{selectedProp.x.toFixed(1)} ft</span>
                                </div>
                                <input
                                  type="range"
                                  min={-stageWidth / 2 + 1}
                                  max={stageWidth / 2 - 1}
                                  step={0.2}
                                  value={selectedProp.x}
                                  onChange={(e) =>
                                    updateProp(selectedProp.id, { x: Number(e.target.value) })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                  <span>Back / Front</span>
                                  <span>{selectedProp.z.toFixed(1)} ft</span>
                                </div>
                                <input
                                  type="range"
                                  min={-stageDepth / 2 + 1}
                                  max={stageDepth / 2 - 1}
                                  step={0.2}
                                  value={selectedProp.z}
                                  onChange={(e) =>
                                    updateProp(selectedProp.id, { z: Number(e.target.value) })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                  <span>Rotate</span>
                                  <span>{selectedProp.rotationY}°</span>
                                </div>
                                <input
                                  type="range"
                                  min={-180}
                                  max={180}
                                  step={5}
                                  value={selectedProp.rotationY}
                                  onChange={(e) =>
                                    updateProp(selectedProp.id, { rotationY: Number(e.target.value) })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-white/65 mb-1">
                                  <span>Scale</span>
                                  <span>{Math.round(selectedProp.scale * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min={0.55}
                                  max={1.6}
                                  step={0.05}
                                  value={selectedProp.scale}
                                  onChange={(e) =>
                                    updateProp(selectedProp.id, { scale: Number(e.target.value) })
                                  }
                                  className="w-full"
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-wrap gap-1.5">
                                {COLOR_SWATCHES.slice(0, 10).map((sw) => (
                                  <button
                                    key={sw.hex}
                                    onClick={() => updateProp(selectedProp.id, { color: sw.hex })}
                                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                                      selectedProp.color === sw.hex
                                        ? 'border-white scale-115'
                                        : 'border-white/20'
                                    }`}
                                    style={{ backgroundColor: sw.hex }}
                                  />
                                ))}
                              </div>
                              <label className="text-[10px] text-[#f4df9e] cursor-pointer flex items-center gap-1 shrink-0">
                                <input
                                  type="color"
                                  value={selectedProp.color}
                                  onChange={(e) =>
                                    updateProp(selectedProp.id, { color: e.target.value })
                                  }
                                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                                />
                              </label>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== STEP 6: GUESTS & SEATING ==================== */}
                {builderStep === 5 && (
                  <div className="space-y-5">
                    {/* Master Seating ON / OFF Toggle (Default OFF for clean stage focus!) */}
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <div>
                        <div className="font-semibold text-white">Guest Seating & Tables</div>
                        <div className="text-[10px] text-white/50">
                          Turn ON to plan guest capacity & table layout
                        </div>
                      </div>
                      <button
                        onClick={() => setSeating({ seatingEnabled: !seatingEnabled })}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                          seatingEnabled ? 'bg-[#d4af37] text-[#08080c]' : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {seatingEnabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    {seatingEnabled && (
                      <>
                    <div className="p-3.5 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-[#e6cf85]">
                          Venue Capacity
                        </div>
                        <div className="text-lg font-display font-semibold text-[#f9ebc0]">
                          {guestCount} Guests
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-white/75">
                        <div>
                          <strong className="text-[#f4df9e]">{seatingMetrics.unitCount}</strong>{' '}
                          {tableStyle === 'theater-rows' ? 'Rows' : 'Tables'}
                        </div>
                        <div className="text-[10px] text-white/50">
                          {seatingMetrics.totalSeats} seats total
                        </div>
                      </div>
                    </div>

                    {/* Adjustable Stage-to-Seating Space / Gap */}
                    <div>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-white/75 font-medium">Space From Stage</span>
                        <span className="text-[#f4df9e] font-semibold">{seatingGapFt} ft</span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={26}
                        step={1}
                        value={seatingGapFt}
                        onChange={(e) => setSeating({ seatingGapFt: Number(e.target.value) })}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-white/75 font-medium">How Many Guests?</span>
                        <span className="text-[#f4df9e] font-semibold">{guestCount} people</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={250}
                        step={5}
                        value={guestCount}
                        onChange={(e) => setSeating({ guestCount: Number(e.target.value) })}
                        className="w-full"
                      />
                      <div className="flex gap-1.5 mt-2">
                        {[30, 60, 100, 150, 200].map((n) => (
                          <button
                            key={n}
                            onClick={() => setSeating({ guestCount: n })}
                            className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                              guestCount === n
                                ? 'bg-[#d4af37] text-[#08080c] border-[#f4df9e]'
                                : 'bg-white/5 text-white/65 border-white/10 hover:bg-white/10'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-white/75 font-medium mb-2">Table Style</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['round-8', 'Round (8/table)'],
                            ['round-10', 'Grand Round (10)'],
                            ['imperial-long', 'Long Imperial'],
                            ['cocktail-high', 'Cocktail High-Tops'],
                            ['theater-rows', 'Theater Rows'],
                          ] as [TableStyle, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            onClick={() => setSeating({ tableStyle: id })}
                            className={`py-2 px-2.5 rounded-xl text-left text-[11px] font-medium border cursor-pointer ${
                              tableStyle === id
                                ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-white/75 font-medium mb-2">Floor Arrangement</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['banquet-grid', 'Banquet Grid'],
                            ['center-aisle', 'Center Aisle'],
                            ['u-shape', 'U-Shape VIP'],
                            ['cabaret', 'Cabaret View'],
                            ['lounge-clusters', 'Lounge Clusters'],
                          ] as [LayoutPattern, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            onClick={() => setSeating({ layoutPattern: id })}
                            className={`py-2 px-2.5 rounded-xl text-left text-[11px] font-medium border cursor-pointer ${
                              layoutPattern === id
                                ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                      <div>
                        <span className="block text-[11px] text-white/75 font-medium mb-1.5">
                          Chair Style
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              ['gold-chiavari', 'Gold Chiavari'],
                              ['black-velvet', 'Obsidian Velvet'],
                              ['white-modern', 'Ivory Modern'],
                              ['acrylic-ghost', 'Acrylic Ghost'],
                            ] as [ChairStyle, string][]
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setSeating({ chairStyle: id })}
                              className={`py-1.5 px-2.5 rounded-lg text-[10.5px] border cursor-pointer ${
                                chairStyle === id
                                  ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#f7e7b4]'
                                  : 'bg-black/25 border-white/10 text-white/70'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[11px] text-white/75 font-medium mb-1.5">
                          Table Linen Color
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {COLOR_SWATCHES.slice(0, 12).map((sw) => (
                            <button
                              key={sw.hex}
                              onClick={() => setSeating({ linenColor: sw.hex })}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                linenColor === sw.hex ? 'border-white scale-115' : 'border-white/20'
                              }`}
                              style={{ backgroundColor: sw.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/8">
                        <span className="text-white/80 font-medium text-[11px]">Table Centerpieces</span>
                        <button
                          onClick={() => setSeating({ centerpieces: !centerpieces })}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase cursor-pointer ${
                            centerpieces ? 'bg-[#d4af37] text-[#08080c]' : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {centerpieces ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Sticky Guided Step Footer (Fitts's Law — clear Back & Next Step / Get Quote) */}
              <div className="px-4 py-3 border-t border-white/8 bg-black/35 flex items-center justify-between gap-2">
                <button
                  onClick={() =>
                    builderStep === 0 ? setStudioMode('home') : setBuilderStep(builderStep - 1)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-xs text-white/80 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{builderStep === 0 ? 'Themes' : 'Back'}</span>
                </button>

                {builderStep < BUILDER_STEPS.length - 1 ? (
                  <button
                    onClick={() => setBuilderStep(builderStep + 1)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c89d2a] via-[#e9cc78] to-[#c89d2a] text-[#09090d] font-semibold text-xs hover:brightness-110 transition cursor-pointer"
                  >
                    <span>Next: {BUILDER_STEPS[builderStep + 1].label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowSummaryModal(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c89d2a] via-[#e9cc78] to-[#c89d2a] text-[#09090d] font-semibold text-xs hover:brightness-110 transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Review & Get Quote</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
};
