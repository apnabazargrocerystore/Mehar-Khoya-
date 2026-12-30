import React from 'react';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  calculateShippingFee,
  formatPKR,
  formatWeightLabel,
} from '../data/defaults';
import { SafeImage } from '../components/SafeImage';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    settings,
    updateCartQuantity,
    updateCartWeight,
    removeFromCart,
    navigate,
  } = useStore();

  const localEstimate = calculateShippingFee('local-transport', cart, settings);
  const tcsEstimate = calculateShippingFee('tcs', cart, settings);
  const estimatedDelivery = settings.localTransportEnabled
    ? localEstimate.fee
    : settings.tcsEnabled
      ? tcsEstimate.fee
      : 0;
  const grandTotal = cartSubtotal + (cart.length > 0 ? estimatedDelivery : 0);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-4xl font-bold text-[#20251F]">
          Your Cart is Empty
        </h1>
        <p className="text-sm text-[#5C6B61]">
          Add fresh Mehar Khoya or Special New Sapna Mehndi Powder to get started.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-8 py-3 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-sm font-semibold cursor-pointer shadow-sm"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="p-2 -ml-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
          aria-label="Back to shop"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#20251F]">
          My Cart
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        {/* Item Cards */}
        <div className="lg:col-span-2 space-y-3.5">
          {cart.map((item) => (
            <div
              key={`${item.productId}-${item.weightLabel}`}
              className="bg-white border border-[#EFE4D8] rounded-2xl p-4 flex gap-3.5 shadow-[0_2px_10px_rgba(32,37,31,0.03)]"
            >
              <button
                type="button"
                onClick={() => navigate({ page: 'product', slug: item.slug })}
                className="w-22 h-22 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#FAF4EA] shrink-0 cursor-pointer"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  fallbackTitle={item.name}
                  className="w-full h-full object-contain bg-white p-1"
                />
              </button>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', slug: item.slug })}
                      className="font-semibold text-sm sm:text-base text-[#20251F] hover:text-[#245B3A] text-left leading-snug line-clamp-2 cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-[#5C6B61] mt-0.5">{item.weightLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.weightLabel)}
                    className="p-1.5 text-[#D4145A] hover:bg-[#FCE7EF] rounded-full cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm sm:text-base text-[#D4145A] tabular-nums">
                    {formatPKR(item.unitPrice * item.quantity)}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.availableWeights?.length > 0 && (
                      <select
                        value={item.weightLabel}
                        onChange={(e) => {
                          const found = item.availableWeights.find(
                            (w) => w.label === e.target.value,
                          );
                          if (found) {
                            updateCartWeight(item.productId, item.weightLabel, found);
                          }
                        }}
                        aria-label={`Weight for ${item.name}`}
                        className="bg-[#FFFDF6] border border-[#E5D7C6] rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        {item.availableWeights.map((w) => (
                          <option key={w.label} value={w.label}>
                            {w.label}
                          </option>
                        ))}
                      </select>
                    )}

                    <div className="inline-flex items-center border border-[#E5D7C6] rounded-full bg-[#FFFDF6]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.weightLabel,
                            item.quantity - 1,
                          )
                        }
                        className="p-1.5 text-[#20251F] hover:bg-[#FCE7EF] rounded-l-full cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.weightLabel,
                            item.quantity + 1,
                          )
                        }
                        className="p-1.5 text-[#20251F] hover:bg-[#FCE7EF] rounded-r-full cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary matching Storyboard Screen 07 */}
        <aside className="bg-white border border-[#EFE4D8] rounded-2xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-24 shadow-xs">
          <div className="space-y-2.5 text-sm border-b border-[#F2E9DD] pb-4">
            <div className="flex justify-between">
              <span className="text-[#5C6B61]">Total Weight:</span>
              <span className="font-semibold text-[#20251F] tabular-nums">
                {formatWeightLabel(localEstimate.totalGrams)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6B61]">Subtotal:</span>
              <span className="font-semibold text-[#20251F] tabular-nums">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6B61]">Local Transport:</span>
              <span className="font-bold text-[#16734A] tabular-nums">
                {localEstimate.fee === 0 ? 'FREE' : formatPKR(localEstimate.fee)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#5C6B61]">TCS ({tcsEstimate.billableKg} kg × {formatPKR(tcsEstimate.ratePerKg)}):</span>
              <span className="font-semibold text-[#20251F] tabular-nums">
                {formatPKR(tcsEstimate.fee)}
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#1B4A2E] bg-[#EEF6F1] border border-[#CBE2D2] rounded-xl px-3 py-2">
              Cash payment accepted for both Local Transport (FREE) &amp; TCS ({formatPKR(tcsEstimate.ratePerKg)}/kg).
            </p>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-base font-bold text-[#20251F]">Grand Total:</span>
            <span className="text-xl font-bold text-[#D4145A] tabular-nums">
              {formatPKR(grandTotal)}
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="w-full py-3 rounded-full bg-[#FCE7EF] hover:bg-[#F9D5E3] text-[#D4145A] text-sm font-semibold transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'checkout' })}
              className="w-full py-3.5 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
