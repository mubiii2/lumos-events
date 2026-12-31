import {
  EventState,
  StageFinish,
  VenueEnvironment,
  TimeOfDay,
  BackdropType,
  BackdropPanel,
  ModularPanelKind,
  PanelFinish,
  BalloonFinish,
  BalloonAttachmentType,
} from '../store/useEventStore';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s, l };
}

function colorDist(a: RGB, b: RGB): number {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

/** Lightweight K-Means color clustering to extract dominant theme/balloon palette */
function extractPalette(pixels: RGB[], k = 4): RGB[] {
  if (pixels.length === 0) {
    return [
      { r: 212, g: 175, b: 55 },
      { r: 245, g: 225, b: 164 },
      { r: 255, g: 255, b: 255 },
    ];
  }
  const step = Math.max(1, Math.floor(pixels.length / k));
  let centroids: RGB[] = Array.from({ length: k }, (_, i) => ({
    ...pixels[Math.min(pixels.length - 1, i * step)],
  }));

  for (let iter = 0; iter < 8; iter++) {
    const buckets: RGB[][] = Array.from({ length: k }, () => []);
    for (const p of pixels) {
      let bestIdx = 0;
      let bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = colorDist(p, centroids[c]);
        if (d < bestD) {
          bestD = d;
          bestIdx = c;
        }
      }
      buckets[bestIdx].push(p);
    }
    centroids = centroids.map((old, idx) => {
      const b = buckets[idx];
      if (b.length === 0) return old;
      const sum = b.reduce(
        (acc, p) => ({ r: acc.r + p.r, g: acc.g + p.g, b: acc.b + p.b }),
        { r: 0, g: 0, b: 0 }
      );
      return { r: sum.r / b.length, g: sum.g / b.length, b: sum.b / b.length };
    });
  }

  const unique: RGB[] = [];
  for (const c of centroids) {
    if (!unique.some((u) => colorDist(u, c) < 34)) {
      unique.push(c);
    }
  }
  return unique.length > 0 ? unique : centroids.slice(0, 1);
}

/** Median / dominant color of a rectangular zone */
function dominantZoneColor(pixels: RGB[]): RGB {
  if (pixels.length === 0) return { r: 242, g: 235, b: 225 };
  const pal = extractPalette(pixels, 2);
  return pal[0];
}

export interface PhotoAnalysisResult {
  patch: Partial<EventState>;
  extractedColors: string[];
  detectedSummary: string;
  detectedBackdropLabel: string;
}

/**
 * 100% Free, Zero-API-Key On-Device Photo -> 3D Stage & Backdrop Matcher.
 * Uses Sobel edge detection, circular ring Hough scoring, high-frequency shimmer analysis,
 * and 3-column backdrop shape/fluting/color segmentation right inside the browser (~150ms).
 */
export async function analyzeReferencePhotoTo3D(file: File): Promise<PhotoAnalysisResult> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file'));
    el.src = dataUrl;
  });

  const W = 140;
  const H = 140;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;

  // Grayscale buffer + Sobel gradient buffers (gx, gy, mag) for real shape detection!
  const gray = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    gray[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
  }

  const gx = new Float32Array(W * H);
  const gy = new Float32Array(W * H);
  const mag = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      const dx =
        -gray[idx - W - 1] +
        gray[idx - W + 1] -
        2 * gray[idx - 1] +
        2 * gray[idx + 1] -
        gray[idx + W - 1] +
        gray[idx + W + 1];
      const dy =
        -gray[idx - W - 1] -
        2 * gray[idx - W] -
        gray[idx - W + 1] +
        gray[idx + W - 1] +
        2 * gray[idx + W] +
        gray[idx + W + 1];
      gx[idx] = dx;
      gy[idx] = dy;
      mag[idx] = Math.hypot(dx, dy);
    }
  }

  const sampleRegion = (x0: number, y0: number, x1: number, y1: number): RGB[] => {
    const out: RGB[] = [];
    for (let y = Math.floor(y0 * H); y < Math.floor(y1 * H); y++) {
      for (let x = Math.floor(x0 * W); x < Math.floor(x1 * W); x++) {
        const idx = (y * W + x) * 4;
        out.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
      }
    }
    return out;
  };

  // 1. TOP REGION -> Outdoor vs Indoor & Day / Evening / Night
  const topPixels = sampleRegion(0.05, 0, 0.95, 0.2);
  let skyBlueCount = 0;
  let warmSunsetCount = 0;
  let avgTopLum = 0;
  for (const p of topPixels) {
    const hsl = rgbToHsl(p);
    avgTopLum += hsl.l;
    if (hsl.h >= 185 && hsl.h <= 235 && hsl.s > 0.2 && hsl.l > 0.45) skyBlueCount++;
    if (hsl.h >= 12 && hsl.h <= 48 && hsl.s > 0.35 && hsl.l > 0.3 && hsl.l < 0.72) warmSunsetCount++;
  }
  avgTopLum /= Math.max(1, topPixels.length);
  const skyRatio = skyBlueCount / Math.max(1, topPixels.length);
  const sunsetRatio = warmSunsetCount / Math.max(1, topPixels.length);

  // 2. BOTTOM REGION -> Stage Floor Carpet
  const floorPixels = sampleRegion(0.15, 0.82, 0.85, 0.98);
  let greenFloor = 0;
  let redFloor = 0;
  let whiteFloor = 0;
  let darkFloor = 0;
  let warmFloor = 0;
  for (const p of floorPixels) {
    const hsl = rgbToHsl(p);
    if (hsl.h >= 68 && hsl.h <= 155 && hsl.s > 0.22 && hsl.l > 0.14 && hsl.l < 0.65) greenFloor++;
    else if ((hsl.h <= 16 || hsl.h >= 340) && hsl.s > 0.35 && hsl.l > 0.15 && hsl.l < 0.58) redFloor++;
    else if (hsl.l > 0.78 && hsl.s < 0.22) whiteFloor++;
    else if (hsl.l < 0.2) darkFloor++;
    else if (hsl.h >= 22 && hsl.h <= 52 && hsl.l > 0.45) warmFloor++;
  }
  const fTotal = Math.max(1, floorPixels.length);
  let stageFinish: StageFinish = 'white-carpet';
  if (redFloor / fTotal > 0.22) stageFinish = 'red-carpet';
  else if (greenFloor / fTotal > 0.28) stageFinish = 'grass-carpet';
  else if (whiteFloor / fTotal > 0.32) stageFinish = 'glossy-white';
  else if (darkFloor / fTotal > 0.45) stageFinish = 'black-carpet';
  else if (warmFloor / fTotal > 0.28) stageFinish = 'champagne-carpet';

  const venueEnvironment: VenueEnvironment =
    skyRatio > 0.16 || greenFloor / fTotal > 0.35 ? 'outdoor' : 'indoor';
  const timeOfDay: TimeOfDay =
    avgTopLum < 0.24 ? 'night' : sunsetRatio > 0.28 || avgTopLum < 0.48 ? 'evening' : 'day';

  // 3. BACKDROP SHAPE DETECTION (Ring vs Shimmer Wall vs Multi-Panel Ordered Sequence!)
  // 3A. Circular Ring Hough-like Radial Edge Score
  let bestRingScore = 0;
  for (const rFrac of [0.22, 0.26, 0.3, 0.34]) {
    const rad = rFrac * W;
    const cx = W * 0.5;
    const cy = H * 0.47;
    let aligned = 0;
    const samples = 48;
    for (let k = 0; k < samples; k++) {
      const ang = (k / samples) * Math.PI * 2;
      const sx = Math.round(cx + Math.cos(ang) * rad);
      const sy = Math.round(cy + Math.sin(ang) * rad);
      if (sx > 2 && sx < W - 2 && sy > 2 && sy < H - 2) {
        const idx = sy * W + sx;
        if (mag[idx] > 0.22) {
          // Check if edge normal aligns radially with the circle
          const dot = Math.abs((gx[idx] * Math.cos(ang) + gy[idx] * Math.sin(ang)) / (mag[idx] + 0.001));
          if (dot > 0.72) aligned++;
        }
      }
    }
    bestRingScore = Math.max(bestRingScore, aligned / samples);
  }

  // 3B. Shimmer Sequin Wall High-Frequency Texture Score (in center zone)
  let highFreqShimmer = 0;
  let shimmerSamples = 0;
  for (let y = Math.floor(H * 0.28); y < Math.floor(H * 0.7); y += 2) {
    for (let x = Math.floor(W * 0.32); x < Math.floor(W * 0.68); x += 2) {
      const idx = y * W + x;
      const lap = Math.abs(4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - W] - gray[idx + W]);
      if (lap > 0.24) highFreqShimmer++;
      shimmerSamples++;
    }
  }
  const shimmerRatio = highFreqShimmer / Math.max(1, shimmerSamples);

  // 3C. 3-Column Backdrop Panel Segmentation (Left, Center, Right)
  const analyzeZone = (x0: number, x1: number) => {
    const px = sampleRegion(x0, 0.34, x1, 0.72);
    const domColor = dominantZoneColor(px);
    const hex = rgbToHex(domColor);

    // Detect vertical fluted ribbing (strong |gx| vs weak |gy|)
    let vertEdge = 0;
    let horizEdge = 0;
    for (let y = Math.floor(H * 0.36); y < Math.floor(H * 0.7); y += 2) {
      for (let x = Math.floor(W * x0) + 2; x < Math.floor(W * x1) - 2; x += 2) {
        const idx = y * W + x;
        vertEdge += Math.abs(gx[idx]);
        horizEdge += Math.abs(gy[idx]);
      }
    }
    const isFluted = vertEdge > horizEdge * 1.48 && vertEdge > 18;

    // Detect top-edge contour across this column band (flat = square, dome = arch)
    const cols = 7;
    const topYs: number[] = [];
    for (let c = 0; c < cols; c++) {
      const cx = Math.floor(W * (x0 + ((c + 0.5) / cols) * (x1 - x0)));
      let foundY = Math.floor(H * 0.3);
      for (let y = Math.floor(H * 0.14); y < Math.floor(H * 0.55); y++) {
        const idx = (y * W + cx) * 4;
        const p = { r: data[idx], g: data[idx + 1], b: data[idx + 2] };
        if (colorDist(p, domColor) < 58) {
          foundY = y;
          break;
        }
      }
      topYs.push(foundY);
    }
    const edgeAvg = (topYs[0] + topYs[cols - 1]) / 2;
    const midY = topYs[Math.floor(cols / 2)];
    // If middle starts noticeably higher (smaller Y) than left/right edges -> curved Arch! Otherwise -> Square!
    const domeDrop = edgeAvg - midY;
    const kind: ModularPanelKind = domeDrop > 4.5 ? 'chiara-arch' : 'square-panel';
    const finish: PanelFinish = isFluted ? 'fluted' : 'matte';

    return { domColor, hex, kind, finish, domeDrop };
  };

  const leftZone = analyzeZone(0.18, 0.38);
  const centerZone = analyzeZone(0.39, 0.61);
  const rightZone = analyzeZone(0.62, 0.82);

  // Check if the 3 zones look like distinct multi-panels (color contrast between left/center/right)
  const diffLC = colorDist(leftZone.domColor, centerZone.domColor);
  const diffCR = colorDist(centerZone.domColor, rightZone.domColor);
  const diffLR = colorDist(leftZone.domColor, rightZone.domColor);
  const looksMultiPanel = diffLC > 26 || diffCR > 26 || diffLR > 28;

  // 4. EXTRACT DOMINANT BALLOON PALETTE (Upper/Outer Arch Area)
  const decorPixels = sampleRegion(0.08, 0.12, 0.92, 0.78).filter((p) => {
    const hsl = rgbToHsl(p);
    const isSky = hsl.h >= 190 && hsl.h <= 230 && hsl.s > 0.25 && hsl.l > 0.58;
    const isDeadShadow = hsl.l < 0.09;
    return !isSky && !isDeadShadow;
  });
  const vibrantPixels = decorPixels.filter((p) => {
    const hsl = rgbToHsl(p);
    return hsl.s > 0.16 || hsl.l > 0.82;
  });
  const clustered = extractPalette(vibrantPixels.length > 60 ? vibrantPixels : decorPixels, 4);
  const extractedHex = clustered.map(rgbToHex);
  const balloonColors = [...extractedHex];
  while (balloonColors.length < 5) {
    balloonColors.push(balloonColors.length === 3 ? '#ffffff' : '#d4af37');
  }
  const balloonColorCount = Math.max(2, Math.min(4, extractedHex.length));

  let hasPastel = false;
  let hasJungleGreen = false;
  let hasPinkOrLilac = false;
  for (const c of clustered) {
    const hsl = rgbToHsl(c);
    if (hsl.l > 0.65 && hsl.s > 0.18) hasPastel = true;
    if (hsl.h >= 75 && hsl.h <= 155 && hsl.s > 0.25) hasJungleGreen = true;
    if (hsl.h >= 260 && hsl.h <= 355 && hsl.s > 0.2) hasPinkOrLilac = true;
  }

  // 5. DECIDE FINAL BACKDROP ARCHITECTURE FROM DETECTED FEATURES!
  let backdropType: BackdropType = 'chiara-triple';
  let customPanels: BackdropPanel[] = [];
  let detectedBackdropLabel = 'Triple Arches';

  if (bestRingScore > 0.44 && shimmerRatio > 0.2) {
    backdropType = 'ring-shimmer';
    detectedBackdropLabel = 'Ring + Shimmer Wall';
  } else if (bestRingScore > 0.44) {
    backdropType = 'ring';
    detectedBackdropLabel = 'Circular Ring';
  } else if (shimmerRatio > 0.26 && !looksMultiPanel) {
    backdropType = 'shimmer-wall';
    detectedBackdropLabel = 'Shimmer Sequin Wall';
  } else if (looksMultiPanel) {
    // Build an exact 3-panel Custom Ordered Backdrop matching each zone's detected shape, fluting & color!
    backdropType = 'none';
    const ts = Date.now();
    const lKind = leftZone.kind;
    const cKind = centerZone.domeDrop > 2.5 ? 'chiara-arch' : centerZone.kind;
    const rKind = rightZone.kind;

    const shortName = (k: ModularPanelKind) =>
      k === 'square-panel' ? 'Square' : k === 'wave-arch' ? 'Wave' : 'Arch';
    detectedBackdropLabel = `${shortName(lKind)} · ${shortName(cKind)} · ${shortName(rKind)}`;

    customPanels = [
      {
        id: `auto-l-${ts}`,
        kind: lKind,
        label: lKind === 'square-panel' ? 'Left Square Panel' : 'Left Arch Panel',
        width: 3.4,
        height: 6.8,
        x: -3.05,
        z: -0.14,
        color: leftZone.hex,
        finish: leftZone.finish,
      },
      {
        id: `auto-c-${ts}`,
        kind: cKind,
        label: cKind === 'square-panel' ? 'Center Square Panel' : 'Center Arch Panel',
        width: 4.2,
        height: 8.0,
        x: 0,
        z: 0.04,
        color: centerZone.hex,
        finish: centerZone.finish,
      },
      {
        id: `auto-r-${ts}`,
        kind: rKind,
        label: rKind === 'square-panel' ? 'Right Square Panel' : 'Right Arch Panel',
        width: 3.5,
        height: 7.3,
        x: 3.1,
        z: -0.12,
        color: rightZone.hex,
        finish: rightZone.finish,
      },
    ];
  } else {
    backdropType = 'chiara-triple';
    detectedBackdropLabel = 'Triple Chiara Arches';
  }

  const balloonFinish: BalloonFinish = hasPastel
    ? 'pearl'
    : timeOfDay === 'night'
    ? 'chrome'
    : 'mixed';

  const balloonAttachments: BalloonAttachmentType[] = [];
  if (hasJungleGreen) balloonAttachments.push('tropical-leaves', 'climbers');
  else if (hasPinkOrLilac) balloonAttachments.push('butterflies', 'floral-tucks');
  else if (timeOfDay === 'night') balloonAttachments.push('stars-sparkles');

  const patch: Partial<EventState> = {
    eventTitle: `Matched: ${file.name.replace(/\.[^.]+$/, '').slice(0, 22)}`,
    venueEnvironment,
    timeOfDay: 'evening',
    stageWidth: 16,
    stageDepth: 10,
    stageHeight: venueEnvironment === 'outdoor' ? 0.6 : 1.25,
    stageFinish,
    stageLedEdge: timeOfDay === 'night',
    stageLedColor: extractedHex[0] || '#d4af37',
    backdropType,
    backdropSizeFt: 8,
    backdropFrameColor:
      backdropType === 'ring' || backdropType === 'ring-shimmer' ? '#d4af37' : leftZone.hex,
    backdropPanelColor: centerZone.hex,
    backdropAccentColor: rightZone.hex,
    backdropInnerFill: backdropType !== 'ring',
    ringDrapeEnabled: backdropType === 'ring' && hasJungleGreen,
    ringDrapeStyle: 'flowing',
    ringDrapeColor: extractedHex[0] || '#0c5c39',
    backCurtainType: venueEnvironment === 'indoor' ? 'pleated-sheer' : 'none',
    backCurtainColor: '#ffffff',
    fairyLightsEnabled: timeOfDay !== 'day',
    customPanels,
    selectedPanelId: null,
    balloonsEnabled: true,
    balloonColorCount,
    balloonColors,
    balloonFullness: 'lush',
    balloonFinish,
    balloonLayout: customPanels.length > 0 || hasPastel ? 'full-arch' : 'asymmetric-arch',
    balloonAttachments,
    attachmentColor: hasPinkOrLilac ? '#ffffff' : '#d4af37',
    neonEnabled: true,
    signStyle: timeOfDay === 'day' && hasPastel ? 'vinyl-sticker' : 'neon',
    signFont: hasPastel ? 'brush' : 'script',
    neonText: 'Happy Birthday',
    signSubtext: 'LUMOS',
    neonColor: timeOfDay === 'day' && hasPastel ? '#d4af37' : '#fff4d2',
    neonOffsetX: 0,
    neonHeightOffset: 0.35,
    signItems: [
      {
        id: `sign-photo-${Date.now()}`,
        style: timeOfDay === 'day' && hasPastel ? 'vinyl-sticker' : 'neon',
        font: hasPastel ? 'brush' : 'script',
        text: 'Happy Birthday',
        subtext: 'LUMOS',
        color: timeOfDay === 'day' && hasPastel ? '#d4af37' : '#fff4d2',
        scale: 1,
        offsetX: 0,
        offsetY: 0.35,
      },
    ],
    selectedSignId: null,
    seatingEnabled: false,
    props: [
      {
        id: `mp-p1-${Date.now()}`,
        type: 'plinth',
        label: 'Center Plinth',
        x: 0,
        z: 1.6,
        rotationY: 0,
        scale: 0.95,
        color: hasJungleGreen ? '#7c4a26' : '#ffffff',
        plinthStyle: hasJungleGreen ? 'wood-bark' : 'fluted',
      },
      {
        id: `mp-cake-${Date.now()}`,
        type: 'cake',
        label: '3-Tier Cake',
        x: 0,
        z: 1.6,
        rotationY: 0,
        scale: 0.95,
        color: '#faf4e8',
      },
      {
        id: `mp-fl-${Date.now()}`,
        type: 'floral-urn',
        label: 'Floral Accent',
        x: 3.4,
        z: 1.6,
        rotationY: 0,
        scale: 0.85,
        color: leftZone.hex,
      },
    ],
  };

  const detectedSummary = `${detectedBackdropLabel} · ${stageFinish.replace('-', ' ')}`;
  return {
    patch,
    extractedColors: extractedHex,
    detectedSummary,
    detectedBackdropLabel,
  };
}
