import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Truck,
  ArrowLeft,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PAKISTAN_CITIES,
  calculateShippingFee,
  formatPKR,
  formatWeightLabel,
  generateOrderNumber,
  saveGuestOrder,
} from '../data/defaults';
import { DeliveryMethod } from '../types/store';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    clearCart,
    settings,
    navigate,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [city, setCity] = useState('Karachi');
  const [customCity, setCustomCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    settings.localTransportEnabled ? 'local-transport' : 'tcs',
  );
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#20251F]">
          No items to check out
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-6 py-2.5 bg-[#D4145A] text-white text-sm font-semibold rounded-full cursor-pointer"
        >
          Browse Shop
        </button>
      </div>
    );
  }

  const hasKhoya = cart.some((item) => item.collection === 'khoya');
  const localShipping = calculateShippingFee('local-transport', cart, settings);
  const tcsShipping = calculateShippingFee('tcs', cart, settings);
  const activeShipping =
    deliveryMethod === 'local-transport' ? localShipping : tcsShipping;
  const shippingFee = activeShipping.fee;
  const grandTotal = cartSubtotal + shippingFee;
  const resolvedCity = city === 'Other' ? customCity.trim() : city;

  const paymentChoiceLabel = 'Confirm manually on WhatsApp';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (mobile.trim().length < 7) {
      showToast('Please enter a valid mobile number.', 'error');
      return;
    }
    if (!resolvedCity || resolvedCity.length < 2) {
      showToast('Please select or enter your city.', 'error');
      return;
    }
    if (address.trim().length < 5) {
      showToast('Please enter your complete delivery address.', 'error');
      return;
    }

    setSubmitting(true);
    const orderNumber = generateOrderNumber();
    const nowIso = new Date().toISOString();

    const orderItems = cart.map((i) => ({
      productId: i.productId,
      name: i.name.slice(0, 120),
      image: i.image,
      weightLabel: i.weightLabel,
      grams: i.grams,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
      lineTotal: i.unitPrice * i.quantity,
    }));

    saveGuestOrder({
      orderNumber,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      whatsapp: whatsapp.trim() || mobile.trim(),
      city: resolvedCity,
      address: address.trim(),
      postalCode: postalCode.trim(),
      notes: notes.trim(),
      deliveryMethod,
      paymentMethod: paymentChoiceLabel,
      paymentChoiceLabel,
      items: orderItems,
      subtotal: cartSubtotal,
      shippingFee,
      totalAmount: grandTotal,
      status: 'Pending',
      createdAt: nowIso,
    });

    clearCart();
    setSubmitting(false);
    showToast(`Order ${orderNumber} created! Send it on WhatsApp to confirm payment.`);
    navigate({ page: 'order-success', orderId: orderNumber });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'cart' })}
            className="p-2 -ml-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
            aria-label="Back to cart"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E]">
              Quick Order Checkout
            </h1>
            <p className="text-xs text-[#5C6B61]">
              No login required — place your order and chat directly on WhatsApp for payment &amp; confirmation.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF6F1] border border-[#CBE2D2] text-[11px] font-bold text-[#1B4A2E]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1B7B32]" />
          Step 1 of 2 · Order Details
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start"
      >
        <div className="lg:col-span-2 space-y-5">
          {/* 1. Delivery Method */}
          <section className="bg-white border border-[#E7D8BA] rounded-3xl p-5 sm:p-6 space-y-3.5 shadow-2xs">
            <h2 className="text-base font-bold text-[#1B4A2E]">1. Delivery Method</h2>

            {settings.localTransportEnabled && (
              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                  deliveryMethod === 'local-transport'
                    ? 'border-[#16734A] bg-[#EEF6F1]/70'
                    : 'border-[#EFE4D8]'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === 'local-transport'}
                  onChange={() => setDeliveryMethod('local-transport')}
                  className="mt-1 accent-[#16734A]"
                />
                <div className="flex-1 text-xs sm:text-sm">
                  <div className="flex justify-between gap-2 font-semibold text-[#20251F]">
                    <span className="inline-flex items-center gap-1.5">
                      <Bus className="w-4 h-4 text-[#16734A]" />
                      Local Transport
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#16734A] text-white text-xs font-bold tabular-nums">
                      {localShipping.fee === 0 ? 'FREE' : formatPKR(localShipping.fee)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6B61] mt-1">
                    FREE shipping ({formatPKR(0)}). Collect your parcel from your city’s designated bus stop. Cash or online payment confirmed on WhatsApp.
                  </p>
                </div>
              </label>
            )}

            {settings.tcsEnabled && (
              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                  deliveryMethod === 'tcs'
                    ? 'border-[#D4145A] bg-[#FCE7EF]/35'
                    : 'border-[#EFE4D8]'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === 'tcs'}
                  onChange={() => setDeliveryMethod('tcs')}
                  className="mt-1 accent-[#D4145A]"
                />
                <div className="flex-1 text-xs sm:text-sm space-y-2">
                  <div className="flex justify-between gap-2 font-semibold text-[#20251F]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-[#D4145A]" />
                      TCS Delivery ({formatPKR(tcsShipping.ratePerKg)}/kg)
                    </span>
                    <span className="text-[#D4145A] font-bold tabular-nums">
                      {formatPKR(tcsShipping.fee)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6B61]">
                    Parcel weight: <strong>{formatWeightLabel(tcsShipping.totalGrams)}</strong> (billed as <strong>{tcsShipping.billableKg} kg × {formatPKR(tcsShipping.ratePerKg)} = {formatPKR(tcsShipping.fee)}</strong>). Estimated delivery: ~3–4 days.
                  </p>
                  <div className="p-2.5 rounded-xl bg-[#FFF8EB] border border-[#E9D19B] flex items-start gap-2 text-[11px] text-[#7D4F2D]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      {hasKhoya ? 'Khoya is perishable: ' : ''}
                      extended transit time may affect quality and freshness.
                    </span>
                  </div>
                </div>
              </label>
            )}
          </section>

          {/* 2. Customer Delivery Details */}
          <section className="bg-white border border-[#E7D8BA] rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-[#1B4A2E]">2. Delivery Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#20251F] mb-1">
                  Full Name <span className="text-[#D4145A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  placeholder="Enter your name"
                  className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#20251F] mb-1">
                  Mobile Number <span className="text-[#D4145A]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  maxLength={30}
                  placeholder="03XX-XXXXXXX"
                  className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#20251F] mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  maxLength={30}
                  placeholder="Same as mobile"
                  className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#20251F] mb-1">
                  City <span className="text-[#D4145A]">*</span>
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#FFFDF6] border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#16734A]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {city === 'Other' && (
              <input
                type="text"
                required
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                maxLength={80}
                placeholder="Enter your city / town"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
              />
            )}

            <div>
              <label className="block text-xs font-semibold text-[#20251F] mb-1">
                Complete Delivery Address <span className="text-[#D4145A]">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={500}
                placeholder="House / Street / Area / Nearest Bus Stop"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                maxLength={20}
                placeholder="Postal Code (optional)"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={500}
                placeholder="Order Notes (optional)"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6] focus:outline-none focus:border-[#16734A]"
              />
            </div>

            {/* Direct WhatsApp Payment Note */}
            <div className="rounded-2xl bg-[#EEF6F1] border border-[#CBE2D2] p-3.5 flex items-start gap-2.5 text-xs text-[#1B4A2E]">
              <MessageCircle className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Payment on WhatsApp:</strong> After placing your order, send your prefilled order summary on WhatsApp (<strong>{settings.phone}</strong>). We will manually discuss and confirm payment details (Cash / Online) and dispatch timing with you.
              </p>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="bg-gradient-to-b from-[#FFFEFA] to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-20 shadow-[0_8px_22px_rgba(36,91,58,0.06)]">
          <h2 className="font-display text-2xl font-bold text-[#1B4A2E]">
            Order Summary
          </h2>

          <div className="space-y-2.5 text-xs max-h-60 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.weightLabel}`}
                className="flex justify-between gap-2"
              >
                <span className="truncate text-[#4A5950]">
                  {item.name} ({item.weightLabel}) × {item.quantity}
                </span>
                <span className="font-semibold tabular-nums shrink-0">
                  {formatPKR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E8DEC7] space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5C6B61]">Total Weight</span>
              <span className="font-semibold tabular-nums">
                {formatWeightLabel(activeShipping.totalGrams)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6B61]">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatPKR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C6B61]">
                {deliveryMethod === 'local-transport'
                  ? 'Local Transport'
                  : `TCS (${tcsShipping.billableKg} kg × ${formatPKR(tcsShipping.ratePerKg)})`}
              </span>
              <span
                className={`font-bold tabular-nums ${
                  shippingFee === 0 ? 'text-[#16734A]' : ''
                }`}
              >
                {shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-[#5C6B61]">Payment</span>
              <span className="font-semibold text-[#1B4A2E] text-right">
                {paymentChoiceLabel}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8DEC7] flex justify-between items-baseline">
            <span className="text-sm font-bold text-[#20251F]">Final Amount</span>
            <span className="font-display text-3xl font-bold text-[#13602F] tabular-nums">
              {formatPKR(grandTotal)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#34A84A] via-[#1B7B32] to-[#0F5520] hover:from-[#38B54F] hover:to-[#136527] text-white text-sm font-bold border border-[#0D461B] shadow-[0_6px_16px_rgba(22,115,74,0.3)] transition-all disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Creating Order...' : 'Place Order & Send on WhatsApp →'}
          </button>

          <p className="text-[11px] text-center text-[#5C6B61] leading-relaxed">
            Next step opens your prefilled WhatsApp order button ({settings.phone}) to confirm payment &amp; delivery manually.
          </p>
        </aside>
      </form>
    </div>
  );
};
