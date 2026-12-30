import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  MessageCircle,
  Minus,
  Plus,
  Truck,
  Bus,
  AlertTriangle,
  Copy,
  Check,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PAKISTAN_CITIES,
  buildWhatsAppChatUrl,
  calculateShippingFee,
  formatPKR,
  formatWeightLabel,
  generateOrderNumber,
  saveGuestOrder,
} from '../data/defaults';
import { DeliveryMethod } from '../types/store';
import { SafeImage } from './SafeImage';

const CUSTOMER_STORAGE_KEY = 'mmm_wa_customer_v1';

interface SavedCustomer {
  fullName: string;
  mobile: string;
  city: string;
  address: string;
}

function readSavedCustomer(): SavedCustomer {
  try {
    const raw = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return { fullName: '', mobile: '', city: 'Mehar', address: '' };
    const parsed = JSON.parse(raw) as Partial<SavedCustomer>;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      mobile: typeof parsed.mobile === 'string' ? parsed.mobile : '',
      city: typeof parsed.city === 'string' && parsed.city ? parsed.city : 'Mehar',
      address: typeof parsed.address === 'string' ? parsed.address : '',
    };
  } catch {
    return { fullName: '', mobile: '', city: 'Mehar', address: '' };
  }
}

export const WhatsAppOrderModal: React.FC = () => {
  const {
    whatsappOrderTarget,
    closeWhatsAppOrder,
    settings,
    showToast,
  } = useStore();

  const [step, setStep] = useState<'details' | 'confirm'>('details');
  const [orderNumber, setOrderNumber] = useState('');
  const [selectedWeightLabel, setSelectedWeightLabel] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    settings.localTransportEnabled ? 'local-transport' : 'tcs',
  );
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('Mehar');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!whatsappOrderTarget) return;
    const { product, weight, quantity: initialQty } = whatsappOrderTarget;
    const defaultW =
      weight ||
      product.weights.find((w) => w.grams === 1000) ||
      product.weights[0];
    setStep('details');
    setOrderNumber('');
    setSelectedWeightLabel(defaultW?.label || '');
    setQuantity(Math.max(1, initialQty || 1));
    setDeliveryMethod(
      settings.localTransportEnabled ? 'local-transport' : 'tcs',
    );
    const saved = readSavedCustomer();
    setFullName(saved.fullName);
    setMobile(saved.mobile);
    setCity(saved.city || 'Mehar');
    setAddress(saved.address);
    setNotes('');
    setFormError('');
    setCopied(false);
  }, [whatsappOrderTarget, settings.localTransportEnabled]);

  useEffect(() => {
    if (!whatsappOrderTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWhatsAppOrder();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [whatsappOrderTarget, closeWhatsAppOrder]);

  const product = whatsappOrderTarget?.product;

  const activeWeight = useMemo(() => {
    if (!product) return undefined;
    return (
      product.weights.find((w) => w.label === selectedWeightLabel) ||
      product.weights.find((w) => w.grams === 1000) ||
      product.weights[0]
    );
  }, [product, selectedWeightLabel]);

  const unitPrice = activeWeight?.price || product?.basePricePerKg || 0;
  const subtotal = unitPrice * quantity;
  const localShipping = calculateShippingFee(
    'local-transport',
    [{ grams: activeWeight?.grams || 1000, quantity }],
    settings,
  );
  const tcsShipping = calculateShippingFee(
    'tcs',
    [{ grams: activeWeight?.grams || 1000, quantity }],
    settings,
  );
  const activeShipping =
    deliveryMethod === 'local-transport' ? localShipping : tcsShipping;
  const shippingFee = activeShipping.fee;
  const grandTotal = subtotal + shippingFee;

  const paymentLabel = 'Confirm manually on WhatsApp';

  const whatsappMessage = useMemo(() => {
    if (!product || !activeWeight) return '';
    const deliveryLabel =
      deliveryMethod === 'local-transport'
        ? `Local Transport (${shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}) — Bus Stop Collection`
        : `TCS Delivery (${tcsShipping.billableKg} kg × ${formatPKR(tcsShipping.ratePerKg)} = ${formatPKR(shippingFee)}) — Approx. 3–4 Days`;

    const lines = [
      `Assalam-o-Alaikum,`,
      `I have placed a direct order:`,
      orderNumber ? `*Order ID: ${orderNumber}*` : '',
      ``,
      `*Product Details:*`,
      `• Product: ${product.name}`,
      `• Weight: ${activeWeight.label} × ${quantity} (${formatWeightLabel(activeShipping.totalGrams)})`,
      `• Unit Price: ${formatPKR(unitPrice)}`,
      `• Subtotal: ${formatPKR(subtotal)}`,
      `• Delivery: ${deliveryLabel}`,
      `*Estimated Total: ${formatPKR(grandTotal)}*`,
      ``,
      `*Customer Details:*`,
      `• Name: ${fullName.trim() || '—'}`,
      `• Mobile: ${mobile.trim() || '—'}`,
      `• City: ${city.trim() || '—'}`,
      `• Address: ${address.trim() || '—'}`,
    ].filter(Boolean);
    if (notes.trim()) {
      lines.push(`• Notes: ${notes.trim()}`);
    }
    lines.push(
      '',
      'Please confirm my order and share payment details on WhatsApp. JazakAllah.',
    );
    return lines.join('\n');
  }, [
    product,
    activeWeight,
    orderNumber,
    deliveryMethod,
    shippingFee,
    tcsShipping.billableKg,
    tcsShipping.ratePerKg,
    activeShipping.totalGrams,
    quantity,
    unitPrice,
    subtotal,
    grandTotal,
    fullName,
    mobile,
    city,
    address,
    notes,
  ]);

  if (!whatsappOrderTarget || !product || !activeWeight) return null;

  const whatsappUrl = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    whatsappMessage,
  );

  const handlePlaceOrder = () => {
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (mobile.trim().length < 10) {
      setFormError('Please enter a valid mobile / WhatsApp number.');
      return;
    }
    if (!city.trim()) {
      setFormError('Please select your city.');
      return;
    }
    if (address.trim().length < 5) {
      setFormError('Please enter your complete delivery address.');
      return;
    }
    setFormError('');

    const newOrderId = generateOrderNumber();
    setOrderNumber(newOrderId);

    try {
      const payload: SavedCustomer = {
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        city: city.trim(),
        address: address.trim(),
      };
      window.localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    saveGuestOrder({
      orderNumber: newOrderId,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      whatsapp: mobile.trim(),
      city: city.trim(),
      address: address.trim(),
      notes: notes.trim(),
      deliveryMethod,
      paymentMethod: paymentLabel,
      paymentChoiceLabel: paymentLabel,
      items: [
        {
          productId: product.id,
          name: product.name,
          image: product.images[0] || '',
          weightLabel: activeWeight.label,
          grams: activeWeight.grams,
          unitPrice,
          quantity,
          lineTotal: subtotal,
        },
      ],
      subtotal,
      shippingFee,
      totalAmount: grandTotal,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    });

    setStep('confirm');
  };

  const handleCopyDetails = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      showToast('Order details copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18221B]/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={closeWhatsAppOrder}
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${product.name} on WhatsApp`}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] bg-[#FFFDF6] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#EFE4D8] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#16734A] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {step === 'confirm' ? (
              <button
                type="button"
                onClick={() => setStep('details')}
                className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
                aria-label="Back to order details"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <MessageCircle className="w-5 h-5 shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold leading-none truncate">
                {step === 'details'
                  ? 'Direct WhatsApp Order'
                  : `Order Ready (${orderNumber})`}
              </h2>
              <p className="text-[11px] text-[#E4F6EC] mt-0.5 tabular-nums">
                {step === 'details'
                  ? `No login required · WhatsApp: ${settings.phone}`
                  : 'Confirm payment & delivery manually on WhatsApp'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeWhatsAppOrder}
            aria-label="Close WhatsApp order form"
            className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        {step === 'details' ? (
          <div className="p-5 overflow-y-auto space-y-4">
            {/* Selected Product Summary */}
            <div className="flex items-center gap-3 bg-white border border-[#EFE4D8] rounded-2xl p-3">
              <SafeImage
                src={product.images[0]}
                alt={product.name}
                className="w-16 h-16 rounded-xl object-contain shrink-0 bg-white p-1 border border-[#EFE4D8]"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-sm text-[#20251F] truncate">
                  {product.name}
                </h3>
                <p className="text-sm font-bold text-[#13602F] tabular-nums mt-0.5">
                  {formatPKR(unitPrice)}{' '}
                  <span className="text-[11px] font-normal text-[#5C6B61]">
                    / {activeWeight.label}
                  </span>
                </p>
              </div>
            </div>

            {/* Weight & Quantity */}
            <div className="space-y-3">
              <div>
                <span className="text-xs font-bold text-[#20251F] block mb-1.5">
                  Weight:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.weights.map((w) => {
                    const active = w.label === activeWeight.label;
                    return (
                      <button
                        key={w.label}
                        type="button"
                        onClick={() => setSelectedWeightLabel(w.label)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#16734A] text-white border-[#16734A]'
                            : 'bg-white text-[#20251F] border-[#E5D7C6] hover:border-[#16734A]'
                        }`}
                      >
                        {w.label} · {formatPKR(w.price)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#20251F]">Quantity:</span>
                <div className="inline-flex items-center border border-[#E5D7C6] rounded-full bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#20251F] hover:bg-[#EEF6F1] rounded-l-full cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3.5 text-sm font-bold tabular-nums min-w-[2.25rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                    className="p-2 text-[#20251F] hover:bg-[#EEF6F1] rounded-r-full cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#20251F] block">
                Delivery Method:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {settings.localTransportEnabled && (
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('local-transport')}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'local-transport'
                        ? 'border-[#16734A] bg-[#E8F5EC]'
                        : 'border-[#E5D7C6] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#20251F]">
                      <Bus className="w-3.5 h-3.5 text-[#16734A]" />
                      Local Transport
                    </div>
                    <p className="text-[11px] font-bold text-[#16734A] mt-0.5 tabular-nums">
                      {localShipping.fee === 0 ? 'FREE' : formatPKR(localShipping.fee)} · Bus stop
                    </p>
                  </button>
                )}
                {settings.tcsEnabled && (
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('tcs')}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'tcs'
                        ? 'border-[#16734A] bg-[#E8F5EC]'
                        : 'border-[#E5D7C6] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#20251F]">
                      <Truck className="w-3.5 h-3.5 text-[#16734A]" />
                      TCS ({formatPKR(tcsShipping.ratePerKg)}/kg)
                    </div>
                    <p className="text-[11px] text-[#5C6B61] mt-0.5 tabular-nums">
                      {formatPKR(tcsShipping.fee)} ({tcsShipping.billableKg} kg)
                    </p>
                  </button>
                )}
              </div>
              {deliveryMethod === 'tcs' && product.collection === 'khoya' && (
                <p className="text-[11px] text-[#8B5E3C] bg-[#FAF4EA] border border-[#E8DEC9] rounded-xl px-3 py-2 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    TCS takes ~3–4 days ({tcsShipping.billableKg} kg × {formatPKR(tcsShipping.ratePerKg)}); extended transit may affect Khoya freshness.
                  </span>
                </p>
              )}
            </div>

            {/* Customer Details Form */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[#20251F] block">
                Your Delivery Details:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Full Name *"
                  className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#16734A]"
                />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Mobile / WhatsApp *"
                  className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#16734A]"
                />
              </div>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setFormError('');
                }}
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#16734A]"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setFormError('');
                }}
                placeholder="Complete Address / Area / Bus Stop *"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#16734A]"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note (e.g. preferred time)"
                className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-xs bg-white focus:outline-none focus:border-[#16734A]"
              />
              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {formError}
                </p>
              )}
            </div>

            {/* Total Breakdown */}
            <div className="bg-white border border-[#EFE4D8] rounded-2xl p-3.5 space-y-1 text-xs">
              <div className="flex justify-between text-[#5C6B61]">
                <span>
                  {product.name} ({activeWeight.label} × {quantity})
                </span>
                <span className="font-semibold text-[#20251F] tabular-nums">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5C6B61]">
                <span>
                  Delivery ({deliveryMethod === 'local-transport' ? 'Local Transport' : `TCS · ${tcsShipping.billableKg} kg`})
                </span>
                <span className={`font-semibold tabular-nums ${shippingFee === 0 ? 'text-[#16734A]' : 'text-[#20251F]'}`}>
                  {shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 mt-1 border-t border-[#F2E9DD] text-sm font-bold">
                <span className="text-[#20251F]">Total Amount</span>
                <span className="text-[#13602F] tabular-nums">
                  {formatPKR(grandTotal)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 overflow-y-auto space-y-4">
            <div className="bg-white border border-[#E5D3AD] rounded-2xl p-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#5C6B61]">Order ID</span>
                <span className="font-mono font-bold text-[#16734A]">
                  {orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B61]">Item</span>
                <span className="font-semibold text-[#20251F]">
                  {product.name} ({activeWeight.label} × {quantity})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B61]">Delivery</span>
                <span className="font-semibold text-[#20251F]">
                  {deliveryMethod === 'local-transport'
                    ? 'Local Transport (FREE)'
                    : `TCS (${formatPKR(shippingFee)})`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B61]">Customer</span>
                <span className="font-medium text-[#20251F] text-right">
                  {fullName} · {city}
                </span>
              </div>
              <div className="flex justify-between pt-2 mt-1 border-t border-[#F2E9DD] text-sm font-bold">
                <span>Total Amount</span>
                <span className="text-[#13602F] tabular-nums">
                  {formatPKR(grandTotal)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EEF6F1] border border-[#CBE2D2] p-4 flex items-start gap-2.5 text-xs text-[#1B4A2E]">
              <MessageCircle className="w-4 h-4 text-[#16734A] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Send your order on WhatsApp (<strong>{settings.phone}</strong>). We will manually discuss and share payment details (Cash or Online) directly in chat.
              </p>
            </div>
          </div>
        )}

        {/* Sticky Action Footer */}
        <div className="p-4 bg-white border-t border-[#EFE4D8] space-y-2 shrink-0">
          {step === 'details' ? (
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#34A84A] via-[#1B7B32] to-[#0F5520] hover:from-[#38B54F] hover:to-[#136527] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
            >
              Place Order &amp; Continue to WhatsApp →
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                showToast('Opening WhatsApp with your order details.', 'info')
              }
              className="w-full py-3.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(37,211,102,0.34)] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send Order on WhatsApp ({settings.phone})
            </a>
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C6B61]">
            <span>
              {step === 'details'
                ? 'No login needed. Payment confirmed on WhatsApp.'
                : 'Chat directly on WhatsApp to confirm payment & dispatch.'}
            </span>
            <button
              type="button"
              onClick={handleCopyDetails}
              className="inline-flex items-center gap-1 font-semibold text-[#1B4A2E] hover:underline whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
