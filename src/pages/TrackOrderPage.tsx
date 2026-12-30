import React, { useEffect, useState } from 'react';
import {
  Search,
  Check,
  Truck,
  MessageCircle,
  XCircle,
  ArrowLeft,
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import {
  ORDER_STATUSES,
  buildWhatsAppChatUrl,
  formatPKR,
} from '../data/defaults';
import { OrderTracking } from '../types/store';

interface TrackOrderPageProps {
  initialOrderId?: string;
}

const PROGRESS_STEPS = ORDER_STATUSES.filter((s) => s !== 'Cancelled');
const STEP_LABELS: Record<string, string> = {
  Pending: 'Order Placed',
  Confirmed: 'Confirmed',
  Processing: 'Processing',
  Dispatched: 'Dispatched',
  'Out for Delivery': 'Out for Delivery',
  Delivered: 'Delivered',
};

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  initialOrderId = '',
}) => {
  const { settings, navigate } = useStore();
  const [inputId, setInputId] = useState(initialOrderId);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrderTracking | null>(null);
  const [notFound, setNotFound] = useState(false);

  const lookupOrder = async (rawId: string) => {
    const clean = rawId.trim().toUpperCase();
    if (!clean) return;
    if (!/^[A-Z0-9-]+$/.test(clean) || clean.length > 40) {
      setNotFound(true);
      setResult(null);
      return;
    }

    setLoading(true);
    setNotFound(false);
    try {
      const snap = await getDoc(doc(db, 'orderTracking', clean));
      if (snap.exists()) {
        setResult(snap.data() as OrderTracking);
      } else {
        setResult(null);
        setNotFound(true);
      }
    } catch {
      setResult(null);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setInputId(initialOrderId);
      void lookupOrder(initialOrderId);
    }
  }, [initialOrderId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupOrder(inputId);
  };

  const currentIdx =
    result && result.status !== 'Cancelled'
      ? PROGRESS_STEPS.indexOf(result.status)
      : -1;

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-14 space-y-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="p-2 -ml-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#20251F]">
          Track Your Order
        </h1>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex gap-2 bg-white border border-[#EFE4D8] rounded-full p-1.5 shadow-xs"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7C8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="Order ID (e.g. MMM-2026-XXXXXX)"
            className="w-full pl-9 pr-3 py-2 bg-transparent text-xs sm:text-sm font-mono uppercase text-[#20251F] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {notFound && (
        <div className="bg-white border border-[#EFE4D8] rounded-2xl p-8 text-center space-y-2">
          <p className="font-display text-2xl font-bold text-[#20251F]">
            Order not found
          </p>
          <p className="text-xs text-[#5C6B61]">
            Please check your Order ID or message us on WhatsApp ({settings.phone}).
          </p>
        </div>
      )}

      {result && (
        <div className="bg-white border border-[#EFE4D8] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
          {/* Green Order ID Pill matching Storyboard Screen 10 */}
          <div className="text-center">
            <span className="inline-block px-5 py-1.5 rounded-full bg-[#16734A] text-white text-xs font-bold font-mono tracking-wider">
              Order ID: {result.orderNumber}
            </span>
            <p className="text-xs text-[#5C6B61] mt-2.5">
              {result.itemCount} item{result.itemCount === 1 ? '' : 's'} ·{' '}
              <strong className="text-[#D4145A] tabular-nums">
                {formatPKR(result.totalAmount)}
              </strong>{' '}
              ·{' '}
              {result.deliveryMethod === 'local-transport'
                ? 'Local Transport'
                : 'TCS Delivery (~3–4 days)'}
            </p>
          </div>

          {result.status === 'Cancelled' ? (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-800">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>This order has been cancelled.</span>
            </div>
          ) : (
            <div className="pl-2 space-y-5 relative">
              {PROGRESS_STEPS.map((step, idx) => {
                const completed = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                const historyEntry = [...(result.statusHistory || [])]
                  .reverse()
                  .find((h) => h.status === step);
                return (
                  <div key={step} className="flex items-start gap-3.5 relative">
                    {/* Vertical connector */}
                    {idx < PROGRESS_STEPS.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`w-[2px] h-10 absolute left-[13px] top-7 ${
                          idx < currentIdx ? 'bg-[#16734A]' : 'bg-[#E5E0D8]'
                        }`}
                      />
                    )}
                    <div
                      className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center relative z-10 ${
                        isCurrent
                          ? 'bg-[#20B038] text-white ring-4 ring-[#E8F5EC]'
                          : completed
                            ? 'bg-[#16734A] text-white'
                            : 'bg-[#ECEAE5] text-[#9A9A95]'
                      }`}
                    >
                      {isCurrent && step === 'Processing' ? (
                        <Truck className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      )}
                    </div>
                    <div className="pt-0.5 min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          completed ? 'text-[#20251F]' : 'text-[#8C8C87]'
                        }`}
                      >
                        {STEP_LABELS[step] || step}
                      </p>
                      {historyEntry && (
                        <p className="text-[11px] text-[#5C6B61]">
                          {new Date(historyEntry.updatedAt).toLocaleString('en-PK', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <a
              href={buildWhatsAppChatUrl(
                settings.whatsappNumber,
                `Assalam-o-Alaikum, I need support regarding order ${result.orderNumber}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-full bg-[#16734A] hover:bg-[#115939] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Contact Support
            </a>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="w-full py-3 rounded-full bg-[#FCE7EF] text-[#D4145A] text-sm font-semibold cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
