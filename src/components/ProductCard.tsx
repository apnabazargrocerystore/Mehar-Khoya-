import React from 'react';
import {
  Crown,
  ShoppingCart,
  Star,
  Leaf,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

function getCardMeta(product: Product): {
  title: string;
  subtitle: string;
  titleColor: string;
  badges: [string, string, string];
} {
  switch (product.category) {
    case 'special-khoya':
      return {
        title: 'Fresh Khoya',
        subtitle: '',
        titleColor: 'text-[#3A2210]',
        badges: ['Pure Quality', 'Fresh Packed', 'Fast Delivery'],
      };
    case 'green-khoya':
      return {
        title: 'Green Khoya',
        subtitle: 'Pista Flavour',
        titleColor: 'text-[#1B4A2E]',
        badges: ['Pure Quality', 'Fresh Packed', 'Fast Delivery'],
      };
    case 'sugar-free-khoya':
      return {
        title: 'White Sugar Free Khoya',
        subtitle: 'Sugar Free',
        titleColor: 'text-[#3A2210]',
        badges: ['Pure Quality', 'Fresh Packed', 'Fast Delivery'],
      };
    case 'sapna-mehndi':
      return {
        title: 'New Sapna Mehndi',
        subtitle: 'Natural Henna',
        titleColor: 'text-[#1B4A2E]',
        badges: ['Natural Henna', 'Original Pack', 'Fast Delivery'],
      };
    default:
      return {
        title: product.name,
        subtitle: '',
        titleColor: 'text-[#20251F]',
        badges: ['Pure Quality', 'Carefully Packed', 'Fast Delivery'],
      };
  }
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, reviews } = useStore();
  const displayWeight =
    product.weights.find((w) => w.grams === 1000) || product.weights[0];
  const displayPrice = displayWeight?.price ?? product.basePricePerKg;
  const meta = getCardMeta(product);
  const isKhoyaTray = product.collection === 'khoya';

  // Genuine Firestore reviews only — never show fabricated ratings
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const avgRating =
    productReviews.length > 0
      ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
      : null;

  const openDetails = () => {
    navigate({ page: 'product', slug: product.slug });
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!displayWeight || !product.inStock) return;
    addToCart(product, displayWeight, 1, true);
  };

  return (
    <article
      onClick={openDetails}
      className="group relative bg-gradient-to-b from-[#FFFEFA] via-[#FDF8EC] to-[#F7EFDC] rounded-[22px] overflow-hidden flex flex-col cursor-pointer border border-[#E5D3AD] ring-1 ring-inset ring-[#F3E8CE] shadow-[0_8px_24px_rgba(36,91,58,0.08)] hover:shadow-[0_14px_32px_rgba(27,74,46,0.16)] hover:-translate-y-0.5 transition-all duration-200"
    >
      {/* Royal Emerald Best Seller Ribbon Badge */}
      {product.featured && (
        <div
          aria-hidden="true"
          className="absolute top-0 left-2.5 sm:left-3.5 z-10 w-10 sm:w-12 bg-gradient-to-b from-[#1D7E38] via-[#15642B] to-[#0E4A1F] text-[#F5D88A] border-x border-[#C9A45C]/80 pt-1.5 pb-2.5 flex flex-col items-center justify-center shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]"
        >
          <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 mb-0.5 fill-[#F5D88A]" />
          <span className="font-display font-bold text-[7.5px] sm:text-[9px] leading-[1.05] tracking-[0.06em] uppercase text-center">
            Best
            <br />
            Seller
          </span>
        </div>
      )}

      {/* Gold Halo Image Stage */}
      <div className="relative pt-4 sm:pt-5 pb-1 px-3 flex items-center justify-center">
        <div className="relative w-full max-w-[190px] sm:max-w-[230px] aspect-square rounded-full bg-gradient-to-b from-white via-[#FFFDF7] to-[#FAF1DC] ring-2 ring-[#E8D6B0]/80 shadow-[inset_0_0_24px_rgba(201,164,92,0.12)] flex items-center justify-center overflow-hidden">
          <SafeImage
            src={product.images[0]}
            alt={meta.title}
            fallbackTitle={meta.title}
            className={`w-full h-full object-contain mix-blend-multiply transition-transform duration-300 ${
              isKhoyaTray
                ? 'scale-[1.24] group-hover:scale-[1.30]'
                : 'scale-[1.02] p-3 group-hover:scale-[1.08]'
            }`}
          />
        </div>
      </div>

      {/* Heritage Typography + Real Details */}
      <div className="px-2.5 sm:px-4 pt-2 pb-3.5 flex flex-col items-center text-center flex-1">
        <h3
          className={`font-display font-bold ${meta.titleColor} text-[19px] sm:text-[26px] leading-[1.08] tracking-tight`}
        >
          {meta.title}
        </h3>

        {/* Ornamental Weight Line */}
        <div className="mt-1 flex items-center justify-center gap-1.5 w-full max-w-[140px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A45C]" />
          <span className="text-[11px] sm:text-xs font-semibold text-[#6F522B] tabular-nums whitespace-nowrap">
            {displayWeight?.label || '1 Kg'}
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A45C]" />
        </div>

        {/* Subtitle (e.g. Pista Flavour / Sugar Free / Natural Henna) */}
        {meta.subtitle && (
          <p className="mt-0.5 text-[11px] sm:text-[13px] font-semibold text-[#1B6A37] tracking-wide">
            {meta.subtitle}
          </p>
        )}

        {/* Genuine Customer Rating (only when real reviews exist) */}
        {avgRating !== null && (
          <div className="mt-1 flex items-center justify-center gap-1 text-[10px] sm:text-[11px] text-[#6F522B]">
            <Star className="w-3 h-3 text-[#C9A45C]" fill="#C9A45C" />
            <span className="font-bold tabular-nums">{avgRating.toFixed(1)}</span>
            <span className="text-[#856F52]">
              ({productReviews.length} review{productReviews.length === 1 ? '' : 's'})
            </span>
          </div>
        )}

        {/* Bold Emerald Heritage Price */}
        <div className="mt-2 flex items-baseline justify-center gap-1">
          <span className="font-display font-bold text-[#13602F] text-[22px] sm:text-[30px] leading-none tabular-nums">
            Rs {Math.round(displayPrice).toLocaleString('en-PK')}
          </span>
          <span className="text-[10px] sm:text-xs font-bold text-[#1B4A2E] uppercase">
            PKR
          </span>
        </div>

        {/* Ornamental diamond separator */}
        <div className="mt-1.5 mb-2.5 flex items-center justify-center gap-1.5 w-full max-w-[120px]">
          <span className="h-px flex-1 bg-[#DFC896]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A45C]" />
          <span className="h-px flex-1 bg-[#DFC896]" />
        </div>

        {/* Glossy Emerald Add to Cart Pill Button */}
        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleAddToCart}
          className="mt-auto w-full max-w-[205px] py-2 sm:py-2.5 px-3 rounded-full bg-gradient-to-b from-[#34A84A] via-[#1B7B32] to-[#0F5520] hover:from-[#38B54F] hover:to-[#136527] text-white text-xs sm:text-sm font-bold border border-[#0D461B] shadow-[0_5px_14px_rgba(22,115,74,0.32),inset_0_1px_0_rgba(255,255,255,0.35)] inline-flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer transition-all whitespace-nowrap"
        >
          <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2.2} />
          <span>{product.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
        </button>

        {/* Bottom Micro Trust Row */}
        <div className="mt-2.5 pt-2 border-t border-[#E6D7B8]/70 w-full hidden sm:flex items-center justify-center gap-2 text-[9.5px] font-semibold text-[#4A5344]">
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Leaf className="w-3 h-3 text-[#2B8A3E]" />
            {meta.badges[0]}
          </span>
          <span className="text-[#D4C29B]">|</span>
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 text-[#2B8A3E]" />
            {meta.badges[1]}
          </span>
          <span className="text-[#D4C29B]">|</span>
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Truck className="w-3 h-3 text-[#2B8A3E]" />
            {meta.badges[2]}
          </span>
        </div>
        <div className="mt-2 flex sm:hidden items-center justify-center gap-1.5 text-[9px] font-semibold text-[#4A5344]">
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Leaf className="w-2.5 h-2.5 text-[#2B8A3E]" />
            {meta.badges[0]}
          </span>
          <span className="text-[#D4C29B]">·</span>
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Truck className="w-2.5 h-2.5 text-[#2B8A3E]" />
            Fast Delivery
          </span>
        </div>
      </div>
    </article>
  );
};
