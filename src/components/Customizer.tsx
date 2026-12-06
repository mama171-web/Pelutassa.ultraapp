import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Check, ShoppingBag, Eye, ZoomIn, Sparkles, MoveHorizontal, MoveVertical, RotateCcw } from 'lucide-react';
import { Language, PastelColor, CartItem } from '../types';
import { TRANSLATIONS, PASTEL_COLORS } from '../data/translations';
import { MugVisualPreview, LivingRoomSceneId } from './MugVisualPreview';

interface CustomizerProps {
  currentLang: Language;
  onAddToCart: (item: CartItem) => void;
  presetPetName?: string;
  presetColorId?: string;
  presetPhotoUrl?: string;
}

const PRESET_PET_PHOTOS: Array<{
  name: string;
  photo: string;
  scene: LivingRoomSceneId;
  focusX: number;
  focusY: number;
  pose: Record<Language, string>;
}> = [
  {
    name: 'Buddy',
    photo: '/images/mascotas/buddy-durmiendo.jpg',
    scene: 'oak',
    focusX: 48,
    focusY: 54,
    pose: { ca: 'Dormint panxa amunt', pt: 'Dormindo de barriga', es: 'Durmiendo boca arriba' },
  },
  {
    name: 'Luna',
    photo: '/images/mascotas/luna-jugando.jpg',
    scene: 'scandi',
    focusX: 52,
    focusY: 52,
    pose: { ca: 'Jugant amb llana', pt: 'Brincando com lã', es: 'Jugando con ovillo' },
  },
  {
    name: 'Rocky',
    photo: '/images/mascotas/rocky-tumbado.jpg',
    scene: 'walnut',
    focusX: 50,
    focusY: 48,
    pose: { ca: 'Estirat al terra', pt: 'Espichado no chão', es: 'Tumbado en el suelo' },
  },
  {
    name: 'Daisy',
    photo: '/images/mascotas/daisy-panza-arriba.jpg',
    scene: 'marble',
    focusX: 50,
    focusY: 56,
    pose: { ca: 'Feta un croissant', pt: 'Enroladinha na manta', es: 'Panza arriba' },
  },
];

export const Customizer: React.FC<CustomizerProps> = ({
  currentLang,
  onAddToCart,
  presetPetName = 'Buddy',
  presetColorId = 'blau-cel',
  presetPhotoUrl,
}) => {
  const t = TRANSLATIONS[currentLang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [petName, setPetName] = useState<string>(presetPetName);
  const [selectedColor, setSelectedColor] = useState<PastelColor>(
    PASTEL_COLORS.find((c) => c.id === presetColorId) || PASTEL_COLORS[0]
  );
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(presetPhotoUrl || null);
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [selectedScene, setSelectedScene] = useState<LivingRoomSceneId>('oak');
  const [photoZoom, setPhotoZoom] = useState<number>(1);
  const [focusX, setFocusX] = useState<number>(PRESET_PET_PHOTOS[0].focusX);
  const [focusY, setFocusY] = useState<number>(PRESET_PET_PHOTOS[0].focusY);
  const [isAutoFraming, setIsAutoFraming] = useState<boolean>(false);
  const [selectedFont, setSelectedFont] = useState<string>('quicksand');
  const [isAdded, setIsAdded] = useState(false);

  const MUG_FONTS = [
    { id: 'quicksand', label: 'Quicksand (Suave)', style: { fontFamily: '"Quicksand", sans-serif' } },
    { id: 'fredoka', label: 'Fredoka (Redonda)', style: { fontFamily: '"Fredoka", sans-serif' } },
    { id: 'sniglet', label: 'Sniglet (Tierna)', style: { fontFamily: '"Sniglet", cursive' } },
    { id: 'baloo', label: 'Baloo 2 (Juguetona)', style: { fontFamily: '"Baloo 2", cursive' } },
  ];

  const runSmartAutoFrame = useCallback(async (srcUrl: string) => {
    setIsAutoFraming(true);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = srcUrl;
      });

      const isVertical = img.naturalHeight > img.naturalWidth * 1.08;
      setFocusX(50);
      setFocusY(isVertical ? 36 : 48);
      setPhotoZoom(1);

      const maxDim = 512;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(64, Math.round(img.naturalWidth * scale));
      const h = Math.max(64, Math.round(img.naturalHeight * scale));
      const tmp = document.createElement('canvas');
      tmp.width = w;
      tmp.height = h;
      const ctx = tmp.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);
      const base64 = tmp.toDataURL('image/jpeg', 0.82).split(',')[1] || '';
      if (!base64) return;

      const res = await fetch('/api/pet-focus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: 'image/jpeg' }),
      });
      if (!res.ok) return;

      const data = (await res.json()) as {
        detected?: boolean;
        focusX?: number;
        focusY?: number;
        recommendedZoom?: number;
      };
      if (data.detected) {
        if (typeof data.focusX === 'number') setFocusX(data.focusX);
        if (typeof data.focusY === 'number') setFocusY(data.focusY);
        if (typeof data.recommendedZoom === 'number') setPhotoZoom(data.recommendedZoom);
      }
    } catch {
      // Keep aspect-aware defaults quietly
    } finally {
      setIsAutoFraming(false);
    }
  }, []);

  useEffect(() => {
    setPetName(presetPetName);
    const foundColor = PASTEL_COLORS.find((c) => c.id === presetColorId);
    if (foundColor) setSelectedColor(foundColor);
    if (presetPhotoUrl) {
      setUploadedPhotoUrl(presetPhotoUrl);
      const matched = PRESET_PET_PHOTOS.find((p) => p.photo === presetPhotoUrl);
      if (matched) {
        setFocusX(matched.focusX);
        setFocusY(matched.focusY);
        setPhotoZoom(1);
      } else {
        void runSmartAutoFrame(presetPhotoUrl);
      }
    }
  }, [presetPetName, presetColorId, presetPhotoUrl, runSmartAutoFrame]);

  const activePhoto = uploadedPhotoUrl || PRESET_PET_PHOTOS[selectedPresetIndex].photo;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setUploadedPhotoUrl(url);
      void runSmartAutoFrame(url);
    }
  };

  const handleSelectPreset = (idx: number) => {
    const preset = PRESET_PET_PHOTOS[idx];
    setSelectedPresetIndex(idx);
    setUploadedPhotoUrl(null);
    setPetName(preset.name);
    setSelectedScene(preset.scene);
    setFocusX(preset.focusX);
    setFocusY(preset.focusY);
    setPhotoZoom(1);
  };

  const handleAddToCart = () => {
    onAddToCart({
      cartId: `custom-${selectedColor.id}-${Date.now()}`,
      productId: 'tassa-personalitzada',
      title: `Tassa ${petName || 'Mascota'} (${selectedColor.name[currentLang]})`,
      price: 15.9,
      interiorColor: selectedColor,
      petName: petName.trim() || 'Mascota',
      photoUrl: activePhoto,
      fontStyle: selectedFont,
      quantity: 1,
    });

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1800);
  };

  const exampleLabel =
    currentLang === 'pt'
      ? 'Ou experimente com uma das nossas fotos de exemplo:'
      : currentLang === 'es'
        ? 'O prueba con una de nuestras fotos de ejemplo:'
        : 'O prova amb una de les nostres fotos d’exemple:';

  const uploadedLabel =
    currentLang === 'pt'
      ? 'Foto enviada (clique para trocar)'
      : currentLang === 'es'
        ? 'Foto cargada (haz clic para cambiar)'
        : 'Foto carregada (fes clic per canviar)';

  const zoomLabel =
    currentLang === 'pt' ? 'Zoom' : currentLang === 'es' ? 'Zoom' : 'Zoom';
  const framingTitle =
    currentLang === 'pt'
      ? 'Enquadramento adaptado à sua foto'
      : currentLang === 'es'
        ? 'Encuadre adaptado según tu foto'
        : 'Enquadrament adaptat a la teva foto';
  const autoCenterLabel =
    currentLang === 'pt'
      ? isAutoFraming
        ? 'Ajustando...'
        : 'Centralizar pet'
      : currentLang === 'es'
        ? isAutoFraming
          ? 'Ajustando...'
          : 'Centrar mascota'
        : isAutoFraming
          ? 'Ajustant...'
          : 'Centrar mascota';
  const horizLabel =
    currentLang === 'pt' ? 'Esquerda / Direita' : currentLang === 'es' ? 'Izquierda / Derecha' : 'Esquerra / Dreta';
  const vertLabel =
    currentLang === 'pt' ? 'Cima / Baixo' : currentLang === 'es' ? 'Arriba / Abajo' : 'Dalt / Baix';

  return (
    <section className="py-12 lg:py-16 bg-[#F3E8E8]/40 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#623E75] mb-2">
            {t.customizer.kicker}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17284E] tracking-tight mb-3 text-balance">
            {t.customizer.title}
          </h1>
          <p className="text-sm sm:text-base text-[#17284E]/75 leading-relaxed font-medium">
            {t.customizer.subtitle}
          </p>
        </div>

        {/* 2-Column Layout (Balanced 6/6 so the Mug Preview is huge and crystal clear) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Controls (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            {/* Step 1: Photo */}
            <div className="bg-white p-6 rounded-3xl border border-[#D3C7DE] shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-[#17284E] uppercase tracking-wider">
                {t.customizer.uploadTitle}
              </h2>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`w-full flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                  uploadedPhotoUrl
                    ? 'border-[#623E75] bg-[#F3E8E8]/50 text-[#17284E] font-bold'
                    : 'border-[#D3C7DE] hover:border-[#623E75] hover:bg-[#F3E8E8]/35 text-[#17284E] font-semibold'
                }`}
              >
                <Upload className="w-4 h-4 text-[#623E75]" />
                <span className="text-xs">
                  {uploadedPhotoUrl ? uploadedLabel : t.customizer.uploadBtn}
                </span>
              </button>

              <div>
                <p className="text-xs font-semibold text-[#17284E]/70 mb-2">
                  {exampleLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRESET_PET_PHOTOS.map((pet, idx) => {
                    const isSelected = !uploadedPhotoUrl && selectedPresetIndex === idx;
                    return (
                      <button
                        key={pet.name}
                        type="button"
                        onClick={() => handleSelectPreset(idx)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#623E75] bg-[#F3E8E8]/60 text-[#17284E] ring-1 ring-[#623E75]'
                            : 'border-[#D3C7DE]/70 hover:bg-[#F3E8E8]/30 text-[#17284E]'
                        }`}
                      >
                        <img
                          src={pet.photo}
                          alt={pet.name}
                          className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#D3C7DE]/60"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold truncate">{pet.name}</p>
                          <p className="text-[10px] font-semibold text-[#623E75] truncate">
                            {pet.pose[currentLang]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Smart Adaptive Photo Framing Controls */}
              <div className="pt-4 border-t border-[#D3C7DE]/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#17284E] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#623E75]" />
                    {framingTitle}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void runSmartAutoFrame(activePhoto)}
                      disabled={isAutoFraming}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F3E8E8]/70 hover:bg-[#D3C7DE]/60 text-[#17284E] border border-[#D3C7DE] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles className="w-3 h-3 text-[#623E75]" />
                      <span>{autoCenterLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusX(50);
                        setFocusY(48);
                        setPhotoZoom(1);
                      }}
                      className="p-1.5 rounded-full text-[#17284E]/70 hover:text-[#17284E] hover:bg-[#F3E8E8] transition-colors cursor-pointer"
                      aria-label="Restablir encuadre"
                      title="Restablir"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[#F3E8E8]/30 p-2.5 rounded-xl border border-[#D3C7DE]/50">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#17284E]/80 mb-1">
                      <span className="flex items-center gap-1">
                        <ZoomIn className="w-3 h-3 text-[#623E75]" />
                        {zoomLabel}
                      </span>
                      <span className="font-mono text-[#623E75]">{photoZoom.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="1.6"
                      step="0.05"
                      value={photoZoom}
                      onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                      className="w-full accent-[#623E75] cursor-pointer"
                    />
                  </div>

                  <div className="bg-[#F3E8E8]/30 p-2.5 rounded-xl border border-[#D3C7DE]/50">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#17284E]/80 mb-1">
                      <span className="flex items-center gap-1 truncate">
                        <MoveHorizontal className="w-3 h-3 text-[#623E75] shrink-0" />
                        <span className="truncate">{horizLabel}</span>
                      </span>
                      <span className="font-mono text-[#623E75]">{focusX}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="85"
                      step="1"
                      value={focusX}
                      onChange={(e) => setFocusX(parseInt(e.target.value, 10))}
                      className="w-full accent-[#623E75] cursor-pointer"
                    />
                  </div>

                  <div className="bg-[#F3E8E8]/30 p-2.5 rounded-xl border border-[#D3C7DE]/50">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#17284E]/80 mb-1">
                      <span className="flex items-center gap-1 truncate">
                        <MoveVertical className="w-3 h-3 text-[#623E75] shrink-0" />
                        <span className="truncate">{vertLabel}</span>
                      </span>
                      <span className="font-mono text-[#623E75]">{focusY}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="85"
                      step="1"
                      value={focusY}
                      onChange={(e) => setFocusY(parseInt(e.target.value, 10))}
                      className="w-full accent-[#623E75] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Name & Font Style */}
            <div className="bg-white p-6 rounded-3xl border border-[#D3C7DE] shadow-xs space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#17284E] uppercase tracking-wider mb-3">
                  {t.customizer.nameTitle}
                </h2>
                <input
                  type="text"
                  maxLength={20}
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder={t.customizer.namePlaceholder}
                  className="w-full px-4 py-3 text-base rounded-2xl border border-[#D3C7DE] focus:outline-none focus:ring-2 focus:ring-[#623E75] font-bold text-[#17284E] bg-[#F3E8E8]/35"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#17284E] uppercase tracking-wider mb-2">
                  {currentLang === 'pt' ? 'Estilo de letra do nome' : currentLang === 'es' ? 'Estilo de letra del nombre' : 'Estil de lletra del nom'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {MUG_FONTS.map((font) => {
                    const isSelected = selectedFont === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setSelectedFont(font.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#623E75] bg-[#F3E8E8]/60 text-[#17284E] ring-1 ring-[#623E75] shadow-xs'
                            : 'border-[#D3C7DE]/80 hover:border-[#623E75] text-[#17284E] bg-white'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#17284E]/70 mb-1">{font.label}</p>
                        <p className="text-lg font-extrabold text-[#17284E] truncate" style={font.style}>
                          {petName || 'Buddy'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3: Pastel Interior */}
            <div className="bg-white p-6 rounded-3xl border border-[#D3C7DE] shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-[#17284E] uppercase tracking-wider">
                  {t.customizer.colorTitle}
                </h2>
                <span className="text-xs font-bold text-[#623E75]">
                  {selectedColor.name[currentLang]}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {PASTEL_COLORS.map((col) => {
                  const isSelected = selectedColor.id === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#623E75] bg-[#F3E8E8]/60 text-[#17284E] ring-1 ring-[#623E75]'
                          : 'border-[#D3C7DE]/80 hover:border-[#623E75] text-[#17284E] bg-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name[currentLang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Preview Stage (6 cols, large sticky showcase) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col items-center">
            <div className="w-full max-w-xl bg-white rounded-3xl p-5 sm:p-6 border border-[#D3C7DE] shadow-xl shadow-[#D3C7DE]/40">
              <div className="text-center mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#623E75]">
                  {t.customizer.previewTitle}
                </span>
              </div>

              <MugVisualPreview
                photoUrl={activePhoto}
                petName={petName}
                interiorColor={selectedColor}
                colorLabel={selectedColor.name[currentLang]}
                size="lg"
                scene={selectedScene}
                onSceneChange={setSelectedScene}
                currentLang={currentLang}
                photoZoom={photoZoom}
                focusX={focusX}
                focusY={focusY}
                mugFont={selectedFont}
              />

              {/* Digital Preview Guarantee Box */}
              <div className="mt-4 p-3 rounded-2xl bg-[#C3D1E2]/30 border border-[#C3D1E2] flex items-start gap-2.5 text-[11px] text-[#17284E] font-medium">
                <Eye className="w-4 h-4 text-[#623E75] shrink-0 mt-0.5" />
                <span>{t.customizer.guaranteeNote}</span>
              </div>

              <div className="pt-4 border-t border-[#D3C7DE]/40 mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#17284E]/70">
                    {t.customizer.priceNotice}
                  </span>
                  <span className="text-lg font-extrabold text-[#17284E] font-mono tabular-nums">
                    15,90 €
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-[#623E75] hover:bg-[#4A2557] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md transition-all cursor-pointer"
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>{t.catalog.addedToCart}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#F3E8E8]" />
                      <span>{t.customizer.addToCartBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-Side 5 Interior Color Visual Comparator */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D3C7DE] shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#17284E]">
              {t.customizer.compareTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#17284E]/75 font-medium mt-1">
              {t.customizer.compareSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PASTEL_COLORS.map((col) => {
              const isSelected = selectedColor.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedColor(col)}
                  className={`p-3 rounded-2xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#F3E8E8]/60 border-[#623E75] ring-1 ring-[#623E75] shadow-xs'
                      : 'bg-[#F3E8E8]/25 border-[#D3C7DE]/70 hover:bg-white'
                  }`}
                >
                  <MugVisualPreview
                    photoUrl={activePhoto}
                    petName={petName}
                    interiorColor={col}
                    colorLabel={col.name[currentLang]}
                    size="mini"
                    focusX={focusX}
                    focusY={focusY}
                  />
                  <div className="mt-2 flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="text-xs font-bold text-[#17284E]">
                      {col.name[currentLang]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
