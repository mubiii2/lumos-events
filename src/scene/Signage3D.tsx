import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useEventStore, SignFont } from '../store/useEventStore';

export const SIGN_FONT_MAP: Record<
  SignFont,
  { label: string; family: string; cssFamily: string; weight: string; isCursive: boolean; sizeBoost: number }
> = {
  script: {
    label: 'Signature Script',
    family: '"Dancing Script", cursive',
    cssFamily: 'Dancing Script, cursive',
    weight: '700',
    isCursive: true,
    sizeBoost: 1.18,
  },
  brush: {
    label: 'Calligraphy',
    family: '"Great Vibes", cursive',
    cssFamily: 'Great Vibes, cursive',
    weight: '400',
    isCursive: true,
    sizeBoost: 1.32,
  },
  playful: {
    label: 'Neon Cursive',
    family: '"Pacifico", cursive',
    cssFamily: 'Pacifico, cursive',
    weight: '400',
    isCursive: true,
    sizeBoost: 1.0,
  },
  editorial: {
    label: 'Luxury Serif',
    family: '"Cinzel", serif',
    cssFamily: 'Cinzel, serif',
    weight: '600',
    isCursive: false,
    sizeBoost: 0.86,
  },
  modern: {
    label: 'Modern Sans',
    family: '"Montserrat", sans-serif',
    cssFamily: 'Montserrat, sans-serif',
    weight: '600',
    isCursive: false,
    sizeBoost: 0.84,
  },
  bold: {
    label: 'Editorial Bold',
    family: '"Playfair Display", serif',
    cssFamily: 'Playfair Display, serif',
    weight: '700',
    isCursive: false,
    sizeBoost: 0.92,
  },
};

/** Splits multi-word phrases into natural stacked lines like "Happy" / "Birthday" or "Bride" / "to Be" */
function splitToLines(raw: string): string[] {
  const clean = raw.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3) return [words[0], `${words[1]} ${words[2]}`];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

/** Renders a contour-cut clear acrylic LED neon board texture (matching real LED neon tube signs!) */
function renderNeonTexture(
  text: string,
  font: SignFont,
  glowColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const W = 1280;
  const H = 768;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  const f = SIGN_FONT_MAP[font];
  const lines = splitToLines(text);
  if (lines.length === 0) {
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  // Compute ideal font size so longest line fits cleanly with generous halo padding
  const longest = lines.reduce((a, b) => (a.length > b.length ? a : b), '');
  const basePx = lines.length === 1 ? 175 : 158;
  let fontSize = Math.round(basePx * f.sizeBoost);
  ctx.font = `${f.weight} ${fontSize}px ${f.family}`;
  const measured = ctx.measureText(longest).width;
  const maxW = W * 0.78;
  if (measured > maxW) {
    fontSize = Math.max(58, Math.floor((fontSize * maxW) / measured));
  }
  ctx.font = `${f.weight} ${fontSize}px ${f.family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const lineGap = fontSize * (f.isCursive ? 1.02 : 1.12);
  const startY = H / 2 - ((lines.length - 1) * lineGap) / 2;

  // Subtle vertical clear power cord dropping from bottom center (just like real neon signs!)
  ctx.save();
  ctx.strokeStyle = 'rgba(225, 225, 232, 0.34)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(W / 2, startY + (lines.length - 1) * lineGap + fontSize * 0.25);
  ctx.quadraticCurveTo(W / 2 - 10, H * 0.88, W / 2 - 6, H);
  ctx.stroke();
  ctx.restore();

  // LAYER 1: Contour-cut clear acrylic backing plate hugging every letter curve!
  ctx.save();
  ctx.strokeStyle = 'rgba(240, 244, 250, 0.22)';
  ctx.lineWidth = Math.max(46, fontSize * 0.42);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  lines.forEach((line, i) => {
    const y = startY + i * lineGap;
    ctx.strokeText(line, W / 2, y);
  });
  ctx.restore();

  // LAYER 2: Crisp laser-cut beveled rim edge of the clear acrylic contour
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = Math.max(48, fontSize * 0.44);
  ctx.globalCompositeOperation = 'destination-over';
  lines.forEach((line, i) => {
    const y = startY + i * lineGap;
    ctx.strokeText(line, W / 2, y);
  });
  ctx.restore();

  // LAYER 3: Wide ambient colored LED neon bloom
  ctx.save();
  ctx.fillStyle = glowColor;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = Math.max(10, fontSize * 0.08);
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 46;
  lines.forEach((line, i) => {
    const y = startY + i * lineGap;
    ctx.strokeText(line, W / 2, y);
    ctx.fillText(line, W / 2, y);
  });
  ctx.restore();

  // LAYER 4: Tight intense colored neon tube halo
  ctx.save();
  ctx.fillStyle = glowColor;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 18;
  lines.forEach((line, i) => {
    const y = startY + i * lineGap;
    ctx.fillText(line, W / 2, y);
  });
  ctx.restore();

  // LAYER 5: Crisp pure-white glowing LED neon tube core
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 6;
  lines.forEach((line, i) => {
    const y = startY + i * lineGap;
    ctx.fillText(line, W / 2, y);
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Renders crisp flush-mounted die-cut Vinyl / Mirror Acrylic sticker lettering (ZERO box!) */
function renderVinylStickerTexture(
  mainText: string,
  subtext: string,
  font: SignFont,
  color: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const W = 1280;
  const H = 640;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  const f = SIGN_FONT_MAP[font];
  const hasSub = subtext.trim().length > 0;
  const lines = splitToLines(mainText);
  if (lines.length === 0 && !hasSub) return new THREE.CanvasTexture(canvas);

  const longest = lines.reduce((a, b) => (a.length > b.length ? a : b), '');
  let fontSize = Math.round((lines.length === 1 ? 170 : 142) * f.sizeBoost);
  ctx.font = `${f.weight} ${fontSize}px ${f.family}`;
  const measured = ctx.measureText(longest).width;
  if (measured > W * 0.84) {
    fontSize = Math.max(54, Math.floor((fontSize * W * 0.84) / measured));
  }
  ctx.font = `${f.weight} ${fontSize}px ${f.family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const isGold =
    color.toLowerCase() === '#d4af37' ||
    color.toLowerCase() === '#ffda79' ||
    color.toLowerCase() === '#fff4d2';

  const makeFill = (yCenter: number, spanH: number) => {
    if (!isGold) return color;
    const grad = ctx.createLinearGradient(W * 0.25, yCenter - spanH, W * 0.75, yCenter + spanH);
    grad.addColorStop(0, '#b88920');
    grad.addColorStop(0.35, '#f6e09a');
    grad.addColorStop(0.55, '#d4af37');
    grad.addColorStop(0.85, '#f0d380');
    grad.addColorStop(1, '#9c7118');
    return grad;
  };

  const lineGap = fontSize * (f.isCursive ? 0.98 : 1.08);
  const blockCenterY = hasSub ? H * 0.42 : H * 0.5;
  const startY = blockCenterY - ((lines.length - 1) * lineGap) / 2;

  // Subtle physical vinyl thickness shadow so it sits crisply on any backdrop color
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = makeFill(blockCenterY, fontSize);
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, startY + i * lineGap);
  });
  ctx.restore();

  // Optional clean vinyl subtitle (e.g. "TURNS 3" / "TURNS ONE")
  if (hasSub) {
    const subY = startY + (lines.length - 1) * lineGap + fontSize * 0.68;
    const subSize = Math.max(42, Math.round(fontSize * 0.34));
    ctx.save();
    ctx.font = `600 ${subSize}px "Montserrat", sans-serif`;
    ctx.fillStyle = makeFill(subY, subSize);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    const spaced = subtext.trim().toUpperCase().split('').join(' ');
    ctx.fillText(spaced, W / 2, subY);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const Signage3D: React.FC<{ backdropSizeFt: number }> = ({ backdropSizeFt }) => {
  const neonEnabled = useEventStore((s) => s.neonEnabled);
  const signStyle = useEventStore((s) => s.signStyle);
  const signFont = useEventStore((s) => s.signFont);
  const neonText = useEventStore((s) => s.neonText);
  const signSubtext = useEventStore((s) => s.signSubtext);
  const neonColor = useEventStore((s) => s.neonColor);
  const neonScale = useEventStore((s) => s.neonScale);
  const neonOffsetX = useEventStore((s) => s.neonOffsetX);
  const neonHeightOffset = useEventStore((s) => s.neonHeightOffset);
  const backdropType = useEventStore((s) => s.backdropType);
  const customPanels = useEventStore((s) => s.customPanels);
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageDepth = useEventStore((s) => s.stageDepth);

  // Trigger clean re-render once Google Fonts finish loading so Canvas2D never uses fallback serif/sans
  const [fontsVersion, setFontsVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const f = SIGN_FONT_MAP[signFont];
    if (document.fonts) {
      document.fonts.load(`${f.weight} 96px ${f.family}`).then(() => {
        if (active) setFontsVersion((v) => v + 1);
      });
      document.fonts.ready.then(() => {
        if (active) setFontsVersion((v) => v + 1);
      });
    }
    return () => {
      active = false;
    };
  }, [signFont]);

  // Auto-size proportionally to the active backdrop!
  // Chiara center arch is narrower (~0.54 * sizeFt), while Ring/Square/Shimmer are wider (~0.74 * sizeFt)
  const autoBaseWidth =
    backdropType === 'chiara-triple' ||
    backdropType === 'arch-square-arch' ||
    backdropType === 'wave-square' ||
    backdropType === 'sail-arch-combo'
      ? backdropSizeFt * 0.56
      : backdropType === 'ring' ||
        backdropType === 'double-ring' ||
        backdropType === 'ring-shimmer' ||
        backdropType === 'hex-arch'
      ? backdropSizeFt * 0.68
      : backdropSizeFt * 0.72;

  const finalWidth = autoBaseWidth * neonScale;
  const neonY = backdropSizeFt * 0.56 + neonHeightOffset;

  const neonTex = useMemo(() => {
    if (signStyle !== 'neon') return null;
    return renderNeonTexture(neonText, signFont, neonColor);
  }, [signStyle, neonText, signFont, neonColor, fontsVersion]);

  const vinylTex = useMemo(() => {
    if (signStyle !== 'vinyl-sticker') return null;
    return renderVinylStickerTexture(neonText, signSubtext, signFont, neonColor);
  }, [signStyle, neonText, signSubtext, signFont, neonColor, fontsVersion]);

  useEffect(() => () => neonTex?.dispose(), [neonTex]);
  useEffect(() => () => vinylTex?.dispose(), [vinylTex]);

  // Exact world-space clipping planes matching the active backdrop bounds so signage is cleanly masked inside the backdrop!
  const clippingPlanes = useMemo(() => {
    let minX = -backdropSizeFt * 0.52;
    let maxX = backdropSizeFt * 0.52;
    let minY = 0.25;
    let maxY = backdropSizeFt;

    if (backdropType === 'none' && customPanels.length > 0) {
      minX = Math.min(
        ...customPanels.map((p) => p.x - (p.kind === 'ring' ? p.height * 0.5 : p.width * 0.5))
      );
      maxX = Math.max(
        ...customPanels.map((p) => p.x + (p.kind === 'ring' ? p.height * 0.5 : p.width * 0.5))
      );
      maxY = Math.max(...customPanels.map((p) => p.height));
    } else if (backdropType === 'chiara-triple' || backdropType === 'arch-square-arch' || backdropType === 'wave-square' || backdropType === 'sail-arch-combo') {
      minX = -backdropSizeFt * 0.62;
      maxX = backdropSizeFt * 0.62;
      maxY = backdropSizeFt;
    } else if (backdropType === 'shimmer-wall') {
      minX = -backdropSizeFt * 0.62;
      maxX = backdropSizeFt * 0.62;
      maxY = backdropSizeFt;
    } else if (backdropType === 'drape-wall') {
      minX = -backdropSizeFt * 0.72;
      maxX = backdropSizeFt * 0.72;
      maxY = backdropSizeFt + 0.45;
    } else if (backdropType === 'square-frame') {
      minX = -backdropSizeFt * 0.57;
      maxX = backdropSizeFt * 0.57;
      maxY = backdropSizeFt;
    }

    const worldMinY = stageHeight + minY;
    const worldMaxY = stageHeight + maxY;

    return [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -minX),       // clip left:  x >= minX
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), maxX),       // clip right: x <= maxX
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -worldMinY),  // clip bottom: y >= worldMinY
      new THREE.Plane(new THREE.Vector3(0, -1, 0), worldMaxY),  // clip top:    y <= worldMaxY
    ];
  }, [backdropType, backdropSizeFt, customPanels, stageHeight, stageDepth]);

  if (!neonEnabled || (!neonText.trim() && !signSubtext.trim())) return null;

  // Exact per-backdrop front clearance so signage ALWAYS sits cleanly on top with ZERO Z-fighting or clipping
  const customMaxZ =
    backdropType === 'none' && customPanels.length > 0
      ? Math.max(...customPanels.map((p) => p.z)) + 0.24
      : 0.3;

  const frontZ =
    backdropType === 'none'
      ? customMaxZ
      : backdropType === 'drape-wall'
      ? Math.max(0.68, backdropSizeFt * 0.085)
      : backdropType === 'shimmer-wall'
      ? 0.36
      : backdropType === 'chiara-triple'
      ? signStyle === 'vinyl-sticker'
        ? 0.22
        : 0.3
      : 0.3;

  return (
    <group position={[neonOffsetX, neonY, frontZ]}>
      {/* 1. CONTOUR-CUT CLEAR ACRYLIC NEON BOARD */}
      {signStyle === 'neon' && neonTex && (
        <group position={[0, 0, 0.04]}>
          <mesh renderOrder={10}>
            <planeGeometry args={[finalWidth, finalWidth * (768 / 1280)]} />
            <meshBasicMaterial
              map={neonTex}
              transparent
              depthWrite={false}
              toneMapped={false}
              clippingPlanes={clippingPlanes}
              polygonOffset
              polygonOffsetFactor={-4}
              polygonOffsetUnits={-4}
              side={THREE.DoubleSide}
            />
          </mesh>
          <pointLight
            color={neonColor}
            intensity={4.2}
            distance={8.5}
            decay={2}
            position={[0, 0, 1.0]}
          />
        </group>
      )}

      {/* 2. FLUSH DIE-CUT VINYL STICKER (Masked cleanly inside the backdrop — zero overflow!) */}
      {signStyle === 'vinyl-sticker' && vinylTex && (
        <mesh position={[0, 0, 0.02]} renderOrder={10}>
          <planeGeometry args={[finalWidth * 0.96, finalWidth * 0.96 * (640 / 1280)]} />
          <meshStandardMaterial
            map={vinylTex}
            transparent
            alphaTest={0.02}
            roughness={0.32}
            metalness={0.35}
            depthWrite={false}
            clippingPlanes={clippingPlanes}
            polygonOffset
            polygonOffsetFactor={-4}
            polygonOffsetUnits={-4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
