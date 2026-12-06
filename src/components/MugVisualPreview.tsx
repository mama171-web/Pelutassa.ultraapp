import React, { useEffect, useRef, useState } from 'react';
import { PastelColor, Language } from '../types';

export type LivingRoomSceneId = 'oak' | 'scandi' | 'walnut' | 'marble';

interface MugVisualPreviewProps {
  photoUrl: string;
  petName: string;
  interiorColor: PastelColor;
  colorLabel: string;
  size?: 'mini' | 'md' | 'lg';
  scene?: LivingRoomSceneId;
  onSceneChange?: (scene: LivingRoomSceneId) => void;
  sceneLabels?: { oak: string; scandi: string; walnut: string; marble: string };
  currentLang?: Language;
  photoZoom?: number;
  focusX?: number; // 0..100 horizontal focal center
  focusY?: number; // 0..100 vertical focal center
  mugFont?: string;
}

interface SceneCalibration {
  src: string;
  mugLeft: number;
  mugRight: number;
  mugTopRimY: number;
  mugBottomY: number;
  bowlCx: number;
  bowlCy: number;
  bowlRx: number;
  bowlRy: number;
  printWidthRatio: number;
  printTopY: number;
  printHeight: number;
  curveDepthPx: number;
  cameraZoom: number;
  cameraCx: number;
  cameraCy: number;
}

const SCENES: Record<LivingRoomSceneId, SceneCalibration> = {
  oak: {
    src: '/images/escenarios/mesa-roble.jpg',
    mugLeft: 0.3625,
    mugRight: 0.6333,
    mugTopRimY: 0.362,
    mugBottomY: 0.818,
    bowlCx: 0.498,
    bowlCy: 0.386,
    bowlRx: 0.128,
    bowlRy: 0.025,
    printWidthRatio: 0.72,
    printTopY: 0.442,
    printHeight: 0.322,
    curveDepthPx: 14,
    cameraZoom: 1.54,
    cameraCx: 0.538,
    cameraCy: 0.57,
  },
  scandi: {
    src: '/images/escenarios/mesa-nordica.jpg',
    mugLeft: 0.398,
    mugRight: 0.58,
    mugTopRimY: 0.417,
    mugBottomY: 0.758,
    bowlCx: 0.491,
    bowlCy: 0.438,
    bowlRx: 0.084,
    bowlRy: 0.02,
    printWidthRatio: 0.74,
    printTopY: 0.474,
    printHeight: 0.252,
    curveDepthPx: 10,
    cameraZoom: 1.76,
    cameraCx: 0.524,
    cameraCy: 0.578,
  },
  walnut: {
    src: '/images/escenarios/mesa-nogal.jpg',
    mugLeft: 0.372,
    mugRight: 0.628,
    mugTopRimY: 0.325,
    mugBottomY: 0.785,
    bowlCx: 0.501,
    bowlCy: 0.352,
    bowlRx: 0.118,
    bowlRy: 0.024,
    printWidthRatio: 0.72,
    printTopY: 0.41,
    printHeight: 0.312,
    curveDepthPx: 12,
    cameraZoom: 1.52,
    cameraCx: 0.535,
    cameraCy: 0.556,
  },
  marble: {
    src: '/images/escenarios/mesa-marmol.jpg',
    mugLeft: 0.365,
    mugRight: 0.625,
    mugTopRimY: 0.348,
    mugBottomY: 0.812,
    bowlCx: 0.495,
    bowlCy: 0.375,
    bowlRx: 0.122,
    bowlRy: 0.026,
    printWidthRatio: 0.72,
    printTopY: 0.43,
    printHeight: 0.32,
    curveDepthPx: 13,
    cameraZoom: 1.54,
    cameraCx: 0.535,
    cameraCy: 0.568,
  },
};

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLCanvasElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1,
  focusX = 50,
  focusY = 50
) {
  const sw0 = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sh0 = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (!sw0 || !sh0) return;

  const srcAspect = sw0 / sh0;
  const dstAspect = dw / dh;

  let baseW = sw0;
  let baseH = sh0;

  if (srcAspect > dstAspect) {
    baseW = sh0 * dstAspect;
  } else {
    baseH = sw0 / dstAspect;
  }

  const sw = baseW / Math.max(1, zoom);
  const sh = baseH / Math.max(1, zoom);

  // Center source crop around focal point (focusX%, focusY%) and clamp cleanly inside source bounds
  const targetCx = (Math.max(0, Math.min(100, focusX)) / 100) * sw0;
  const targetCy = (Math.max(0, Math.min(100, focusY)) / 100) * sh0;

  const sx = Math.max(0, Math.min(sw0 - sw, targetCx - sw / 2));
  const sy = Math.max(0, Math.min(sh0 - sh, targetCy - sh / 2));

  ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
}

export const MugVisualPreview: React.FC<MugVisualPreviewProps> = ({
  photoUrl,
  petName,
  interiorColor,
  colorLabel,
  size = 'lg',
  scene: externalScene,
  onSceneChange,
  sceneLabels,
  currentLang = 'es',
  photoZoom = 1,
  focusX = 50,
  focusY = 46,
  mugFont = 'quicksand',
}) => {
  const [internalScene, setInternalScene] = useState<LivingRoomSceneId>('oak');
  const activeSceneId = externalScene ?? internalScene;
  const setScene = onSceneChange ?? setInternalScene;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sceneReady, setSceneReady] = useState(false);

  const sceneImgCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const petImgCacheRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    let cancelled = false;
    const cal = SCENES[activeSceneId];

    const loadImage = (
      src: string,
      cache: Record<string, HTMLImageElement>
    ): Promise<HTMLImageElement> => {
      if (cache[src] && cache[src].complete && cache[src].naturalWidth > 0) {
        return Promise.resolve(cache[src]);
      }
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => {
          cache[src] = img;
          resolve(img);
        };
        img.onerror = (err) => reject(err);
        img.src = src;
      });
    };

    const renderScene = (
      bgImg: HTMLImageElement,
      petImg: HTMLImageElement | null
    ) => {
      if (cancelled || size === 'mini') return;

      const outCanvas = canvasRef.current;
      if (!outCanvas) return;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) return;

      const W = 1200;
      const H = 896;
      if (outCanvas.width !== W || outCanvas.height !== H) {
        outCanvas.width = W;
        outCanvas.height = H;
      }

      // Render calibrated full scene on offscreen canvas, then apply camera close-up crop onto visible canvas
      const sceneCanvas = document.createElement('canvas');
      sceneCanvas.width = W;
      sceneCanvas.height = H;
      const ctx = sceneCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, W, H);

      // 1. Base photorealistic living room photograph
      ctx.drawImage(bgImg, 0, 0, W, H);

      // 2. Ceramic glazed pastel interior bowl tint (preserves crisp white outer porcelain lip)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(
        cal.bowlCx * W,
        (cal.bowlCy + 0.0022) * H,
        cal.bowlRx * 0.965 * W,
        cal.bowlRy * 0.88 * H,
        0,
        0,
        Math.PI * 2
      );
      ctx.clip();

      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = interiorColor.hex;
      ctx.fillRect(
        (cal.bowlCx - cal.bowlRx - 0.02) * W,
        (cal.bowlCy - cal.bowlRy - 0.02) * H,
        (cal.bowlRx * 2 + 0.04) * W,
        (cal.bowlRy * 2 + 0.04) * H
      );

      // Realistic inner wall lighting: left side slightly shaded, right inner curve catching daylight
      const rimGrad = ctx.createLinearGradient(
        (cal.bowlCx - cal.bowlRx) * W,
        cal.bowlCy * H,
        (cal.bowlCx + cal.bowlRx) * W,
        cal.bowlCy * H
      );
      rimGrad.addColorStop(0, 'rgba(15, 23, 42, 0.14)');
      rimGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.02)');
      rimGrad.addColorStop(0.82, 'rgba(255, 255, 255, 0.18)');
      rimGrad.addColorStop(1, 'rgba(15, 23, 42, 0.05)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = rimGrad;
      ctx.fillRect(
        (cal.bowlCx - cal.bowlRx) * W,
        (cal.bowlCy - cal.bowlRy) * H,
        cal.bowlRx * 2 * W,
        cal.bowlRy * 2 * H
      );
      ctx.restore();

      // 3. Offscreen artwork canvas adapting print frame geometry to uploaded photo orientation
      const artW = 480;
      const artH = 540;
      const artCanvas = document.createElement('canvas');
      artCanvas.width = artW;
      artCanvas.height = artH;
      const actx = artCanvas.getContext('2d');

      if (actx) {
        actx.clearRect(0, 0, artW, artH);
        actx.imageSmoothingEnabled = true;
        actx.imageSmoothingQuality = 'high';

        const natRatio =
          petImg && petImg.naturalHeight > 0 ? petImg.naturalWidth / petImg.naturalHeight : 1;

        let frameW = 382;
        let frameH = 382;
        let frameY = 12;

        if (natRatio < 0.88) {
          // Vertical / portrait upload: give taller vertical breathing room so head/ears never crop out
          frameH = 396;
          frameW = Math.max(296, Math.min(372, Math.round(frameH * natRatio)));
          frameY = 10;
        } else if (natRatio > 1.15) {
          // Wide landscape upload: adapt width up so full body / playful pose stays visible
          frameW = 420;
          frameH = Math.max(280, Math.min(362, Math.round(frameW / natRatio)));
          frameY = 12 + Math.round((384 - frameH) * 0.42);
        }

        const frameX = Math.round((artW - frameW) / 2);
        const radius = 16;

        if (petImg) {
          // Borderless photographic sublimation print adapted to pet aspect & focal point
          actx.save();
          actx.beginPath();
          actx.roundRect(frameX, frameY, frameW, frameH, radius);
          actx.clip();
          drawCoverImage(actx, petImg, frameX, frameY, frameW, frameH, photoZoom, focusX, focusY);
          actx.restore();
        } else {
          actx.fillStyle = '#F3E8E8';
          actx.beginPath();
          actx.roundRect(frameX, frameY, frameW, frameH, radius);
          actx.fill();
        }

        // Authentic brushed ceramic lettering for the pet's name
        const displayName = (petName || 'Buddy').trim().slice(0, 18);
        const nameY = Math.min(artH - 42, frameY + frameH + 58);
        actx.save();
        const fontFamilies: Record<string, string> = {
          quicksand: '"Quicksand", sans-serif',
          fredoka: '"Fredoka", sans-serif',
          sniglet: '"Sniglet", cursive',
          baloo: '"Baloo 2", cursive',
        };
        const selectedFamily = fontFamilies[mugFont] || '"Quicksand", sans-serif';
        actx.font = `800 58px ${selectedFamily}`;
        actx.textAlign = 'center';
        actx.textBaseline = 'middle';
        actx.fillStyle = '#1E2942';
        actx.fillText(displayName, artW / 2, nameY);
        actx.restore();

        // 4. Cylindrical warp onto an offscreen patch matching the exact blank porcelain mug area
        const mugCenterPx = ((cal.mugLeft + cal.mugRight) / 2) * W;
        const mugWidthPx = (cal.mugRight - cal.mugLeft) * W;
        const targetWidth = mugWidthPx * cal.printWidthRatio;
        const targetStartX = Math.round(mugCenterPx - targetWidth / 2);
        const targetTopY = Math.round(cal.printTopY * H);
        const targetHeight = Math.round(cal.printHeight * H);
        const patchW = Math.max(1, Math.ceil(targetWidth));
        const patchH = Math.max(1, Math.ceil(targetHeight + cal.curveDepthPx + 4));

        // Sample the real blank ceramic mug lighting underneath BEFORE placing artwork
        const mugBgData = ctx.getImageData(targetStartX, targetTopY, patchW, patchH);
        const bgPixels = mugBgData.data;

        // Measure lit porcelain reference brightness (85th percentile luminance of blank mug)
        const lumSamples: number[] = [];
        for (let py = 0; py < patchH; py += 4) {
          for (let px = 0; px < patchW; px += 4) {
            const i = (py * patchW + px) * 4;
            lumSamples.push(0.299 * bgPixels[i] + 0.587 * bgPixels[i + 1] + 0.114 * bgPixels[i + 2]);
          }
        }
        lumSamples.sort((a, b) => a - b);
        const refLitLum = Math.max(185, lumSamples[Math.floor(lumSamples.length * 0.85)] || 232);

        // Compute per-column porcelain curvature light ratio
        const colLight = new Float32Array(patchW);
        for (let px = 0; px < patchW; px++) {
          let sum = 0;
          let cnt = 0;
          for (let py = Math.floor(patchH * 0.12); py < Math.floor(patchH * 0.85); py += 2) {
            const i = (py * patchW + px) * 4;
            sum += 0.299 * bgPixels[i] + 0.587 * bgPixels[i + 1] + 0.114 * bgPixels[i + 2];
            cnt++;
          }
          const avgLum = cnt > 0 ? sum / cnt : refLitLum;
          // Keep center sunlit areas natural (~1.0), gracefully wrap into shadow near handle (~0.77)
          colLight[px] = Math.max(0.76, Math.min(1.04, avgLum / refLitLum));
        }

        const printLayer = document.createElement('canvas');
        printLayer.width = patchW;
        printLayer.height = patchH;
        const pctx = printLayer.getContext('2d', { willReadFrequently: true });

        if (pctx) {
          pctx.imageSmoothingEnabled = true;
          pctx.imageSmoothingQuality = 'high';

          const slices = 140;
          for (let i = 0; i < slices; i++) {
            const t0 = i / slices;
            const t1 = (i + 1) / slices;
            const maxAngle = Math.PI * 0.35;
            const a0 = (t0 - 0.5) * 2 * maxAngle;
            const a1 = (t1 - 0.5) * 2 * maxAngle;

            const normX0 = (Math.sin(a0) / Math.sin(maxAngle) + 1) / 2;
            const normX1 = (Math.sin(a1) / Math.sin(maxAngle) + 1) / 2;

            const destX = normX0 * targetWidth;
            const destW = Math.max(1, (normX1 - normX0) * targetWidth + 0.65);

            const tMid = (t0 + t1) / 2;
            const angleMid = (tMid - 0.5) * 2 * maxAngle;
            const curveY =
              cal.curveDepthPx * ((Math.cos(angleMid) - Math.cos(maxAngle)) / (1 - Math.cos(maxAngle)));

            const sx = t0 * artW;
            const sw = (t1 - t0) * artW;
            pctx.drawImage(artCanvas, sx, 0, sw, artH, destX, curveY, destW, targetHeight);
          }

          // Transfer real porcelain shading & subtle ceramic micro-texture onto every printed pixel
          const printData = pctx.getImageData(0, 0, patchW, patchH);
          const pd = printData.data;

          for (let py = 0; py < patchH; py++) {
            for (let px = 0; px < patchW; px++) {
              const i = (py * patchW + px) * 4;
              const alpha = pd[i + 3];
              if (alpha === 0) continue;

              const bgLum = 0.299 * bgPixels[i] + 0.587 * bgPixels[i + 1] + 0.114 * bgPixels[i + 2];
              const localRatio = Math.max(0.75, Math.min(1.05, bgLum / refLitLum));
              const shade = colLight[px] * 0.68 + localRatio * 0.32;

              // Sublimated ink absorbs slightly into porcelain glaze (+4% warm ceramic sheen)
              pd[i] = Math.min(255, Math.round(pd[i] * shade + bgPixels[i] * 0.035));
              pd[i + 1] = Math.min(255, Math.round(pd[i + 1] * shade + bgPixels[i + 1] * 0.035));
              pd[i + 2] = Math.min(255, Math.round(pd[i + 2] * shade + bgPixels[i + 2] * 0.035));
              // Blend ink smoothly at 95% opacity so micro-porcelain texture peeks subtly
              pd[i + 3] = Math.round(alpha * 0.96);
            }
          }

          pctx.putImageData(printData, 0, 0);
          ctx.drawImage(printLayer, targetStartX, targetTopY);
        }

        // 5. Realistic glossy ceramic window reflection passing OVER the printed design & mug body
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const mugTopPx = cal.mugTopRimY * H;
        const mugBodyH = (cal.mugBottomY - cal.mugTopRimY) * H;
        const glossX = (cal.mugLeft + (cal.mugRight - cal.mugLeft) * 0.12) * W;
        const glossW = mugWidthPx * 0.16;

        const glossGrad = ctx.createLinearGradient(glossX, 0, glossX + glossW, 0);
        glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        glossGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.26)');
        glossGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.32)');
        glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = glossGrad;
        ctx.fillRect(glossX, mugTopPx + 14, glossW, mugBodyH - 22);

        // Soft secondary right-shoulder specular reflection
        const gloss2X = (cal.mugLeft + (cal.mugRight - cal.mugLeft) * 0.78) * W;
        const gloss2W = mugWidthPx * 0.07;
        const gloss2Grad = ctx.createLinearGradient(gloss2X, 0, gloss2X + gloss2W, 0);
        gloss2Grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        gloss2Grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
        gloss2Grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gloss2Grad;
        ctx.fillRect(gloss2X, mugTopPx + 20, gloss2W, mugBodyH - 36);

        ctx.restore();
      }

      // Close-up camera crop so the personalized mug fills the preview clearly
      const activeCamZoom = size === 'lg' ? cal.cameraZoom : Math.max(1.25, cal.cameraZoom * 0.88);
      const cropW = W / activeCamZoom;
      const cropH = H / activeCamZoom;
      const cropX = Math.max(0, Math.min(W - cropW, cal.cameraCx * W - cropW / 2));
      const cropY = Math.max(0, Math.min(H - cropH, cal.cameraCy * H - cropH / 2));

      outCtx.clearRect(0, 0, W, H);
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(sceneCanvas, cropX, cropY, cropW, cropH, 0, 0, W, H);

      setSceneReady(true);
    };

    const drawComposite = async () => {
      if (size === 'mini') return;
      try {
        const bgImg = await loadImage(cal.src, sceneImgCacheRef.current);
        let petImg: HTMLImageElement | null = null;
        if (photoUrl) {
          try {
            petImg = await loadImage(photoUrl, petImgCacheRef.current);
          } catch {
            petImg = null;
          }
        }
        if (cancelled) return;

        renderScene(bgImg, petImg);
      } catch {
        setSceneReady(false);
      }
    };

    drawComposite();

    return () => {
      cancelled = true;
    };
  }, [photoUrl, petName, interiorColor.hex, activeSceneId, size, photoZoom, focusX, focusY]);

  if (size === 'mini') {
    return (
      <div className="relative w-20 h-22 mx-auto flex items-center justify-center select-none">
        <div
          className="absolute top-5 right-0 w-5 h-11 rounded-r-full border-[4px] transition-colors duration-200"
          style={{ borderColor: interiorColor.hex }}
        />
        <div className="relative z-10 w-16 h-20 mr-2 rounded-b-xl rounded-t-md bg-white border border-[#D3C7DE] shadow-xs overflow-hidden flex flex-col">
          <div
            className="w-full h-3.5 transition-colors duration-200 relative"
            style={{ backgroundColor: interiorColor.hex }}
          >
            <div className="h-1.5 bg-black/10 rounded-full mt-0.5 mx-auto w-[85%]" />
          </div>
          <div className="flex-1 p-1 flex flex-col items-center justify-center bg-gradient-to-r from-[#F3E8E8]/35 via-white to-[#F3E8E8]/35">
            <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center mb-0.5 bg-white">
              <img
                src={photoUrl}
                alt={petName}
                className="w-full h-full object-cover rounded-lg"
                style={{ objectPosition: `${focusX}% ${focusY}%` }}
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-[8px] font-extrabold text-[#17284E] truncate max-w-[52px]">
              {petName || 'Pet'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2.5">
      <div className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-[#F3E8E8]/40 border border-[#D3C7DE] shadow-sm">
        <canvas
          ref={canvasRef}
          className={`w-full h-full object-cover block transition-opacity duration-150 ${
            sceneReady ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label={`${petName || 'Pet'} · ${colorLabel}`}
        />

        {!sceneReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#F3E8E8]/40">
            <img
              src={SCENES[activeSceneId].src}
              alt={petName || 'Pelutassa Mug'}
              className="w-full h-full object-cover opacity-80"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs border border-[#D3C7DE] flex items-center gap-1.5 text-[10px] font-bold text-[#17284E] shadow-xs">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: interiorColor.hex }}
          />
          <span>{colorLabel}</span>
        </div>
      </div>

      {size === 'lg' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {(['oak', 'scandi', 'walnut', 'marble'] as LivingRoomSceneId[]).map((sKey) => {
            const isActive = activeSceneId === sKey;
            const defaultLabels = {
              oak: currentLang === 'pt' ? 'Carvalho' : currentLang === 'es' ? 'Roble cálido' : 'Roure càlid',
              scandi: currentLang === 'pt' ? 'Nórdico' : currentLang === 'es' ? 'Nórdico' : 'Nórdic',
              walnut: currentLang === 'pt' ? 'Nogueira' : currentLang === 'es' ? 'Nogal oscuro' : 'Noguera',
              marble: currentLang === 'pt' ? 'Mármore' : currentLang === 'es' ? 'Mármol blanco' : 'Marbre blanc',
            };
            const labelText = sceneLabels?.[sKey] || defaultLabels[sKey];

            return (
              <button
                key={sKey}
                type="button"
                onClick={() => setScene(sKey)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer truncate ${
                  isActive
                    ? 'bg-[#623E75] text-white border-[#623E75]'
                    : 'bg-[#F3E8E8]/40 text-[#17284E] border-[#D3C7DE] hover:bg-[#D3C7DE]/45'
                }`}
              >
                {labelText}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
