import React, { useState } from 'react';
import { X, Copy, Check, Camera, Send, Sparkles } from 'lucide-react';
import { useEventStore } from '../store/useEventStore';
import { calculateSeatingMetrics } from '../scene/SeatingLayout3D';

interface SummaryModalProps {
  onSnapshot: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({ onSnapshot }) => {
  const open = useEventStore((s) => s.showSummaryModal);
  const setOpen = useEventStore((s) => s.setShowSummaryModal);
  const state = useEventStore();

  const [copied, setCopied] = useState(false);
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');

  if (!open) return null;

  const seating = calculateSeatingMetrics(state.guestCount, state.tableStyle);
  const activeBalloonColors = state.balloonColors.slice(0, state.balloonColorCount);

  const specText = [
    `✨ LUMOS EVENTS — CUSTOM 3D DESIGN SPEC`,
    clientName ? `Client: ${clientName}` : null,
    eventDate ? `Event Date: ${eventDate}` : null,
    `Theme: ${state.eventTitle}`,
    `📍 VENUE: ${state.venueEnvironment.toUpperCase()} (${state.timeOfDay})`,
    ``,
    `📐 STAGE: ${state.stageWidth}ft × ${state.stageDepth}ft (Height: ${state.stageHeight}ft) · Floor: ${state.stageFinish.replace('-', ' ')}${state.stageLedEdge ? ` · LED Edge: ${state.stageLedColor}` : ''}`,
    `⭕ BACKDROP: ${state.backdropType} (${state.backdropSizeFt}ft)${state.ringDrapeEnabled ? ` + Ring Drape (${state.ringDrapeStyle}, ${state.ringDrapeColor})` : ''}${state.fairyLightsEnabled ? ' + LED Hang Lights' : ''}`,
    state.customPanels.length > 0
      ? `🧩 CUSTOM PANELS (${state.customPanels.length}): ${state.customPanels.map((p) => `${p.label} ${p.width}×${p.height}ft (${p.finish})`).join(', ')}`
      : null,
    state.backCurtainType !== 'none'
      ? `🎭 BACK CURTAIN: ${state.backCurtainType.replace('-', ' ')} (${state.backCurtainHeight}ft, Color: ${state.backCurtainColor})`
      : null,
    state.neonEnabled
      ? `💡 SIGNAGE (${state.signStyle}): "${state.neonText}"${state.signSubtext ? ` · "${state.signSubtext}"` : ''}`
      : `💡 SIGNAGE: None`,
    state.balloonsEnabled
      ? `🎈 BALLOONS: ${state.balloonColorCount} colors (${activeBalloonColors.join(', ')}) · ${state.balloonFullness} ${state.balloonLayout} · Finish: ${state.balloonFinish}${state.balloonAttachments.length ? ` · Attachments: ${state.balloonAttachments.join(', ')}` : ''}`
      : `🎈 BALLOONS: None`,
    `🎁 STAGE PROPS (${state.props.length}): ${state.props.map((p) => (p.text ? `${p.label} ("${p.text}")` : p.label)).join(', ')}`,
    state.seatingEnabled
      ? `🪑 SEATING: ${state.guestCount} Guests · ${seating.unitCount} ${state.tableStyle} (${state.layoutPattern}) · Gap from stage: ${state.seatingGapFt}ft · Chairs: ${state.chairStyle}`
      : `🪑 SEATING: Not included (Stage Setup Only)`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(specText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/917902454645?text=${encodeURIComponent(specText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-2xl bg-[#0e0e15] border border-[#d4af37]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gradient-to-r from-[#d4af37]/12 to-transparent">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#f4df9e]" />
            <div>
              <h3 className="font-display text-base font-semibold tracking-wider text-[#f7e7b4]">
                Your Lumos Events Design Brief
              </h3>
              <p className="text-[11px] text-white/55">
                Share this exact 3D configuration with @lumos_eventz for a custom quote
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg text-white/55 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Riya Sharma"
                className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/12 text-white outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">
                Event Date (Optional)
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/12 text-white outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          {/* Spec Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8">
              <div className="text-[10px] uppercase text-white/45">Stage Dimensions</div>
              <div className="text-sm font-semibold text-[#f4df9e] mt-0.5">
                {state.stageWidth} × {state.stageDepth} ft
              </div>
              <div className="text-[11px] text-white/60">
                H: {state.stageHeight}ft · {state.stageFinish}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8">
              <div className="text-[10px] uppercase text-white/45">Backdrop & Neon</div>
              <div className="text-sm font-semibold text-[#f4df9e] mt-0.5 capitalize">
                {state.backdropSizeFt}ft {state.backdropType.replace('-', ' ')}
              </div>
              <div className="text-[11px] text-white/60 truncate">
                {state.neonEnabled ? `Neon: "${state.neonText}"` : 'No Neon Sign'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8">
              <div className="text-[10px] uppercase text-white/45">Balloons</div>
              <div className="text-sm font-semibold text-[#f4df9e] mt-0.5 capitalize">
                {state.balloonsEnabled ? `${state.balloonColorCount} Colors · ${state.balloonFullness}` : 'None'}
              </div>
              <div className="flex items-center gap-1 mt-1">
                {activeBalloonColors.map((c, idx) => (
                  <span
                    key={`${c}-${idx}`}
                    className="w-3.5 h-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8">
              <div className="text-[10px] uppercase text-white/45">Capacity & Seating</div>
              <div className="text-sm font-semibold text-[#f4df9e] mt-0.5">
                {state.seatingEnabled ? `${state.guestCount} Guests` : 'Stage Only'}
              </div>
              <div className="text-[11px] text-white/60">
                {state.seatingEnabled
                  ? `${seating.unitCount} ${state.tableStyle} · ${state.seatingGapFt}ft gap`
                  : 'Seating turned off'}
              </div>
            </div>
          </div>

          {/* Props List */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8">
            <div className="text-[10px] uppercase text-white/45 mb-1.5">
              Custom Stage Props ({state.props.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.props.map((p) => (
                <span
                  key={p.id}
                  className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] text-white/80"
                >
                  {p.label}
                  {p.text ? ` (${p.text})` : ''}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-white/10 bg-black/30 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onSnapshot}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs text-white/85 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Save 3D Photo</span>
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs text-white/85 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Spec'}</span>
            </button>
          </div>

          <button
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c89d2a] via-[#e9cc78] to-[#c89d2a] text-[#08080c] font-semibold text-xs hover:brightness-110 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send via WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
