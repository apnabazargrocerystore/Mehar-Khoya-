import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  GREEN_KHOYA_IMAGE,
  SAPNA_MEHNDI_IMAGE,
  SPECIAL_KHOYA_IMAGE,
} from '../data/defaults';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';

export const SplashScreenPage: React.FC = () => {
  const { navigate, settings } = useStore();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate({ page: 'onboarding' });
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FCE7EF] via-[#FFFDF6] to-[#F4E8D5] flex flex-col items-center justify-between px-6 py-12 text-center relative overflow-hidden">
      {/* Decorative soft botanical corners */}
      <div
        aria-hidden="true"
        className="w-40 h-40 rounded-full bg-[#245B3A]/8 blur-2xl absolute -top-12 -left-12"
      />
      <div
        aria-hidden="true"
        className="w-44 h-44 rounded-full bg-[#D4145A]/10 blur-2xl absolute -bottom-12 -right-12"
      />

      <div className="w-full flex justify-end max-w-md relative z-10">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="text-xs font-semibold text-[#5C6B61] hover:text-[#245B3A] px-3 py-1.5 cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div className="flex flex-col items-center space-y-6 relative z-10 max-w-sm">
        <BrandLogo logoUrl={settings.logoUrl} size={130} variant="crest" />

        <div className="pt-4 space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#245B3A]">
            Mehar Special Khoya &amp; Sapna Mehndi
          </h1>
          <p className="text-sm font-medium text-[#8B5E3C] leading-relaxed">
            Mehar Ki Asli Mithaas Aur Mehndi Ki Khushboo
          </p>
        </div>

        {/* Storyboard Pink Loading Ring */}
        <div className="pt-4 flex flex-col items-center gap-2.5">
          <div className="w-11 h-11 rounded-full border-[3.5px] border-[#FCE7EF] border-t-[#D4145A] animate-splash-spin" />
          <span className="text-xs font-medium text-[#5C6B61]">Loading...</span>
        </div>
      </div>

      <div className="relative z-10 space-y-1 text-xs text-[#5C6B61]">
        <p className="font-semibold text-[#245B3A]">{settings.brandIdentity}</p>
        <p>Mehar, Sindh, Pakistan</p>
      </div>
    </div>
  );
};

const ONBOARDING_SLIDES = [
  {
    title: 'Premium Quality Mehar Products',
    description:
      'Traditional Mehar Special Khoya (Mawa) prepared fresh and packed carefully for families across Pakistan.',
    image: SPECIAL_KHOYA_IMAGE,
    kicker: 'Authentic Mehar Heritage',
  },
  {
    title: 'Special Green Khoya & Sugar-Free',
    description:
      'Distinctive specialty khoya varieties with transparent, admin-controlled pricing and weight selection.',
    image: GREEN_KHOYA_IMAGE,
    kicker: 'Crafted to Order',
  },
  {
    title: 'Special New Sapna Mehndi Powder',
    description:
      'Finely sifted natural henna mehndi leaf powder available from 100g up to 1 KG pouches.',
    image: SAPNA_MEHNDI_IMAGE,
    kicker: 'Traditional Fragrance & Quality',
  },
];

export const OnboardingPage: React.FC = () => {
  const { navigate } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = ONBOARDING_SLIDES[slideIdx];
  const isLast = slideIdx === ONBOARDING_SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      try {
        window.localStorage.setItem('mmm_onboarding_seen', '1');
      } catch {
        // Ignore storage errors
      }
      navigate({ page: 'home' });
    } else {
      setSlideIdx((i) => i + 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF6] flex flex-col justify-between max-w-md mx-auto px-6 py-8">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#8B5E3C]">
          {slideIdx + 1} / {ONBOARDING_SLIDES.length}
        </span>
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="text-xs font-semibold text-[#D4145A] hover:underline px-2 py-1 cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div className="space-y-7 my-auto py-6">
        <div className="relative rounded-3xl overflow-hidden bg-white p-3 border border-[#F2D5E0] shadow-md aspect-square max-h-[340px] mx-auto w-full">
          <SafeImage
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-contain"
          />
        </div>

        <div className="text-center space-y-3 px-2">
          <p className="text-xs font-semibold text-[#D4145A] tracking-[0.04em]">
            {slide.kicker}
          </p>
          <h1 className="font-display text-4xl font-bold text-[#245B3A] leading-tight">
            {slide.title}
          </h1>
          <p className="text-sm text-[#5C6B61] leading-relaxed">
            {slide.description}
          </p>
        </div>

        {/* Pink page indicators */}
        <div className="flex items-center justify-center gap-2">
          {ONBOARDING_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx
                  ? 'w-7 bg-[#D4145A]'
                  : 'w-2 bg-[#E3D5D9] hover:bg-[#D4145A]/50'
              }`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="w-full py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
      >
        {isLast ? 'Get Started' : 'Next'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
