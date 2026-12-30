import React from 'react';
import { buildWhatsAppChatUrl } from '../data/defaults';

const FLOATING_WHATSAPP_DISPLAY = '0317-7730425';
const FLOATING_WHATSAPP_NUMBER = '923177730425';

export const WhatsAppFloat: React.FC = () => {
  const href = buildWhatsAppChatUrl(
    FLOATING_WHATSAPP_NUMBER,
    'Assalam-o-Alaikum, I need help with an order.',
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Chat on WhatsApp (${FLOATING_WHATSAPP_DISPLAY})`}
      title={`WhatsApp: ${FLOATING_WHATSAPP_DISPLAY}`}
      className="no-print fixed right-3 bottom-[76px] lg:right-6 lg:bottom-6 z-30 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1FB858] text-white w-12 h-12 lg:w-auto lg:h-auto lg:px-4 lg:py-2.5 rounded-full shadow-[0_6px_20px_rgba(37,211,102,0.42)] ring-2 ring-white transition-transform duration-200 hover:scale-105"
    >
      {/* Official WhatsApp Glyph */}
      <svg
        viewBox="0 0 32 32"
        className="w-6 h-6 lg:w-5 lg:h-5 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d="M16.01 3C8.83 3 3 8.82 3 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.71-1.76a13 13 0 0 0 6.3 1.61h.01C23.19 28.85 29 23.03 29 15.86 29 8.75 23.18 3 16.01 3zm0 23.66h-.01a10.7 10.7 0 0 1-5.46-1.49l-.39-.23-4.05 1.06 1.08-3.95-.25-.41a10.7 10.7 0 0 1-1.64-5.65c0-5.93 4.82-10.75 10.76-10.75 2.87 0 5.57 1.12 7.6 3.15a10.68 10.68 0 0 1 3.14 7.61c0 5.93-4.82 10.66-10.78 10.66zm5.9-8.04c-.32-.16-1.91-.94-2.21-1.05-.3-.11-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.86-1.61-1.92-1.8-2.24-.19-.32-.02-.49.14-.65.15-.15.32-.38.48-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.55-.73-.56h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.11-1.13 2.7s1.16 3.13 1.32 3.35c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.48.21 2.04.13.62-.09 1.91-.78 2.18-1.54.27-.76.27-1.41.19-1.54-.08-.13-.3-.21-.62-.38z" />
      </svg>
      <span className="hidden lg:inline text-sm font-semibold whitespace-nowrap tabular-nums">
        WhatsApp
      </span>
    </a>
  );
};
