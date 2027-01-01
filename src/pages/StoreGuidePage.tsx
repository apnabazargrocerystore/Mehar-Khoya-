import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Bus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Gem,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FAQ_ITEMS,
  GREEN_KHOYA_IMAGE,
  SAPNA_MEHNDI_IMAGE,
  SPECIAL_KHOYA_IMAGE,
  SUGARFREE_KHOYA_IMAGE,
  buildWhatsAppChatUrl,
  formatPKR,
} from '../data/defaults';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';

export const StoreGuidePage: React.FC = () => {
  const { settings, products, navigate, showToast } = useStore();
  const [copiedKey, setCopiedKey] = useState<'address' | 'phone' | 'link' | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeProducts = products.filter((p) => p.isActive !== false);

  const qualityItems = [
    {
      title: 'Mehar Special Khoya',
      subtitle: 'Golden-brown slow-cooked mawa with almonds & pistachios',
      image:
        activeProducts.find((p) => p.category === 'special-khoya')?.images[0] ||
        SPECIAL_KHOYA_IMAGE,
      slug: 'mehar-special-khoya',
      badge: 'Fresh Batch',
    },
    {
      title: 'Green Pista Khoya',
      subtitle: 'Traditional vibrant green khoya garnished with pistachios',
      image:
        activeProducts.find((p) => p.category === 'green-khoya')?.images[0] ||
        GREEN_KHOYA_IMAGE,
      slug: 'premium-special-green-khoya',
      badge: 'Pista Flavour',
    },
    {
      title: 'White Sugar-Free Khoya',
      subtitle:
        'Creamy white sugar-free khoya with almonds & pistachios. Confirm sweetener notes on WhatsApp before ordering.',
      image:
        activeProducts.find((p) => p.category === 'sugar-free-khoya')?.images[0] ||
        SUGARFREE_KHOYA_IMAGE,
      slug: 'special-sugar-free-khoya',
      badge: 'Sugar-Free',
    },
    {
      title: 'Special New Sapna Mehndi',
      subtitle:
        'Original Hamza Mehran Product from Bypass Mehar — finely milled traditional mehndi powder.',
      image:
        activeProducts.find((p) => p.category === 'sapna-mehndi')?.images[0] ||
        SAPNA_MEHNDI_IMAGE,
      slug: 'special-new-sapna-mehndi-powder',
      badge: 'Original Pack',
    },
  ];

  const handleCopy = async (key: 'address' | 'phone' | 'link', text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} copied.`);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const whatsappUrl = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum, I want to ask about your products, quality, and payment details.',
  );

  const websiteLabel = 'Meharkhoya.online';
  const shareUrl = 'https://meharkhoya.online';

  return (
    <div className="bg-[#FFFDF6] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* 1. Royal Hero Header Card */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F4225] via-[#175734] to-[#0B301B] text-[#FFFDF6] p-6 sm:p-10 text-center border-2 border-[#DFC078]/60 shadow-[0_14px_34px_rgba(15,66,37,0.18)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(235,204,132,0.2),transparent_65%)]"
        />
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <div className="inline-flex bg-white rounded-2xl px-4 py-2.5 border border-[#DFC078] shadow-md">
            <span className="hidden sm:inline-flex">
              <BrandLogo logoUrl={settings.logoUrl} size={62} />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandLogo logoUrl={settings.logoUrl} size={48} />
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#DFC078]/40 text-[#F6DF9C] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Complete Customer Guide
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Quality, Payment &amp; Shop Details
            </h1>
            <p className="text-xs sm:text-sm text-[#D8EBDD] leading-relaxed max-w-xl mx-auto">
              Yahan hamari shop ka complete address, quality standard, delivery charges, aur WhatsApp payment guide maujood hai — taake aapko order dene mein koi pareshani na ho.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: {settings.phone}
            </a>
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-[#DFC078]/50 text-[#FFFDF6] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#F6DF9C]" />
              Call Direct
            </a>
          </div>
        </div>
      </section>

      {/* 2. Shop Owner, Full Address & Quick Share Details */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#16734A]">
              Verified Shop Information
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4A2E]">
              Hamara Address &amp; Contact
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Owner & Store Name */}
          <article className="bg-gradient-to-b from-white to-[#FAF4E7] border border-[#E5D3AD] rounded-3xl p-5 space-y-3 shadow-2xs">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF6F1] text-[#16734A] flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B61]">
                Shop &amp; Owner
              </p>
              <h3 className="font-display text-xl font-bold text-[#1B4A2E] mt-0.5">
                {settings.ownerName}
              </h3>
              <p className="text-xs text-[#4A5950] mt-1 leading-relaxed">
                {settings.businessName}
              </p>
            </div>
          </article>

          {/* Full Address with Copy */}
          <article className="bg-gradient-to-b from-white to-[#FAF4E7] border border-[#E5D3AD] rounded-3xl p-5 flex flex-col justify-between gap-3 shadow-2xs">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B61]">
                  Shop Address
                </p>
                <p className="text-sm font-semibold text-[#1B4A2E] mt-1 leading-relaxed">
                  {settings.address}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('address', settings.address, 'Shop address')}
              className="self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EEF6F1] border border-[#DEC99C] text-[11px] font-bold text-[#1B4A2E] cursor-pointer transition-colors"
            >
              {copiedKey === 'address' ? (
                <Check className="w-3.5 h-3.5 text-[#16734A]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === 'address' ? 'Copied!' : 'Copy Address'}
            </button>
          </article>

          {/* Phone / WhatsApp & App Link */}
          <article className="bg-gradient-to-b from-white to-[#FAF4E7] border border-[#E5D3AD] rounded-3xl p-5 flex flex-col justify-between gap-3 shadow-2xs">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E8F8EE] text-[#128C4B] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B61]">
                  Phone, WhatsApp &amp; App
                </p>
                <p className="text-lg font-bold text-[#1B4A2E] tabular-nums mt-0.5">
                  {settings.phone}
                </p>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[#16734A] hover:underline mt-1 inline-block"
                >
                  {websiteLabel}
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy('phone', settings.phone, 'Phone number')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#EEF6F1] border border-[#DEC99C] text-[11px] font-bold text-[#1B4A2E] cursor-pointer"
              >
                {copiedKey === 'phone' ? (
                  <Check className="w-3 h-3 text-[#16734A]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedKey === 'phone' ? 'Copied' : 'Copy Number'}
              </button>
              {shareUrl && (
                <button
                  type="button"
                  onClick={() => handleCopy('link', shareUrl, 'Website link')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#FCE7EF] border border-[#F2D3DF] text-[11px] font-bold text-[#D4145A] cursor-pointer"
                >
                  {copiedKey === 'link' ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedKey === 'link' ? 'Copied' : 'Copy Link'}
                </button>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* 3. Payment & Delivery Policy */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <article className="bg-white border border-[#E5D3AD] rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#25A84A] to-[#126835] text-white flex items-center justify-center shrink-0">
              <Banknote className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1B4A2E] leading-tight">
                Payment Policy
              </h2>
              <p className="text-xs text-[#5C6B61]">
                Simple, direct &amp; manually confirmed on WhatsApp
              </p>
            </div>
          </div>

          <ul className="space-y-3 text-xs sm:text-sm text-[#2F3E34]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
              <span>
                <strong>Koi Login Ya Card Nahi:</strong> Website par account banane ya card dalne ki koi zaroorat nahi hai.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
              <span>
                <strong>Cash Payment Available:</strong> Local Transport (FREE) aur TCS Delivery (Rs. 250/kg) dono mein cash payment accepted hai.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
              <span>
                <strong>Manual Online Transfer:</strong> Online payment ki details (JazzCash, SadaPay, Bank) sirf WhatsApp chat (<strong>{settings.phone}</strong>) par manually confirm ki jati hain.
              </span>
            </li>
          </ul>
        </article>

        <article className="bg-white border border-[#E5D3AD] rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4145A] to-[#A60F46] text-white flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1B4A2E] leading-tight">
                Shipping &amp; Delivery
              </h2>
              <p className="text-xs text-[#5C6B61]">
                Mehar, Sindh se poore Pakistan mein parcel dispatch
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#EEF6F1] border border-[#CBE2D2] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B4A2E]">
                  <Bus className="w-4 h-4 text-[#16734A]" />
                  Local Transport
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#16734A] text-white text-[11px] font-bold">
                  {settings.localTransportFee === 0
                    ? 'FREE'
                    : formatPKR(settings.localTransportFee)}
                </span>
              </div>
              <p className="text-xs text-[#3C5846] leading-relaxed">
                Free shipping (Rs. 0). Parcel aapke shehar ke bus stop se collect hota hai — fresh Khoya ke liye sab se tez option.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF6F9] border border-[#F2D3DF] p-3.5 space-y-1">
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
                Delivery time andazan 3–4 din. Cash payment available hai.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF8EB] border border-[#E9D19B] p-3 flex items-start gap-2 text-[11px] text-[#7D4F2D]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Khoya perishable dairy item hai; TCS mein 3–4 din transit ki wajah se freshness aur texture par farq par sakta hai.
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* 4. Our Quality & Pure Products */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#16734A] inline-flex items-center gap-1">
              <Gem className="w-3.5 h-3.5" />
              Mehar Quality Standard
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4A2E]">
              Hamari Quality &amp; Packing
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="text-xs font-semibold text-[#D4145A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Browse All Products
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#4A5950] leading-relaxed max-w-3xl">
          {settings.aboutStory}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {qualityItems.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => navigate({ page: 'product', slug: item.slug })}
              className="group text-left bg-white border border-[#E5D3AD] hover:border-[#16734A] rounded-3xl p-4 space-y-3 shadow-2xs transition-all cursor-pointer"
            >
              <div className="aspect-square rounded-2xl bg-gradient-to-b from-[#FAF3E4] to-white border border-[#EFE4D8] flex items-center justify-center overflow-hidden p-2">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF6F1] text-[#16734A] text-[10px] font-bold">
                  {item.badge}
                </span>
                <h3 className="font-display text-lg font-bold text-[#1B4A2E] leading-tight">
                  {item.title}
                </h3>
                <p className="text-[11px] text-[#5C6B61] leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Quick 3-Step Order Guide */}
      <section className="rounded-3xl bg-gradient-to-r from-[#EEF6F1] via-[#FFFDF6] to-[#FAF3E4] border border-[#DFD2B6] p-5 sm:p-7 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1B4A2E]">
          Order Dene Ka Aasaan Tariqa
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {[
            {
              step: '01',
              title: 'Product & Weight Chunein',
              desc: 'Products page se apni pasand ka Khoya ya Mehndi aur quantity select karein.',
            },
            {
              step: '02',
              title: 'Address & Delivery Dalein',
              desc: 'Apna naam, mobile, shehar, address aur Local Transport (FREE) ya TCS select karein.',
            },
            {
              step: '03',
              title: 'WhatsApp Par Confirm Karein',
              desc: 'Order summary seedha WhatsApp par send karein aur manually payment confirm karein.',
            },
          ].map((s) => (
            <div
              key={s.step}
              className="bg-white border border-[#E5D3AD] rounded-2xl p-4 flex items-start gap-3"
            >
              <span className="w-8 h-8 rounded-full bg-[#1B4A2E] text-[#F6DF9C] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                {s.step}
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#1B4A2E] leading-snug">
                  {s.title}
                </h3>
                <p className="text-xs text-[#5C6B61] mt-1 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Common Questions (FAQ) */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4A2E]">
          Aksar Pooche Jaane Wale Sawal (FAQ)
        </h2>
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white border border-[#E5D3AD] rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF6EC] transition-colors"
                >
                  <span className="text-xs sm:text-sm font-bold text-[#1B4A2E]">
                    {item.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#16734A] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#5C6B61] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-[#4A5950] leading-relaxed border-t border-[#F2E9DD] pt-3">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
