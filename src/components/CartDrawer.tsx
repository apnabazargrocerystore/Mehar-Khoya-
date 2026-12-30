import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/defaults';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    navigate,
    settings,
  } = useStore();

  if (!cartDrawerOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#20251F]/45 backdrop-blur-[1px]"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside
        aria-label="Shopping cart drawer"
        className="relative w-full max-w-md bg-[#FFFDF6] h-full flex flex-col shadow-2xl border-l border-[#F0DFE5]"
      >
        <div className="px-6 py-4 border-b border-[#EFE3D6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D4145A]" />
            <h2 className="font-display text-2xl font-bold text-[#20251F]">
              My Cart ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 text-[#5C6B61] hover:text-[#20251F] rounded-full hover:bg-[#FCE7EF] cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" strokeWidth={1.6} />
              </div>
              <p className="text-sm text-[#5C6B61]">
                Your shopping cart is currently empty.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="px-6 py-2.5 bg-[#D4145A] text-white text-sm font-semibold rounded-full hover:bg-[#B8104E] cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.weightLabel}`}
                className="flex gap-3 p-3 rounded-2xl bg-white border border-[#EFE4D8]"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF4EA] shrink-0">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="w-full h-full object-contain bg-white p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#20251F] leading-snug truncate">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.weightLabel)}
                      className="text-[#D4145A] hover:text-red-700 p-0.5 cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#5C6B61] mt-0.5">{item.weightLabel}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E6D9C5] rounded-full bg-[#FFFDF6]">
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
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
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
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#D4145A] tabular-nums">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#EFE3D6] bg-white space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#5C6B61]">Subtotal</span>
                <span className="font-bold text-lg text-[#D4145A] tabular-nums">
                  {formatPKR(cartSubtotal)}
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#1B4A2E]">
                Local Transport:{' '}
                <strong>
                  {settings.localTransportFee === 0
                    ? 'FREE'
                    : formatPKR(settings.localTransportFee)}
                </strong>{' '}
                · TCS: <strong>{formatPKR(settings.tcsFee)}/kg</strong> · Cash Payment
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="w-full py-3 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                className="w-full py-2.5 rounded-full bg-[#FCE7EF] text-[#D4145A] text-sm font-semibold hover:bg-[#F9D6E4] transition-colors cursor-pointer"
              >
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
