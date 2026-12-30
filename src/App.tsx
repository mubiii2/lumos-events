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
    <div className="relative w-screen h-screen overflow-hidden bg-[#07070a]">
      {/* Live Interactive 3D Event Studio (renders underneath intro for instant reveal!) */}
      <EventCanvas canvasContainerRef={canvasContainerRef} />

      {/* Luxury Studio HUD & Configurator */}
      <TopBar onSnapshot={handleSnapshot} />
      <StudioSidebar />
      <SummaryModal onSnapshot={handleSnapshot} />

      {/* Bespoke Lumos Events Intro Motion Graphics */}
      {showIntro && <LumosIntro onComplete={() => setShowIntro(false)} />}
    </div>
  );
};

export default App;
