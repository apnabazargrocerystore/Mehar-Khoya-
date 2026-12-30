import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Truck,
  AlertTriangle,
  MessageCircle,
  Trash2,
  Crown,
  Leaf,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppChatUrl,
  formatFirestoreDate,
  formatPKR,
} from '../data/defaults';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
}) => {
  const {
    products,
    navigate,
    addToCart,
    settings,
    reviews,
    user,
    isAdmin,
    signInWithGoogle,
    showToast,
    productsLoadedFromDb,
    isWishlisted,
    toggleWishlist,
    openWhatsAppOrder,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug],
  );

  const defaultWeight =
    product?.weights.find((w) => w.grams === 1000) || product?.weights[0];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedWeightLabel, setSelectedWeightLabel] = useState(
    defaultWeight?.label || '',
  );
  const [quantity, setQuantity] = useState(1);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-[#1B4A2E]">
          Product not found
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-6 py-2.5 bg-gradient-to-b from-[#34A84A] to-[#0F5520] text-white text-sm font-semibold rounded-full cursor-pointer shadow-sm"
        >
          Back to Products
        </button>
      </div>
    );
  }

  const activeWeight =
    product.weights.find((w) => w.label === selectedWeightLabel) ||
    product.weights.find((w) => w.grams === 1000) ||
    product.weights[0];

  const unitPrice = activeWeight?.price || product.basePricePerKg;
  const totalPrice = unitPrice * quantity;
  const favored = isWishlisted(product.id);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const avgRating =
    productReviews.length > 0
      ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
      : null;

  const related = products
    .filter((p) => p.id !== product.id && p.isActive !== false)
    .slice(0, 4);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!user.emailVerified) {
      showToast('Please use a verified Google account to post a review.', 'error');
      return;
    }
    if (!productsLoadedFromDb) {
      showToast(
        'Store catalog must be initialized by Admin before reviews can be posted.',
        'info',
      );
      return;
    }
    if (comment.trim().length < 5) {
      showToast('Please write at least 5 characters for your review.', 'error');
      return;
    }

    setSubmittingReview(true);
    const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        productId: product.id,
        productName: product.name.slice(0, 120),
        userId: user.uid,
        authorName: (user.displayName || 'Verified Customer').slice(0, 80),
        rating: Math.max(1, Math.min(5, Math.round(rating))),
        comment: comment.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      setComment('');
      setRating(5);
      showToast('Thank you! Your review has been published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      showToast('Review deleted.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const whatsappInquiry = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    `Assalam-o-Alaikum, I have a question about ${product.name} (${activeWeight?.label}, Qty ${quantity} = ${formatPKR(totalPrice)}).`,
  );

  const trustLabels =
    product.collection === 'mehndi'
      ? ['Natural Henna', 'Original Pack', 'Fast Delivery']
      : ['Pure Quality', 'Fresh Packed', 'Fast Delivery'];

  return (
    <div className="bg-gradient-to-b from-[#FFFEFA] via-[#FFFDF6] to-[#FAF4E8]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-10 space-y-10 sm:space-y-14">
        {/* Clean Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center flex-wrap gap-1.5 text-xs text-[#6E604C]"
        >
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="hover:text-[#1B4A2E] font-medium cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#C9A45C]" />
          <button
            type="button"
            onClick={() =>
              navigate(
                product.collection === 'khoya' ? { page: 'khoya' } : { page: 'mehndi' },
              )
            }
            className="hover:text-[#1B4A2E] font-medium cursor-pointer"
          >
            {product.collection === 'khoya' ? 'Khoya Collection' : 'Sapna Mehndi'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#C9A45C]" />
          <span className="text-[#1B4A2E] font-semibold truncate max-w-[180px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Luxury Two-Column Product Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Left: Parchment Gold-Halo Gallery */}
          <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
            <div className="relative bg-gradient-to-b from-[#FFFEFA] via-[#FDF8EC] to-[#F7EFDC] border border-[#E5D3AD] ring-1 ring-inset ring-[#F3E8CE] rounded-[28px] shadow-[0_10px_28px_rgba(36,91,58,0.08)] p-5 sm:p-8 flex items-center justify-center overflow-hidden">
              {product.featured && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-5 z-10 w-12 bg-gradient-to-b from-[#1D7E38] via-[#15642B] to-[#0E4A1F] text-[#F5D88A] border-x border-[#C9A45C]/80 pt-2 pb-3 flex flex-col items-center justify-center shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]"
                >
                  <Crown className="w-3.5 h-3.5 mb-0.5 fill-[#F5D88A]" />
                  <span className="font-display font-bold text-[9px] leading-[1.05] tracking-[0.06em] uppercase text-center">
                    Best
                    <br />
                    Seller
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    product.collection === 'khoya' ? { page: 'khoya' } : { page: 'mehndi' },
                  )
                }
                aria-label="Go back"
                className="absolute top-4 right-15 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#E5D3AD] text-[#1B4A2E] flex items-center justify-center shadow-xs cursor-pointer hover:bg-[#FAF1DC]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label={favored ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-xs cursor-pointer transition-colors ${
                  favored
                    ? 'bg-[#D4145A] text-white'
                    : 'bg-white/95 border border-[#E5D3AD] text-[#D4145A] hover:bg-[#FCE7EF]'
                }`}
              >
                <Heart className="w-4 h-4" fill={favored ? 'currentColor' : 'none'} />
              </button>

              <div className="w-full max-w-[390px] aspect-square rounded-full bg-gradient-to-b from-white via-[#FFFDF7] to-[#FAF1DC] ring-2 ring-[#E8D6B0]/85 shadow-[inset_0_0_28px_rgba(201,164,92,0.12)] flex items-center justify-center overflow-hidden">
                <SafeImage
                  src={product.images[selectedImageIdx] || product.images[0]}
                  alt={product.name}
                  fallbackTitle={product.name}
                  className={`w-full h-full object-contain mix-blend-multiply ${
                    product.collection === 'khoya' ? 'scale-[1.22]' : 'scale-[1.03] p-4'
                  }`}
                />
              </div>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 cursor-pointer bg-white p-1.5 ${
                      idx === selectedImageIdx
                        ? 'border-[#1B7B32] shadow-sm'
                        : 'border-[#E5D3AD] opacity-75'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Executive Parchment Purchase Panel */}
          <div className="lg:col-span-6 bg-white border border-[#E7D8BA] rounded-[28px] p-5 sm:p-8 shadow-[0_10px_28px_rgba(36,91,58,0.06)] space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EEF6F1] border border-[#CBE2D2] text-[11px] font-bold text-[#1B4A2E]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B7B32]" />
                  {product.collection === 'khoya' ? 'Mehar Khoya' : 'Sapna Mehndi'}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold ${
                    product.inStock
                      ? 'bg-[#FAF3E3] text-[#6F522B] border border-[#E8D6B0]'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {product.inStock ? `In Stock · ${product.stockCount} available` : 'Out of Stock'}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1B4A2E] leading-[1.06] tracking-tight">
                {product.name}
              </h1>

              {avgRating !== null && (
                <div className="flex items-center gap-1.5 text-sm pt-0.5">
                  <span className="inline-flex items-center gap-0.5 text-[#C9A45C]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4"
                        fill={i < Math.round(avgRating) ? '#C9A45C' : 'none'}
                      />
                    ))}
                  </span>
                  <span className="font-bold text-[#20251F] tabular-nums">
                    {avgRating.toFixed(1)}
                  </span>
                  <span className="text-xs text-[#6E604C]">
                    ({productReviews.length} genuine review{productReviews.length === 1 ? '' : 's'})
                  </span>
                </div>
              )}
            </div>

            {/* Ornamental Price Display */}
            <div className="bg-gradient-to-r from-[#FFFEFA] via-[#FDF7E9] to-[#FAF1DC] border border-[#E9D8B4] rounded-2xl px-4 py-3.5 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl sm:text-[42px] font-bold text-[#13602F] tabular-nums leading-none">
                  Rs {Math.round(totalPrice).toLocaleString('en-PK')}
                </span>
                <span className="text-xs font-bold text-[#1B4A2E] uppercase">
                  PKR
                </span>
              </div>
              <span className="text-xs font-semibold text-[#6F522B] tabular-nums">
                {activeWeight?.label}
                {quantity > 1 ? ` × ${quantity}` : ''}
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-[#4A554C] leading-relaxed">
              {product.description}
            </p>

            {/* Weight Selector Cards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1B4A2E]">
                  Select Weight
                </span>
                <span className="text-[11px] text-[#6F522B] font-medium">
                  Unit: {formatPKR(unitPrice)}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.weights.map((w) => {
                  const active = activeWeight?.label === w.label;
                  return (
                    <button
                      key={w.label}
                      type="button"
                      onClick={() => setSelectedWeightLabel(w.label)}
                      className={`px-3 py-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-b from-[#1D7E38] to-[#115923] text-white border-[#0E4A1F] shadow-[0_4px_12px_rgba(22,115,74,0.28)]'
                          : 'bg-[#FFFEFA] text-[#20251F] border-[#E5D3AD] hover:border-[#1B7B32]'
                      }`}
                    >
                      <span className="block text-xs font-bold leading-tight">
                        {w.label}
                      </span>
                      <span
                        className={`block text-[11px] mt-0.5 tabular-nums font-semibold ${
                          active ? 'text-[#F5D88A]' : 'text-[#13602F]'
                        }`}
                      >
                        {formatPKR(w.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between bg-[#FAF5E9]/70 border border-[#EAE0C8] rounded-2xl px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B4A2E]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#DEC99C] rounded-full bg-white shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#1B4A2E] hover:bg-[#FAF1DC] rounded-l-full cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums min-w-[2.5rem] text-center text-[#1B4A2E]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="p-2.5 text-[#1B4A2E] hover:bg-[#FAF1DC] rounded-r-full cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons: Glossy Add to Cart, Official WhatsApp Order, Online Checkout */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={!product.inStock || !activeWeight}
                onClick={() =>
                  activeWeight && openWhatsAppOrder(product, activeWeight, quantity)
                }
                className="w-full py-3.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-45 shadow-[0_6px_16px_rgba(37,211,102,0.34)] transition-all cursor-pointer"
              >
                <svg
                  viewBox="0 0 32 32"
                  className="w-5 h-5 shrink-0 fill-current"
                  aria-hidden="true"
                >
                  <path d="M16.01 3C8.83 3 3 8.82 3 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.71-1.76a13 13 0 0 0 6.3 1.61h.01C23.19 28.85 29 23.03 29 15.86 29 8.75 23.18 3 16.01 3zm0 23.66h-.01a10.7 10.7 0 0 1-5.46-1.49l-.39-.23-4.05 1.06 1.08-3.95-.25-.41a10.7 10.7 0 0 1-1.64-5.65c0-5.93 4.82-10.75 10.76-10.75 2.87 0 5.57 1.12 7.6 3.15a10.68 10.68 0 0 1 3.14 7.61c0 5.93-4.82 10.66-10.78 10.66zm5.9-8.04c-.32-.16-1.91-.94-2.21-1.05-.3-.11-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.86-1.61-1.92-1.8-2.24-.19-.32-.02-.49.14-.65.15-.15.32-.38.48-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.55-.73-.56h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.11-1.13 2.7s1.16 3.13 1.32 3.35c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.48.21 2.04.13.62-.09 1.91-.78 2.18-1.54.27-.76.27-1.41.19-1.54-.08-.13-.3-.21-.62-.38z" />
                </svg>
                <span>Direct WhatsApp Order ({settings.phone})</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!product.inStock || !activeWeight}
                  onClick={() => activeWeight && addToCart(product, activeWeight, quantity, true)}
                  className="w-full py-3 rounded-full bg-gradient-to-b from-[#34A84A] via-[#1B7B32] to-[#0F5520] hover:from-[#38B54F] hover:to-[#136527] text-white text-sm font-bold border border-[#0D461B] shadow-[0_5px_14px_rgba(22,115,74,0.28),inset_0_1px_0_rgba(255,255,255,0.35)] inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer transition-all"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  disabled={!product.inStock || !activeWeight}
                  onClick={() => {
                    if (!activeWeight) return;
                    addToCart(product, activeWeight, quantity, false);
                    navigate({ page: 'checkout' });
                  }}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-[#D4145A] to-[#B8104E] hover:from-[#C21152] hover:to-[#A30D44] text-white text-sm font-bold shadow-[0_4px_12px_rgba(212,20,90,0.22)] disabled:opacity-45 transition-all cursor-pointer"
                >
                  Checkout Online
                </button>
              </div>
            </div>

            {/* Trust Strip Inside Purchase Card */}
            <div className="pt-3 border-t border-[#EFE5D1] flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#4A5344]">
              <span className="inline-flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5 text-[#2B8A3E]" />
                {trustLabels[0]}
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2B8A3E]" />
                {trustLabels[1]}
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#2B8A3E]" />
                {trustLabels[2]}
              </span>
            </div>

            <div className="text-center">
              <a
                href={whatsappInquiry}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B61] hover:text-[#16734A] hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Have a question before ordering? Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Structured Details, Ingredients & Delivery Transparency */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {product.specifications && (
            <div className="lg:col-span-2 bg-gradient-to-b from-[#FFFEFA] to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-5 sm:p-7 space-y-4 shadow-[0_6px_20px_rgba(36,91,58,0.04)]">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4A2E]">
                Product Specifications
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.specifications.split(' · ').map((item) => {
                  const [label, ...rest] = item.split(': ');
                  const value = rest.join(': ');
                  return (
                    <div
                      key={item}
                      className="bg-white border border-[#EAE0C8] rounded-2xl px-4 py-3 text-xs sm:text-sm"
                    >
                      {value ? (
                        <>
                          <span className="block font-bold text-[#8B5E3C] text-[10px] uppercase tracking-wider mb-0.5">
                            {label}
                          </span>
                          <span className="text-[#20251F] font-medium leading-snug">
                            {value}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#20251F] font-medium">{item}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {product.ingredients && (
              <div className="bg-white border border-[#E5D3AD] rounded-3xl p-5 space-y-1.5 shadow-2xs">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B4A2E]">
                  Ingredients &amp; Quality
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6B61] leading-relaxed">
                  {product.ingredients}
                </p>
              </div>
            )}

            {product.sweetenerInfo && (
              <div className="p-5 rounded-3xl bg-[#FCE7EF]/55 border border-[#F2D5E0] space-y-1">
                <h2 className="font-bold text-[#D4145A] text-xs uppercase tracking-wider">
                  Sweetener &amp; Dietary Note
                </h2>
                <p className="text-xs text-[#4A5950] leading-relaxed">
                  {product.sweetenerInfo}
                </p>
              </div>
            )}

            <div className="p-5 rounded-3xl bg-white border border-[#E5D3AD] space-y-2.5 shadow-2xs">
              <div className="flex items-start gap-2.5 text-xs text-[#4A554C]">
                <Truck className="w-4 h-4 text-[#1B7B32] mt-0.5 shrink-0" />
                <p className="leading-relaxed">
                  <strong>Local Transport:</strong>{' '}
                  <span className="font-bold text-[#16734A]">
                    {settings.localTransportFee === 0 ? 'FREE' : formatPKR(settings.localTransportFee)}
                  </span>{' '}
                  (Cash payment, bus stop collection)
                  <br />
                  <strong>TCS Delivery:</strong> {formatPKR(settings.tcsFee)} / kg (Cash payment, approx. 3–4 days)
                </p>
              </div>
              {product.collection === 'khoya' && (
                <div className="flex items-start gap-2 pt-2.5 border-t border-[#EFE5D1] text-xs text-[#8B5E3C]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    Khoya is perishable; extended 3–4 day TCS transit may affect freshness and quality.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="pt-8 border-t border-[#E8DEC7]">
          <h2 className="font-display text-3xl font-bold text-[#1B4A2E] mb-6">
            Customer Reviews
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white border border-[#E5D3AD] rounded-3xl p-5 sm:p-6 space-y-4 self-start shadow-2xs"
            >
              <h3 className="font-display text-2xl font-bold text-[#1B4A2E]">
                Write a Review
              </h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className="w-5 h-5 text-[#C9A45C]"
                      fill={star <= rating ? '#C9A45C' : 'none'}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
                placeholder="Share your honest experience..."
                className="w-full bg-[#FFFEFA] border border-[#E5D3AD] rounded-2xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1B7B32]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-full bg-gradient-to-b from-[#34A84A] to-[#0F5520] text-white text-xs font-bold cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {user
                  ? submittingReview
                    ? 'Submitting...'
                    : 'Submit Review'
                  : 'Sign in with Google to Review'}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {productReviews.length === 0 ? (
                <div className="bg-gradient-to-br from-white to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-8 text-center space-y-2">
                  <Star className="w-6 h-6 text-[#C9A45C] mx-auto" />
                  <p className="font-display text-2xl font-bold text-[#1B4A2E]">
                    No reviews yet
                  </p>
                  <p className="text-xs sm:text-sm text-[#5C6B61]">
                    Be the first real customer to review {product.name}.
                  </p>
                </div>
              ) : (
                productReviews.map((r) => (
                  <article
                    key={r.id}
                    className="bg-white border border-[#E5D3AD] rounded-3xl p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex gap-0.5 text-[#C9A45C] mb-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4"
                              fill={i < r.rating ? '#C9A45C' : 'none'}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-[#5C6B61]">
                          <strong className="text-[#20251F]">{r.authorName}</strong> ·{' '}
                          {formatFirestoreDate(r.createdAt)}
                        </p>
                      </div>
                      {(isAdmin || (user && user.uid === r.userId)) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(r.id)}
                          className="p-1 text-[#D4145A] cursor-pointer"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#20251F] mt-2.5 leading-relaxed">
                      {r.comment}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="pt-8 border-t border-[#E8DEC7]">
            <h2 className="font-display text-3xl font-bold text-[#1B4A2E] mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
