import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Headphones,
  Truck,
  Bus,
  Banknote,
  Gem,
  Heart,
  MessageCircle,
  Plus,
  AlertTriangle,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  GREEN_KHOYA_IMAGE,
  HERO_SLIDES,
  SAPNA_MEHNDI_IMAGE,
  SPECIAL_KHOYA_IMAGE,
  SUGARFREE_KHOYA_IMAGE,
  buildWhatsAppChatUrl,
  formatPKR,
} from '../data/defaults';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const {
    navigate,
    products,
    settings,
    user,
    addToCart,
    isWishlisted,
    toggleWishlist,
    openWhatsAppOrder,
  } = useStore();
  const [showcaseFilter, setShowcaseFilter] = useState<'all' | 'khoya' | 'mehndi'>('all');
  const [heroSlide, setHeroSlide] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);

  const TOTAL_HERO_SLIDES = HERO_SLIDES.length;
  useEffect(() => {
    if (sliderPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % TOTAL_HERO_SLIDES);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [sliderPaused, TOTAL_HERO_SLIDES]);

  // Preload secondary hero slides in the background after initial paint
  useEffect(() => {
    const id = window.setTimeout(() => {
      HERO_SLIDES.slice(1).forEach((slide) => {
        const img = new Image();
        img.src = slide.src;
      });
    }, 1500);
    return () => window.clearTimeout(id);
  }, []);

  const activeProducts = products.filter((p) => p.isActive !== false);
  const filteredProducts =
    showcaseFilter === 'all'
      ? activeProducts
      : activeProducts.filter((p) => p.collection === showcaseFilter);

  const heroSpotlight = activeProducts[0];

  const categoryCards = [
    {
      label: 'Khoya',
      fullTitle: 'Special Khoya',
      image:
        activeProducts.find((p) => p.category === 'special-khoya')?.images[0] ||
        SPECIAL_KHOYA_IMAGE,
      action: () => navigate({ page: 'product', slug: 'mehar-special-khoya' }),
    },
    {
      label: 'Green Khoya',
      fullTitle: 'Special Green Khoya',
      image:
        activeProducts.find((p) => p.category === 'green-khoya')?.images[0] ||
        GREEN_KHOYA_IMAGE,
      action: () => navigate({ page: 'product', slug: 'premium-special-green-khoya' }),
    },
    {
      label: 'Sugar-Free',
      fullTitle: 'Sugar-Free Khoya',
      image:
        activeProducts.find((p) => p.category === 'sugar-free-khoya')?.images[0] ||
        SUGARFREE_KHOYA_IMAGE,
      action: () => navigate({ page: 'product', slug: 'special-sugar-free-khoya' }),
    },
    {
      label: 'Mehndi',
      fullTitle: 'Sapna Mehndi Powder',
      image:
        activeProducts.find((p) => p.category === 'sapna-mehndi')?.images[0] ||
        SAPNA_MEHNDI_IMAGE,
      action: () => navigate({ page: 'product', slug: 'special-new-sapna-mehndi-powder' }),
    },
  ];

  const trustBar = [
    { icon: ShieldCheck, title: 'Secure Shopping' },
    { icon: Headphones, title: 'Direct Support' },
    { icon: Truck, title: 'Nationwide Delivery' },
    { icon: Gem, title: 'Mehar Quality' },
  ];

  const greetingName = user?.displayName?.split(' ')[0];

  return (
    <div className="bg-[#FFFDF6]">
      {/* Subtle customer greeting bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-2 flex items-center justify-between gap-2 text-xs">
        <p className="text-[#5C6B61]">
          {greetingName ? (
            <>
              Assalam-o-Alaikum,{' '}
              <span className="font-semibold text-[#245B3A]">{greetingName}</span>
            </>
          ) : (
            <>
              Welcome to{' '}
              <span className="font-semibold text-[#245B3A]">
                {settings.brandIdentity}
              </span>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'track-order' })}
          className="text-[#D4145A] font-semibold hover:underline whitespace-nowrap cursor-pointer"
        >
          Track Order
        </button>
      </div>

      {/* Hero Slider featuring the 3 Uploaded Product Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div
          className="relative rounded-3xl overflow-hidden border border-[#EFE4D8] shadow-sm bg-[#FFFDF6]"
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
        >
          <button
            type="button"
            onClick={() => navigate(HERO_SLIDES[heroSlide].target)}
            aria-label={HERO_SLIDES[heroSlide].alt}
            className="block w-full bg-[#FFFDF6] cursor-pointer focus:outline-none"
          >
            <div className="w-full aspect-[16/9] max-h-[540px] flex items-center justify-center bg-[#FFFDF6]">
              <SafeImage
                key={HERO_SLIDES[heroSlide].src}
                src={HERO_SLIDES[heroSlide].src}
                alt={HERO_SLIDES[heroSlide].alt}
                fallbackTitle={HERO_SLIDES[heroSlide].alt}
                priority={heroSlide === 0}
                className="w-full h-full object-contain"
              />
            </div>
          </button>

          {/* Previous / Next Controls */}
          <button
            type="button"
            onClick={() =>
              setHeroSlide((prev) => (prev - 1 + TOTAL_HERO_SLIDES) % TOTAL_HERO_SLIDES)
            }
            aria-label="Previous slide"
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#245B3A] border border-[#E5D7C6] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            onClick={() => setHeroSlide((prev) => (prev + 1) % TOTAL_HERO_SLIDES)}
            aria-label="Next slide"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#245B3A] border border-[#E5D7C6] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Dot Indicators */}
          <div className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/85 backdrop-blur-[2px] px-3 py-1 rounded-full border border-[#EFE4D8]">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setHeroSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  heroSlide === idx
                    ? 'w-6 bg-[#D4145A]'
                    : 'w-2 bg-[#C9B9A5] hover:bg-[#245B3A]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4 Compact Category Cards matching Storyboard Screen 04 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-4 gap-3 sm:gap-5">
          {categoryCards.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={cat.action}
              className="group flex flex-col items-center text-center gap-2 cursor-pointer"
            >
              <div className="w-full max-w-[120px] aspect-square rounded-2xl overflow-hidden bg-gradient-to-b from-[#F9F2E8] to-white border border-[#EDE3D7] group-hover:border-[#D4145A] shadow-[0_4px_14px_rgba(27,43,32,0.05)] transition-all flex items-center justify-center">
                <SafeImage
                  src={cat.image}
                  alt={cat.fullTitle}
                  className={`w-full h-full object-contain mix-blend-multiply transition-transform duration-300 ${
                    cat.label === 'Mehndi'
                      ? 'scale-[1.06] p-1 group-hover:scale-[1.12]'
                      : 'scale-[1.24] group-hover:scale-[1.30]'
                  }`}
                />
              </div>
              <span className="text-[11px] sm:text-sm font-semibold text-[#20251F] group-hover:text-[#D4145A] leading-tight">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured / Best Sellers / New Arrivals Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20251F]">
            Featured Products
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="text-xs sm:text-sm font-semibold text-[#D4145A] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive Pink Segmented Filter Tabs */}
        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
          {[
            { id: 'all' as const, label: 'All Products' },
            { id: 'khoya' as const, label: 'Khoya' },
            { id: 'mehndi' as const, label: 'Sapna Mehndi' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setShowcaseFilter(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                showcaseFilter === t.id
                  ? 'bg-[#D4145A] text-white shadow-[0_3px_10px_rgba(212,20,90,0.22)]'
                  : 'bg-white text-[#20251F] border border-[#EDE3D7] hover:border-[#D4145A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Spotlight Banner (Real Price, Zero Fake Discounts) */}
        {heroSpotlight && (
          <div className="mt-10 rounded-2xl bg-[#FCE7EF]/60 border border-[#F2D3DF] p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-b from-[#F9F2E8] to-white shrink-0 border border-[#F2D3DF] flex items-center justify-center">
                <SafeImage
                  src={heroSpotlight.images[0]}
                  alt={heroSpotlight.name}
                  className="w-full h-full object-contain mix-blend-multiply scale-[1.22]"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#D4145A]">
                  Fresh From Mehar
                </p>
                <h3 className="font-display text-2xl font-bold text-[#20251F] truncate">
                  {heroSpotlight.name}
                </h3>
                <p className="text-sm font-bold text-[#245B3A] tabular-nums">
                  {formatPKR(heroSpotlight.basePricePerKg)} / KG
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleWishlist(heroSpotlight.id, heroSpotlight.name)}
                aria-label="Save to wishlist"
                className={`p-2.5 rounded-full border cursor-pointer ${
                  isWishlisted(heroSpotlight.id)
                    ? 'bg-[#D4145A] text-white border-[#D4145A]'
                    : 'bg-white text-[#D4145A] border-[#F2D3DF]'
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={isWishlisted(heroSpotlight.id) ? 'currentColor' : 'none'}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  const kg =
                    heroSpotlight.weights.find((w) => w.grams === 1000) ||
                    heroSpotlight.weights[0];
                  openWhatsAppOrder(heroSpotlight, kg, 1);
                }}
                className="px-4 py-2.5 rounded-full bg-[#16734A] hover:bg-[#115939] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Order
              </button>
              <button
                type="button"
                onClick={() => {
                  const kg =
                    heroSpotlight.weights.find((w) => w.grams === 1000) ||
                    heroSpotlight.weights[0];
                  if (kg) addToCart(heroSpotlight, kg, 1, true);
                }}
                className="px-5 py-2.5 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                Quick Add
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Upgraded Blush-Rose & Cream Trust Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-gradient-to-br from-[#FFF4F8] via-white to-[#FCE7EF]/75 border border-[#F2D3DF] rounded-3xl p-4 sm:p-6 shadow-[0_6px_24px_rgba(212,20,90,0.06)] grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {trustBar.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white/95 border border-[#F3DCE5] rounded-2xl px-3 py-4 flex flex-col items-center text-center gap-2.5 shadow-[0_2px_10px_rgba(32,37,31,0.03)]"
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4145A] to-[#B8104E] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(212,20,90,0.25)]">
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </div>
                <span className="font-sans text-xs sm:text-sm font-bold text-[#1D2821] leading-tight">
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Payment & Shipping Policy Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#16734A]">
              Simple &amp; Transparent
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E]">
              Payment &amp; Shipping Policy
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'faq' })}
            className="text-xs font-semibold text-[#D4145A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View FAQ
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Payment Policy Card */}
          <article className="bg-gradient-to-b from-white via-[#FFFDF6] to-[#FAF4E7] border border-[#E5D3AD] rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_8px_24px_rgba(27,74,46,0.06)]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#25A84A] to-[#126835] text-white flex items-center justify-center shadow-sm shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1B4A2E] leading-tight">
                    Payment Policy
                  </h3>
                  <p className="text-xs font-medium text-[#5C6B61]">
                    No login required · Confirm manually on WhatsApp
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#3F4E44] leading-relaxed">
                Apna order website par select karke seedha WhatsApp par send karein. Koi online form, card, ya login zaroori nahi — hum manually aapse baat karke payment details confirm karenge.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#20251F]">
                <li className="flex items-start gap-2.5">
                  <Banknote className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
                  <span>
                    <strong>Cash Payment:</strong> Local Transport aur TCS dono par cash payment available hai.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
                  <span>
                    <strong>Manual WhatsApp Transfer:</strong> Agar aap online payment karna chahein to account details seedha WhatsApp chat mein share ki jati hain.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
                  <span>
                    <strong>Direct Contact:</strong> Call ya WhatsApp{' '}
                    <span className="font-bold text-[#1B4A2E] tabular-nums">
                      {settings.phone}
                    </span>
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              <a
                href={buildWhatsAppChatUrl(
                  settings.whatsappNumber,
                  'Assalam-o-Alaikum, I want to confirm order and payment details.',
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(37,211,102,0.28)] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp ({settings.phone})
              </a>
            </div>
          </article>

          {/* Shipping Policy Card */}
          <article className="bg-gradient-to-b from-white via-[#FFFDF6] to-[#FAF4E7] border border-[#E5D3AD] rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_8px_24px_rgba(27,74,46,0.06)]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4145A] to-[#A60F46] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1B4A2E] leading-tight">
                    Shipping Policy
                  </h3>
                  <p className="text-xs font-medium text-[#5C6B61]">
                    Mehar, Sindh se poore Pakistan mein delivery
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl bg-[#EEF6F1] border border-[#CBE2D2] p-3.5 sm:p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B4A2E]">
                      <Bus className="w-4 h-4 text-[#16734A]" />
                      Local Transport
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#16734A] text-white text-[11px] font-bold">
                      {settings.localTransportFee === 0
                        ? 'FREE'
                        : formatPKR(settings.localTransportFee)}
                    </span>
                  </div>
                  <p className="text-xs text-[#3C5846] leading-relaxed">
                    Free delivery (Rs. 0). Parcel aapke shehar ke bus stop se receive hota hai — fresh Khoya ke liye tez aur behtareen option.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFF6F9] border border-[#F2D3DF] p-3.5 sm:p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#20251F]">
                      <Truck className="w-4 h-4 text-[#D4145A]" />
                      TCS Courier Delivery
                    </span>
                    <span className="text-xs font-bold text-[#D4145A] tabular-nums">
                      {formatPKR(settings.tcsFee)} / kg
                    </span>
                  </div>
                  <p className="text-xs text-[#544A4D] leading-relaxed">
                    Andazan 3–4 din mein delivery. Cash payment available hai.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFF8EB] border border-[#E9D19B] p-3 flex items-start gap-2 text-[11px] text-[#7D4F2D]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Khoya perishable dairy item hai; TCS mein 3–4 din lagne se freshness par farq par sakta hai.
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="w-full py-3 px-5 rounded-full bg-gradient-to-b from-[#34A84A] to-[#0F5520] hover:from-[#38B54F] hover:to-[#136527] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                Order Fresh Products Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>

        {/* Clean 3-Step Order Flow Strip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              step: '01',
              title: 'Select Products',
              desc: 'Apni pasand ka Khoya ya Mehndi aur weight chunein.',
            },
            {
              step: '02',
              title: 'Enter Address',
              desc: 'Local Transport (FREE) ya TCS aur delivery address dalein.',
            },
            {
              step: '03',
              title: 'Confirm on WhatsApp',
              desc: 'Order WhatsApp par send karke manually payment confirm karein.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-[#ECE0C9] rounded-2xl px-4 py-3.5 flex items-start gap-3"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1B4A2E] text-[#F6DF9C] text-xs font-bold shrink-0 tabular-nums">
                {item.step}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1B4A2E] leading-tight">
                  {item.title}
                </p>
                <p className="text-[11px] text-[#5C6B61] mt-0.5 leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
