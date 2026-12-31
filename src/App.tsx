import React, { useRef, useCallback } from 'react';
import { useEventStore } from './store/useEventStore';
import { LumosIntro } from './components/LumosIntro';
import { EventCanvas } from './scene/EventCanvas';
import { TopBar } from './components/TopBar';
import { StudioSidebar } from './components/StudioSidebar';
import { SummaryModal } from './components/SummaryModal';

export const App: React.FC = () => {
  const showIntro = useEventStore((s) => s.showIntro);
  const setShowIntro = useEventStore((s) => s.setShowIntro);
  const eventTitle = useEventStore((s) => s.eventTitle);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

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
