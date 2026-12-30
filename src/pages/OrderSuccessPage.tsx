import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  GuestOrderRecord,
  buildWhatsAppChatUrl,
  buildWhatsAppOrderMessage,
  findGuestOrder,
  formatFirestoreDate,
  formatPKR,
  formatPaymentMethodLabel,
} from '../data/defaults';

interface OrderSuccessPageProps {
  orderId: string;
}

export const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({
  orderId,
}) => {
  const { navigate, settings, showToast } = useStore();
  const [order] = useState<GuestOrderRecord | null>(() => findGuestOrder(orderId));
  const [copiedSummary, setCopiedSummary] = useState(false);

  const paymentLabel =
    order?.paymentChoiceLabel || formatPaymentMethodLabel(order?.paymentMethod);

  const whatsappMessage =
    order && order.items && order.fullName
      ? buildWhatsAppOrderMessage({
          orderNumber: order.orderNumber || orderId,
          fullName: order.fullName,
          mobile: order.mobile || '',
          city: order.city || '',
          address: order.address || '',
          deliveryMethod: order.deliveryMethod || 'local-transport',
          paymentMethod: paymentLabel,
          items: order.items,
          subtotal: order.subtotal || 0,
          shippingFee: order.shippingFee || 0,
          totalAmount: order.totalAmount || 0,
          notes: order.notes,
        })
      : `Assalam-o-Alaikum, I placed order ${orderId}. Please share payment and dispatch details.`;

  const whatsappUrl = buildWhatsAppChatUrl(settings.whatsappNumber, whatsappMessage);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedSummary(true);
      showToast('Order summary copied.');
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="bg-gradient-to-b from-white via-[#FFFDF6] to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-[0_10px_28px_rgba(36,91,58,0.08)]">
        <div className="w-16 h-16 rounded-full bg-[#20B038] text-white flex items-center justify-center mx-auto shadow-md">
          <Check className="w-9 h-9" strokeWidth={3} />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#EEF6F1] border border-[#CBE2D2] text-[11px] font-bold text-[#1B4A2E]">
            Step 2 of 2 · Send on WhatsApp
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E]">
            Order Placed Successfully!
          </h1>
          <p className="inline-block px-4 py-1 rounded-full bg-white border border-[#C9A45C] font-mono text-sm font-bold text-[#16734A] tracking-wider">
            Order ID: {orderId}
          </p>
        </div>

        {order && (
          <div className="text-left bg-white border border-[#EAE0C8] rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-[#5C6B61]">Customer</span>
              <span className="font-semibold text-[#20251F] text-right">
                {order.fullName} ({order.mobile})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C6B61]">Date &amp; City</span>
              <span className="font-medium text-[#20251F] text-right">
                {formatFirestoreDate(order.createdAt)} · {order.city}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C6B61]">Delivery</span>
              <span className="font-medium text-[#20251F] text-right">
                {order.deliveryMethod === 'local-transport'
                  ? `Local Transport (${(order.shippingFee || 0) === 0 ? 'FREE' : formatPKR(order.shippingFee || 0)})`
                  : `TCS Delivery (${formatPKR(order.shippingFee || 0)}, ~3–4 days)`}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C6B61]">Payment</span>
              <span className="font-semibold text-[#1B4A2E] text-right">
                {paymentLabel}
              </span>
            </div>

            <div className="pt-2 mt-2 border-t border-[#F2E9DD] space-y-1 text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-2 text-[#4A5950]">
                  <span>
                    {item.name} ({item.weightLabel}) × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatPKR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-baseline pt-2.5 border-t border-[#E8DEC7]">
              <span className="text-sm font-bold text-[#20251F]">Total Amount</span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#13602F] tabular-nums">
                {formatPKR(order.totalAmount || 0)}
              </span>
            </div>
          </div>
        )}

        {/* Helpful WhatsApp Manual Payment Notice */}
        <div className="no-print text-left rounded-2xl bg-[#EEF6F1] border border-[#CBE2D2] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#1B4A2E]">
          <MessageCircle className="w-5 h-5 text-[#16734A] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Complete Order &amp; Payment on WhatsApp</p>
            <p className="text-xs text-[#3C5846] leading-relaxed">
              Tap the green button below to send your full order details directly to <strong>{settings.phone}</strong>. We will share payment details (Cash or Online) and confirm dispatch manually in chat.
            </p>
          </div>
        </div>

        {/* Primary Action: Direct WhatsApp Order */}
        <div className="no-print space-y-2.5 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-4 px-5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(37,211,102,0.36)] transition-all"
          >
            <svg
              viewBox="0 0 32 32"
              className="w-5 h-5 shrink-0 fill-current"
              aria-hidden="true"
            >
              <path d="M16.01 3C8.83 3 3 8.82 3 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.71-1.76a13 13 0 0 0 6.3 1.61h.01C23.19 28.85 29 23.03 29 15.86 29 8.75 23.18 3 16.01 3zm0 23.66h-.01a10.7 10.7 0 0 1-5.46-1.49l-.39-.23-4.05 1.06 1.08-3.95-.25-.41a10.7 10.7 0 0 1-1.64-5.65c0-5.93 4.82-10.75 10.76-10.75 2.87 0 5.57 1.12 7.6 3.15a10.68 10.68 0 0 1 3.14 7.61c0 5.93-4.82 10.66-10.78 10.66zm5.9-8.04c-.32-.16-1.91-.94-2.21-1.05-.3-.11-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.86-1.61-1.92-1.8-2.24-.19-.32-.02-.49.14-.65.15-.15.32-.38.48-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.55-.73-.56h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.11-1.13 2.7s1.16 3.13 1.32 3.35c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.48.21 2.04.13.62-.09 1.91-.78 2.18-1.54.27-.76.27-1.41.19-1.54-.08-.13-.3-.21-.62-.38z" />
            </svg>
            <span>Send Order on WhatsApp ({settings.phone})</span>
          </a>

          <p className="text-[11px] text-[#5C6B61]">
            Opens WhatsApp with your complete order message prefilled.
          </p>
        </div>
      </div>

      {/* Secondary Utility Actions */}
      <div className="no-print flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={handleCopySummary}
          className="px-4 py-2 rounded-full border border-[#DEC99C] bg-white text-[#1B4A2E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          {copiedSummary ? 'Copied!' : 'Copy Order Details'}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded-full border border-[#DEC99C] bg-white text-[#1B4A2E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Receipt
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-5 py-2 rounded-full bg-[#FCE7EF] hover:bg-[#F8D3E1] text-[#D4145A] text-xs font-bold cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};
