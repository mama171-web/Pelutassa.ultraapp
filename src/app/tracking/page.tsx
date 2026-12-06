'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Package,
  MapPin,
  Calendar,
  CheckCircle2,
  Truck,
  Warehouse,
  AlertCircle,
  User,
} from 'lucide-react';

interface SheetOrder {
  tracking_code?: string;
  code?: string;
  status?: string;
  estat?: string;
  origin?: string;
  origen?: string;
  destination?: string;
  desti?: string;
  eta?: string;
  data_prevista?: string;
  location?: string;
  ubicacio_actual?: string;
  customer_name?: string;
  client?: string;
}

interface SheetTrackingPageProps {
  initialOrderCode?: string;
}

export default function SheetTrackingPage({ initialOrderCode }: SheetTrackingPageProps = {}) {
  const [trackingCode, setTrackingCode] = useState(initialOrderCode || '');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<SheetOrder | null>(null);
  const [notFoundError, setNotFoundError] = useState(false);
  const [availableCodes, setAvailableCodes] = useState<string[]>([]);

  const performSearch = async (codeToSearch: string) => {
    const cleanCode = codeToSearch.trim();
    if (!cleanCode) return;

    setLoading(true);
    setNotFoundError(false);
    setOrderData(null);

    try {
      const res = await fetch(
        `https://sheetdb.io/api/v1/03rtpfmua6lum/search?tracking_code=${encodeURIComponent(cleanCode)}`
      );
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        setOrderData(data[0]);
      } else {
        const resAll = await fetch('https://sheetdb.io/api/v1/03rtpfmua6lum');
        const allData = await resAll.json();
        if (Array.isArray(allData)) {
          const found = allData.find(
            (item: SheetOrder) =>
              (item.tracking_code && item.tracking_code.toLowerCase() === cleanCode.toLowerCase()) ||
              (item.code && item.code.toLowerCase() === cleanCode.toLowerCase())
          );
          if (found) {
            setOrderData(found);
          } else {
            setNotFoundError(true);
          }
        } else {
          setNotFoundError(true);
        }
      }
    } catch (err) {
      console.error('Error fetching tracking data:', err);
      setNotFoundError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchAllCodes = async () => {
      try {
        const res = await fetch('https://sheetdb.io/api/v1/03rtpfmua6lum');
        const data = await res.json();
        if (Array.isArray(data)) {
          const codes = data
            .map((item: SheetOrder) => item.tracking_code || item.code)
            .filter((c): c is string => Boolean(c));
          const uniqueCodes = Array.from(new Set(codes));
          setAvailableCodes(uniqueCodes);

          if (initialOrderCode && initialOrderCode.trim()) {
            setTrackingCode(initialOrderCode);
            performSearch(initialOrderCode);
          } else if (uniqueCodes.length > 0 && !trackingCode) {
            setTrackingCode(uniqueCodes[0]);
            performSearch(uniqueCodes[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching SheetDB codes:', err);
      }
    };
    fetchAllCodes();
  }, [initialOrderCode]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await performSearch(trackingCode);
  };

  const handleQuickSelect = (code: string) => {
    setTrackingCode(code);
    performSearch(code);
  };

  // Helper to determine status and progress
  const rawStatus = (orderData?.status || orderData?.estat || 'En magatzem').toLowerCase();

  let progressPercentage = 10;
  let progressColor = 'bg-amber-500';
  let statusLabel = orderData?.status || orderData?.estat || 'En magatzem';
  let StatusIcon = Warehouse;

  if (rawStatus.includes('lliurat') || rawStatus.includes('delivered') || rawStatus.includes('entregue')) {
    progressPercentage = 100;
    progressColor = 'bg-emerald-600';
    statusLabel = 'Lliurat';
    StatusIcon = CheckCircle2;
  } else if (
    rawStatus.includes('trànsit') ||
    rawStatus.includes('transit') ||
    rawStatus.includes('enviament') ||
    rawStatus.includes('shipped')
  ) {
    progressPercentage = 50;
    progressColor = 'bg-blue-600';
    statusLabel = 'En trànsit';
    StatusIcon = Truck;
  } else if (
    rawStatus.includes('magatzem') ||
    rawStatus.includes('warehouse') ||
    rawStatus.includes('rebut') ||
    rawStatus.includes('received')
  ) {
    progressPercentage = 10;
    progressColor = 'bg-amber-500';
    statusLabel = 'En magatzem';
    StatusIcon = Warehouse;
  }

  const origin = orderData?.origin || orderData?.origen || 'Vila-Seca, Tarragona';
  const destination = orderData?.destination || orderData?.desti || 'Adreça del client';
  const eta = orderData?.eta || orderData?.data_prevista || '24-48 hores';
  const location = orderData?.location || orderData?.ubicacio_actual || 'Centre Logístic Peninsular';
  const clientName = orderData?.client || orderData?.customer_name;

  return (
    <div className="min-h-[80vh] bg-[#F3E8E8]/40 py-12 px-4 sm:px-6 lg:px-8 text-[#17284E] font-sans">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header Search Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#D3C7DE] shadow-sm text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#C3D1E2]/45 text-[#17284E] flex items-center justify-center mx-auto border border-[#C3D1E2]">
            <Package className="w-7 h-7 text-[#623E75]" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#17284E]">
              Localitza el teu enviament
            </h1>
            <p className="text-sm sm:text-base text-[#17284E]/75 font-medium max-w-lg mx-auto">
              Introdueix el teu codi de seguiment per consultar en temps real l'estat actualitzat de la teva tassa personalitzada Pelutassa.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto pt-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#623E75]">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder="Ex: PTZ-1042 o codi de comanda..."
                className="w-full pl-11 pr-4 py-3.5 text-sm font-mono font-bold text-[#17284E] rounded-2xl border border-[#D3C7DE] bg-[#F3E8E8]/35 focus:outline-none focus:ring-2 focus:ring-[#623E75]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 bg-[#623E75] hover:bg-[#4A2557] disabled:bg-slate-400 text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              {loading ? 'Cercant...' : 'Cercar'}
            </button>
          </form>

          {availableCodes.length > 0 && (
            <div className="pt-3 border-t border-[#D3C7DE]/50 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#17284E]/70 font-semibold">Comandes registrades:</span>
              {availableCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleQuickSelect(code)}
                  className={`px-3 py-1 rounded-full font-mono font-bold transition-colors cursor-pointer ${
                    (orderData?.tracking_code || orderData?.code)?.toLowerCase() === code.toLowerCase()
                      ? 'bg-[#623E75] text-white'
                      : 'bg-[#F3E8E8] text-[#17284E] hover:bg-[#D3C7DE]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}

          {notFoundError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 max-w-md mx-auto animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Codi no trobat</span>
            </div>
          )}
        </div>

        {/* Order Details Display Card */}
        {orderData && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#D3C7DE] shadow-sm space-y-8 animate-fadeIn">
            {/* Status Top Banner */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#D3C7DE]/60">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#F3E8E8] text-[#623E75] flex items-center justify-center shrink-0 border border-[#D3C7DE]">
                  <StatusIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#623E75]">
                    Estat actual
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#17284E]">
                    {statusLabel}
                  </h2>
                </div>
              </div>

              <div className="px-4 py-2 bg-[#F3E8E8]/60 rounded-2xl border border-[#D3C7DE] text-right">
                <p className="text-[11px] font-bold text-[#17284E]/70">Codi de comanda</p>
                <p className="text-base font-mono font-black text-[#17284E]">
                  {orderData.tracking_code || orderData.code}
                </p>
              </div>
            </div>

            {/* Client and Metadata */}
            {clientName && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#17284E]/80 bg-[#F3E8E8]/30 px-4 py-3 rounded-2xl border border-[#D3C7DE]/50">
                <User className="w-3.5 h-3.5 text-[#623E75]" />
                <span>Client: <strong className="text-[#17284E]">{clientName}</strong></span>
              </div>
            )}

            {/* Progress Bar */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold text-[#17284E]">
                <span>Preparació artesanal</span>
                <span>Forn & Esmalt</span>
                <span>En trànsit</span>
                <span>Entrega a casa</span>
              </div>
              <div className="w-full h-3 bg-[#F3E8E8] rounded-full overflow-hidden p-0.5 border border-[#D3C7DE]/60">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${progressColor}`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Route & ETA Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#F3E8E8]/35 border border-[#D3C7DE]/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#623E75] flex items-center justify-center border border-[#D3C7DE] shrink-0">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#623E75]">Origen</p>
                  <p className="text-xs font-bold text-[#17284E] mt-0.5">{origin}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3E8E8]/35 border border-[#D3C7DE]/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#623E75] flex items-center justify-center border border-[#D3C7DE] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#623E75]">Destí</p>
                  <p className="text-xs font-bold text-[#17284E] mt-0.5">{destination}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3E8E8]/35 border border-[#D3C7DE]/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#623E75] flex items-center justify-center border border-[#D3C7DE] shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#623E75]">Data prevista (ETA)</p>
                  <p className="text-xs font-bold text-[#17284E] mt-0.5">{eta}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F3E8E8]/35 border border-[#D3C7DE]/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#623E75] flex items-center justify-center border border-[#D3C7DE] shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#623E75]">Ubicació actual</p>
                  <p className="text-xs font-bold text-[#17284E] mt-0.5">{location}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
