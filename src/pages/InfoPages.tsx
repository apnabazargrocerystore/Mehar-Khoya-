import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  ChevronDown,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { FAQ_ITEMS, buildWhatsAppChatUrl } from '../data/defaults';
import { BrandLogo } from '../components/BrandLogo';

/* ============================================================================
 * SCREEN 12: ABOUT US & SUPPORT
 * ============================================================================ */
export const AboutPage: React.FC = () => {
  const { settings, navigate } = useStore();
  const whatsappUrl = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum, I would like to contact you about your products.',
  );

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
          About Us
        </h1>
      </div>

      <div className="bg-white border border-[#EFE4D8] rounded-3xl p-7 text-center space-y-6 shadow-xs">
        <div className="flex justify-center pt-2">
          <BrandLogo logoUrl={settings.logoUrl} size={120} variant="crest" />
        </div>

        <div className="pt-3 space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#245B3A]">
            {settings.brandIdentity}
          </h2>
          <p className="text-xs font-semibold text-[#D4145A]">
            Owner: {settings.ownerName}
          </p>
          <p className="text-sm text-[#5C6B61] leading-relaxed">
            {settings.aboutStory}
          </p>
        </div>

        <div className="text-left space-y-3 bg-[#FAF4EA] rounded-2xl p-4 text-xs sm:text-sm text-[#20251F]">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#D4145A] shrink-0 mt-0.5" />
            <span>{settings.address}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#D4145A] shrink-0" />
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
              className="font-semibold tabular-nums hover:underline"
            >
              {settings.phone}
            </a>
          </div>
        </div>

        {/* Prominent Storyboard Emerald Contact Us Button */}
        <div className="space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 rounded-full bg-[#16734A] hover:bg-[#115939] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Contact Us on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => navigate({ page: 'contact' })}
            className="w-full py-3 rounded-full bg-[#FCE7EF] text-[#D4145A] text-sm font-semibold cursor-pointer"
          >
            Send Support Message
          </button>
        </div>

        <div className="flex items-center justify-center gap-4 text-xs font-semibold text-[#245B3A] pt-1">
          {settings.facebookUrl && (
            <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="hover:underline">
              Facebook
            </a>
          )}
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="hover:underline">
              Instagram
            </a>
          )}
          <button
            type="button"
            onClick={() => navigate({ page: 'splash' })}
            className="text-[#5C6B61] hover:text-[#D4145A] cursor-pointer"
          >
            Splash Preview
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'onboarding' })}
            className="text-[#5C6B61] hover:text-[#D4145A] cursor-pointer"
          >
            Onboarding
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings, user, signInWithGoogle, showToast } = useStore();
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    if (!activeUser.emailVerified) {
      showToast('Please sign in with a verified Google account.', 'error');
      return;
    }
    setSubmitting(true);
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        userId: activeUser.uid,
        name: name.trim().slice(0, 120),
        phone: phone.trim().slice(0, 30),
        email: (email.trim() || activeUser.email || '').slice(0, 200),
        subject: subject.trim().slice(0, 150),
        message: message.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setSubject('');
      setMessage('');
      showToast('Message sent successfully.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    `Assalam-o-Alaikum, ${message || 'I would like to inquire about your products.'}`,
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <p className="text-xs font-semibold text-[#D4145A]">Direct Shop Support</p>
        <h1 className="font-display text-4xl font-bold text-[#245B3A]">Contact Us</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 bg-[#1B4A2E] text-[#F4E8D5] rounded-3xl p-6 space-y-5">
          <BrandLogo logoUrl={settings.logoUrl} size={42} variant="light" showText />
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C9A45C] shrink-0 mt-1" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#C9A45C] shrink-0" />
              <span className="tabular-nums">{settings.phone}</span>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 rounded-full bg-[#16734A] hover:bg-[#115939] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 bg-white border border-[#EFE4D8] rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-[#20251F]">Send a Message</h2>
          {sent && (
            <div className="p-3 rounded-xl bg-[#E8F5EC] text-xs font-medium text-[#16734A]">
              Message received! We will respond soon.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name *"
              className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6]"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / WhatsApp *"
              className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional)"
              className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6]"
            />
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject *"
              className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6]"
            />
          </div>
          <textarea
            rows={4}
            required
            minLength={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FFFDF6]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3 rounded-full bg-[#D4145A] hover:bg-[#B8104E] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Sending...' : user ? 'Submit Message' : 'Sign In & Send'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { navigate } = useStore();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="text-center space-y-1.5">
        <p className="text-xs font-semibold text-[#D4145A]">Help Center</p>
        <h1 className="font-display text-4xl font-bold text-[#245B3A]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="divide-y divide-[#EFE4D8] bg-white border border-[#EFE4D8] rounded-3xl overflow-hidden">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[#FCE7EF]/25 cursor-pointer"
              >
                <span className="font-semibold text-sm text-[#20251F]">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#D4145A] shrink-0 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-[#5C6B61] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => navigate({ page: 'contact' })}
          className="px-6 py-2.5 rounded-full bg-[#D4145A] text-white text-xs font-semibold cursor-pointer"
        >
          Contact Support
        </button>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{
  type: 'privacy' | 'terms' | 'returns';
}> = ({ type }) => {
  const { settings } = useStore();
  const content =
    type === 'privacy'
      ? {
          title: 'Privacy Policy',
          sections: [
            {
              heading: 'Information We Collect',
              body: 'When you sign in or place an order, we collect only the details necessary to fulfill your delivery: name, email, phone/WhatsApp number, city, complete address, postal code, and optional order notes.',
            },
            {
              heading: 'Protection & Order Tracking',
              body: 'Private profiles and orders are restricted to the owner and authorized administrator. Public Track Order lookups expose zero PII.',
            },
          ],
        }
      : type === 'terms'
        ? {
            title: 'Terms & Conditions',
            sections: [
              {
                heading: 'Pricing & Availability',
                body: `All prices displayed on ${settings.brandIdentity} come directly from our live store catalog.`,
              },
              {
                heading: 'Local Transport & TCS Delivery',
                body: `Local Transport shipping is ${settings.localTransportFee === 0 ? 'FREE' : `Rs. ${settings.localTransportFee}`} with Cash payment and bus stop collection. TCS Delivery is Rs. ${settings.tcsFee} per kg with Cash payment and takes approximately 3–4 days; transit time may affect perishable Khoya freshness.`,
              },
              {
                heading: 'Sugar-Free Khoya Note',
                body: 'No medical or diabetic suitability claims are made without verified product information.',
              },
            ],
          }
        : {
            title: 'Return & Refund Policy',
            sections: [
              {
                heading: 'Perishable Khoya & Non-Perishable Mehndi',
                body: 'Khoya (Mawa) is perishable and generally non-returnable after dispatch. Unopened Sapna Mehndi packs with packing errors can be reported within 24 hours on WhatsApp.',
              },
              {
                heading: 'Order Cancellation',
                body: 'Orders may be cancelled directly from My Orders while status remains Pending.',
              },
            ],
          };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <h1 className="font-display text-4xl font-bold text-[#245B3A]">{content.title}</h1>
      <div className="bg-white border border-[#EFE4D8] rounded-3xl p-6 sm:p-8 space-y-5">
        {content.sections.map((s) => (
          <div key={s.heading} className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#20251F]">{s.heading}</h2>
            <p className="text-sm text-[#5C6B61] leading-relaxed">{s.body}</p>
          </div>
        ))}
        <p className="pt-4 border-t border-[#F2E9DD] text-xs text-[#8B5E3C]">
          {settings.brandIdentity} · {settings.phone} · {settings.address}
        </p>
      </div>
    </div>
  );
};
