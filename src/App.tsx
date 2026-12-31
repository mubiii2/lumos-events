import React, { useRef, useCallback, useEffect } from 'react';
import { useEventStore } from './store/useEventStore';
import { LumosIntro } from './components/LumosIntro';
import { EventCanvas } from './scene/EventCanvas';
import { TopBar } from './components/TopBar';
import { StudioSidebar } from './components/StudioSidebar';
import { SummaryModal } from './components/SummaryModal';
import { ambientMusic } from './utils/ambientMusic';

export const App: React.FC = () => {
  const showIntro = useEventStore((s) => s.showIntro);
  const setShowIntro = useEventStore((s) => s.setShowIntro);
  const eventTitle = useEventStore((s) => s.eventTitle);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

  // Gently fade in soft ambient music on first user gesture (respecting browser autoplay rules)
  useEffect(() => {
    const unlockAudio = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-music-toggle="true"]')) return;
      if (!ambientMusic.isMutedByUser() && !ambientMusic.isPlaying()) {
        ambientMusic.start(false);
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };

    const onVisibility = () => {
      ambientMusic.handleVisibilityChange(document.hidden);
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleSnapshot = useCallback(() => {
    const canvas = canvasContainerRef.current?.querySelector('canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `lumos-events-${eventTitle.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  }, [eventTitle]);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#07070a] flex flex-col lg:block">
      {/* TOP HALF ON MOBILE (FULLSCREEN ON DESKTOP): Live 3D Event Viewport + HUD */}
      <div className="relative flex-1 min-h-0 w-full lg:w-screen lg:h-screen">
        <EventCanvas canvasContainerRef={canvasContainerRef} />
        <TopBar onSnapshot={handleSnapshot} />
      </div>

      {/* BOTTOM HALF ON MOBILE (FLOATING LEFT PANEL ON DESKTOP): Customize Sheet */}
      <StudioSidebar />

      <SummaryModal onSnapshot={handleSnapshot} />

      {/* Bespoke Lumos Events Intro Motion Graphics */}
      {showIntro && <LumosIntro onComplete={() => setShowIntro(false)} />}
    </div>
  );
};

export default App;
