import React, { useState } from 'react';
import { Language, PageId } from '../types';

interface BrandWelcomeBannerProps {
  currentLang: Language;
  onNavigate: (page: PageId) => void;
}

const BANNER_BY_LANG: Record<Language, { src: string; alt: string; slogan: string }> = {
  ca: {
    src: '/images/marca/banner-ca.png',
    alt: 'Pelutassa · Dissenyem records que abracen allò que més estimes',
    slogan: 'Dissenyem records que abracen allò que més estimes',
  },
  es: {
    src: '/images/marca/banner-es.png',
    alt: 'Pelutassa · Diseñamos recuerdos que abrazan lo que más amas',
    slogan: 'Diseñamos recuerdos que abrazan lo que más amas',
  },
  pt: {
    src: '/images/marca/banner-pt.png',
    alt: 'Pelutassa · Desenhamos lembranças que abraçam o que você mais ama.',
    slogan: 'Desenhamos lembranças que abraçam o que você mais ama.',
  },
};

export const BrandWelcomeBanner: React.FC<BrandWelcomeBannerProps> = ({
  currentLang,
  onNavigate,
}) => {
  const [bannerError, setBannerError] = useState(false);
  const banner = BANNER_BY_LANG[currentLang];

  return (
    <section className="w-full bg-[linear-gradient(to_bottom,#c3d1e2_35%,#9eb3cc_35%,#9eb3cc_65%,#c3d1e2_65%)]">
      {!bannerError ? (
        <button
          type="button"
          onClick={() => onNavigate('inici')}
          className="block w-full max-w-md sm:max-w-lg mx-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#243B53] cursor-pointer"
          aria-label="Pelutassa Inici"
        >
          <img
            src={banner.src}
            alt={banner.alt}
            className="w-full h-auto object-contain block"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
          />
        </button>
      ) : (
        <div className="py-8 px-4 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-[#3B5B82] tracking-widest uppercase">
            Pelutassa
          </p>
          <p className="text-sm sm:text-base font-semibold text-[#3B5B82] mt-1">
            {banner.slogan}
          </p>
        </div>
      )}
    </section>
  );
};
