import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Realistic plush woven carpet texture for Red / Green / White / Black / Champagne carpets */
export function getCarpetTexture(baseHex: string, speckleDark: string, speckleLight: string): THREE.CanvasTexture {
  const key = `carpet-${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Fine woven fiber grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 6500; i++) {
    const x = Math.floor(rand() * 256);
    const y = Math.floor(rand() * 256);
    ctx.fillStyle = rand() > 0.5 ? speckleLight : speckleDark;
    ctx.globalAlpha = 0.08 + rand() * 0.14;
    ctx.fillRect(x, y, 2, 1);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export interface GrassPBRMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

let cachedGrassPBR: GrassPBRMaps | null = null;

/** Generates a seamlessly tileable PBR Grass Turf set: Albedo + Height/Bump + Sobel Normal + Roughness */
export function getGrassPBRMaps(repeatX = 8, repeatY = 5): GrassPBRMaps {
  if (!cachedGrassPBR) {
    const size = 256;
    const [albedoCanvas, aCtx] = makeCanvas(size);
    const [heightCanvas, hCtx] = makeCanvas(size);
    const [roughCanvas, rCtx] = makeCanvas(size);

    // Base soil/turf underlayer
    aCtx.fillStyle = '#1d471f';
    aCtx.fillRect(0, 0, size, size);

    hCtx.fillStyle = '#181818';
    hCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#f2f2f2';
    rCtx.fillRect(0, 0, size, size);

    const greens = ['#1d4f20', '#286429', '#357b32', '#47943a', '#235924', '#5aa144', '#2e6f2c'];
    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Draw 11,000 layered grass blades across albedo, height, and roughness synchronously (with tile wrap!)
    for (let i = 0; i < 11000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 3 + rand() * 6.5;
      const lean = (rand() - 0.5) * 4.2;
      const width = 0.85 + rand() * 1.1;
      const color = greens[Math.floor(rand() * greens.length)];
      const tipBright = Math.floor(135 + rand() * 120);
      const roughVal = Math.floor(185 + rand() * 60);

      // Wrap across tile edges so repeats are seamless
      const offsets: [number, number][] = [[0, 0]];
      if (x < 10) offsets.push([size, 0]);
      if (x > size - 10) offsets.push([-size, 0]);
      if (y < 10) offsets.push([0, size]);
      if (y > size - 10) offsets.push([0, -size]);

      for (const [ox, oy] of offsets) {
        const bx = x + ox;
        const by = y + oy;

        // Albedo blade
        aCtx.strokeStyle = color;
        aCtx.lineWidth = width;
        aCtx.beginPath();
        aCtx.moveTo(bx, by);
        aCtx.lineTo(bx + lean, by - len);
        aCtx.stroke();

        // Height blade (gradient from darker base to bright elevated blade tip)
        const hGrad = hCtx.createLinearGradient(bx, by, bx + lean, by - len);
        hGrad.addColorStop(0, 'rgb(55,55,55)');
        hGrad.addColorStop(1, `rgb(${tipBright},${tipBright},${tipBright})`);
        hCtx.strokeStyle = hGrad;
        hCtx.lineWidth = width + 0.3;
        hCtx.beginPath();
        hCtx.moveTo(bx, by);
        hCtx.lineTo(bx + lean, by - len);
        hCtx.stroke();

        // Roughness blade
        rCtx.strokeStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rCtx.lineWidth = width;
        rCtx.beginPath();
        rCtx.moveTo(bx, by);
        rCtx.lineTo(bx + lean, by - len);
        rCtx.stroke();
      }
    }

    // Compute Sobel tangent-space Normal Map directly from heightCanvas (with seamless toroidal wrap!)
    const hData = hCtx.getImageData(0, 0, size, size).data;
    const [normalCanvas, nCtx] = makeCanvas(size);
    const nImg = nCtx.createImageData(size, size);
    const nData = nImg.data;
    const strength = 3.2;

    const sampleH = (px: number, py: number) => {
      const wx = ((px % size) + size) % size;
      const wy = ((py % size) + size) % size;
      return hData[(wy * size + wx) * 4] / 255;
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const tl = sampleH(x - 1, y - 1);
        const t = sampleH(x, y - 1);
        const tr = sampleH(x + 1, y - 1);
        const l = sampleH(x - 1, y);
        const r = sampleH(x + 1, y);
        const bl = sampleH(x - 1, y + 1);
        const b = sampleH(x, y + 1);
        const br = sampleH(x + 1, y + 1);

        const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

        let nx = -dX * strength;
        let ny = -dY * strength;
        let nz = 1.0;
        const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        const idx = (y * size + x) * 4;
        nData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        nData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nData[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);

    const configure = (canvas: HTMLCanvasElement, isSRGB: boolean) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 8;
      if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    cachedGrassPBR = {
      map: configure(albedoCanvas, true),
      normalMap: configure(normalCanvas, false),
      bumpMap: configure(heightCanvas, false),
      roughnessMap: configure(roughCanvas, false),
    };
  }

  const cloneWithRepeat = (tex: THREE.CanvasTexture) => {
    const c = tex.clone();
    c.repeat.set(repeatX, repeatY);
    c.needsUpdate = true;
    return c;
  };

  return {
    map: cloneWithRepeat(cachedGrassPBR.map),
    normalMap: cloneWithRepeat(cachedGrassPBR.normalMap),
    bumpMap: cloneWithRepeat(cachedGrassPBR.bumpMap),
    roughnessMap: cloneWithRepeat(cachedGrassPBR.roughnessMap),
  };
}

/** Lush artificial grass / turf carpet texture (legacy albedo accessor) */
export function getGrassTurfTexture(): THREE.CanvasTexture {
  return getGrassPBRMaps(8, 5).map;
}

/** White luxury vinyl with subtle black diamond accents (matching @lumos_eventz safari floor) */
export function getCheckeredVinylTexture(): THREE.CanvasTexture {
  const key = 'checkered-vinyl';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#f4f0e8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#1b1b22';
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const offset = (y / step) % 2 === 0 ? 0 : step / 2;
      const cx = (x + offset + step / 2) % 256;
      const cy = y + step / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx + 4, cy);
      ctx.lineTo(cx, cy + 4);
      ctx.lineTo(cx - 4, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Natural rustic wood-bark texture for Jungle / Safari cylinder plinths */
export function getWoodBarkTexture(): THREE.CanvasTexture {
  const key = 'wood-bark';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#704222';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const w = 1.5 + rand() * 4.5;
    ctx.fillStyle = rand() > 0.45 ? '#4c2b15' : '#965d34';
    ctx.globalAlpha = 0.35 + rand() * 0.4;
    ctx.fillRect(x, 0, w, 256);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}
