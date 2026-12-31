import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Camera,
  Play,
  Sun,
  Sunset,
  Moon,
  Home,
  Trees,
  FileText,
  Eye,
  Compass,
  LayoutGrid,
  RotateCw,
  Instagram,
  Phone,
  VolumeX,
} from 'lucide-react';
import {
  useEventStore,
  CameraPreset,
  VenueEnvironment,
  TimeOfDay,
} from '../store/useEventStore';
import { calculateSeatingMetrics } from '../scene/SeatingLayout3D';
import { ambientMusic } from '../utils/ambientMusic';

interface TopBarProps {
  onSnapshot: () => void;
}

const CAMERA_ITEMS: { id: CameraPreset; label: string; icon: React.ReactNode }[] = [
  { id: 'hero', label: 'Hero 3D', icon: <Compass className="w-3.5 h-3.5" /> },
  { id: 'stage-closeup', label: 'Stage', icon: <Eye className="w-3.5 h-3.5" /> },
  { id: 'guest-view', label: 'Guest View', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'top-down', label: 'Floor Plan', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'cinematic-orbit', label: 'Orbit', icon: <RotateCw className="w-3.5 h-3.5" /> },
];

const ENV_ITEMS: { id: VenueEnvironment; label: string; icon: React.ReactNode }[] = [
  { id: 'indoor', label: 'Indoor', icon: <Home className="w-3.5 h-3.5" /> },
  { id: 'outdoor', label: 'Outdoor', icon: <Trees className="w-3.5 h-3.5" /> },
];

const TIME_ITEMS: { id: TimeOfDay; label: string; icon: React.ReactNode }[] = [
  { id: 'day', label: 'Day', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'evening', label: 'Evening', icon: <Sunset className="w-3.5 h-3.5" /> },
  { id: 'night', label: 'Night', icon: <Moon className="w-3.5 h-3.5" /> },
];

export const TopBar: React.FC<TopBarProps> = ({ onSnapshot }) => {
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(ambientMusic.isPlaying());
  const phoneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubscribe = ambientMusic.subscribe(({ playing }) => {
      setMusicPlaying(playing);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (phoneRef.current && !phoneRef.current.contains(e.target as Node)) {
        setPhoneMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const cameraPreset = useEventStore((s) => s.cameraPreset);
  const setCameraPreset = useEventStore((s) => s.setCameraPreset);
  const venueEnvironment = useEventStore((s) => s.venueEnvironment);
  const setVenueEnvironment = useEventStore((s) => s.setVenueEnvironment);
  const timeOfDay = useEventStore((s) => s.timeOfDay);
  const setTimeOfDay = useEventStore((s) => s.setTimeOfDay);
  const setShowIntro = useEventStore((s) => s.setShowIntro);
  const setShowSummaryModal = useEventStore((s) => s.setShowSummaryModal);

  const stageWidth = useEventStore((s) => s.stageWidth);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const stageFinish = useEventStore((s) => s.stageFinish);
  const seatingEnabled = useEventStore((s) => s.seatingEnabled);
  const guestCount = useEventStore((s) => s.guestCount);
  const tableStyle = useEventStore((s) => s.tableStyle);
  const balloonColorCount = useEventStore((s) => s.balloonColorCount);
  const balloonsEnabled = useEventStore((s) => s.balloonsEnabled);

  const { unitCount } = calculateSeatingMetrics(guestCount, tableStyle);

  return (
    <>
      {/* Top Floating Brand + Actions Header */}
      <header className="absolute top-0 left-0 right-0 z-30 pointer-events-none px-3 sm:px-6 pt-3 sm:pt-4 flex items-start justify-between gap-2">
        {/* Left: Minimal Brand Logo + Instagram + Phone */}
        <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#0c0c12]/88 backdrop-blur-xl border border-[#d4af37]/25 shadow-[0_8px_32px_rgba(0,0,0,0.55)]">
          {/* Custom Lumos Arch + "L" Crest Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#121218] border border-[#d4af37]/45 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-label="Lumos Events Logo">
                <path
                  d="M8 29 V16 A10 10 0 0 1 28 16 V29"
                  stroke="#e7cd84"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path
                  d="M11 29 V16.5 A7 7 0 0 1 25 16.5 V29"
                  stroke="#cfa65a"
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
                <text
                  x="18"
                  y="24"
                  textAnchor="middle"
                  fill="#f6ebd6"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="14"
                >
                  L
                </text>
              </svg>
            </div>
            <span className="font-editorial text-base sm:text-lg tracking-[0.26em] text-[#f5ead4] leading-none pr-1">
              LUMOS
            </span>
          </div>

          <span className="h-5 w-[1px] bg-white/12" />

          {/* Instagram Link */}
          <a
            href="https://www.instagram.com/lumos_eventz/"
            target="_blank"
            rel="noopener noreferrer"
            title="Visit @lumos_eventz on Instagram"
            className="p-1.5 rounded-xl text-white/75 hover:text-[#f4df9e] hover:bg-[#d4af37]/15 transition"
          >
            <Instagram className="w-4 h-4" />
          </a>

          {/* Phone Call Dropdown (+91 79024 54645 / +91 98464 54645) */}
          <div ref={phoneRef} className="relative">
            <button
              onClick={() => setPhoneMenuOpen((o) => !o)}
              title="Call Lumos Events"
              className={`p-1.5 rounded-xl transition cursor-pointer ${
                phoneMenuOpen
                  ? 'bg-[#d4af37]/20 text-[#f4df9e]'
                  : 'text-white/75 hover:text-[#f4df9e] hover:bg-[#d4af37]/15'
              }`}
            >
              <Phone className="w-4 h-4" />
            </button>

            {phoneMenuOpen && (
              <div className="absolute left-0 top-11 w-52 p-1.5 rounded-xl bg-[#0e0e15]/95 backdrop-blur-xl border border-[#d4af37]/30 shadow-2xl space-y-1 z-50">
                <a
                  href="tel:+917902454645"
                  onClick={() => setPhoneMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#f5efe6] hover:bg-[#d4af37]/15 hover:text-[#f4df9e] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>+91 79024 54645</span>
                </a>
                <a
                  href="tel:+919846454645"
                  onClick={() => setPhoneMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#f5efe6] hover:bg-[#d4af37]/15 hover:text-[#f4df9e] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>+91 98464 54645</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Center: Live Telemetry Pill (Desktop) */}
        <div className="hidden xl:flex pointer-events-auto items-center gap-4 px-5 py-2.5 rounded-full bg-[#0c0c12]/80 backdrop-blur-xl border border-white/10 text-xs text-[#e8dfcf]">
          <span>
            <strong className="text-[#f4df9e]">{stageWidth}×{stageDepth} ft</strong>{' '}
            <span className="capitalize">{stageFinish.replace('-', ' ')}</span>
          </span>
          <span className="text-white/20">|</span>
          <span>
            <strong className="text-[#f4df9e]">{balloonsEnabled ? balloonColorCount : 0}</strong>{' '}
            Balloon {balloonColorCount === 1 ? 'Color' : 'Colors'}
          </span>
          <span className="text-white/20">|</span>
          <span>
            {seatingEnabled ? (
              <>
                <strong className="text-[#f4df9e]">{guestCount}</strong> Guests ({unitCount}{' '}
                {tableStyle === 'theater-rows' ? 'Rows' : 'Tables'})
              </>
            ) : (
              <span className="text-white/60">Stage Setup Only</span>
            )}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            data-music-toggle="true"
            onClick={() => ambientMusic.toggle()}
            title={musicPlaying ? 'Mute Soft Ambient Music' : 'Play Soft Ambient Music'}
            aria-label={musicPlaying ? 'Mute Soft Ambient Music' : 'Play Soft Ambient Music'}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl backdrop-blur-xl border text-xs transition cursor-pointer ${
              musicPlaying
                ? 'bg-[#d4af37]/18 border-[#d4af37]/50 text-[#f6e3a1] shadow-[0_0_16px_rgba(212,175,55,0.2)]'
                : 'bg-[#0c0c12]/85 border-white/12 text-white/70 hover:text-[#f4df9e] hover:border-[#d4af37]/45'
            }`}
          >
            {musicPlaying ? (
              <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center" aria-hidden="true">
                <span className="w-[2px] rounded-full bg-[#f4df9e] lumos-eq-1" />
                <span className="w-[2px] rounded-full bg-[#f4df9e] lumos-eq-2" />
                <span className="w-[2px] rounded-full bg-[#f4df9e] lumos-eq-3" />
              </span>
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">{musicPlaying ? 'Music On' : 'Music'}</span>
          </button>

          <button
            onClick={() => setShowIntro(true)}
            title="Replay Intro Motion Graphics"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0c0c12]/85 backdrop-blur-xl border border-white/12 text-xs text-white/80 hover:text-[#f4df9e] hover:border-[#d4af37]/45 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Intro</span>
          </button>

          <button
            onClick={onSnapshot}
            title="Save 3D Snapshot PNG"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0c0c12]/85 backdrop-blur-xl border border-white/12 text-xs text-white/80 hover:text-[#f4df9e] hover:border-[#d4af37]/45 transition cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Snapshot</span>
          </button>

          <button
            onClick={() => setShowSummaryModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c89d2a] via-[#e9cc78] to-[#c89d2a] text-[#09090d] font-semibold text-xs tracking-wide hover:brightness-110 transition cursor-pointer shadow-[0_0_24px_rgba(212,175,55,0.35)]"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Get Quote</span>
          </button>
        </div>
      </header>

      {/* Bottom Floating Camera + Indoor/Outdoor + Time Dock (tucked inside 3D viewport!) */}
      <div className="absolute bottom-2.5 lg:bottom-4 left-2.5 lg:left-[396px] right-2.5 lg:right-4 z-20 pointer-events-none flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        {/* Camera Views */}
        <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-[#0c0c12]/85 backdrop-blur-xl border border-white/10 shadow-xl shrink-0">
          {CAMERA_ITEMS.map((cam) => {
            const active = cameraPreset === cam.id;
            return (
              <button
                key={cam.id}
                onClick={() => setCameraPreset(cam.id)}
                title={cam.label}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg sm:rounded-xl text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#d4af37]/20 text-[#f6e3a1] border border-[#d4af37]/45'
                    : 'text-white/65 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {cam.icon}
                <span className="hidden sm:inline">{cam.label}</span>
              </button>
            );
          })}
        </div>

        {/* Indoor / Outdoor + Day / Evening / Night Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-[#0c0c12]/85 backdrop-blur-xl border border-white/10 shadow-xl">
            {ENV_ITEMS.map((item) => {
              const active = venueEnvironment === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setVenueEnvironment(item.id)}
                  title={item.label}
                  className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg sm:rounded-xl text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#d4af37]/20 text-[#f6e3a1] border border-[#d4af37]/45'
                      : 'text-white/65 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {item.icon}
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-[#0c0c12]/85 backdrop-blur-xl border border-white/10 shadow-xl">
            {TIME_ITEMS.map((item) => {
              const active = timeOfDay === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTimeOfDay(item.id)}
                  title={item.label}
                  className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg sm:rounded-xl text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#d4af37]/20 text-[#f6e3a1] border border-[#d4af37]/45'
                      : 'text-white/65 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {item.icon}
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};
