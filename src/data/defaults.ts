import { Order, OrderStatus, Product, StoreSettings } from '../types/store';

export const BRAND_LOGO_IMAGE =
  '/assets/aistudio/IMG-20261230-WA0029_75f02a58.webp';

export const HERO_IMAGE =
  '/src/assets/images/hero_mehar_khoya_mehndi_1798579639454.jpg';
export const HERO_SLIDES = [
  {
    src: '/assets/aistudio/IMG-20261230-WA0011_42f300bf.webp',
    alt: 'Fresh Khoya, Green Khoya, and White Sugar Free Khoya',
    target: { page: 'khoya' as const },
  },
  {
    src: '/assets/aistudio/IMG-20261230-WA0021_150d1dc1.webp',
    alt: 'White Sugar Free Khoya – Fresh and Pure',
    target: { page: 'product' as const, slug: 'special-sugar-free-khoya' },
  },
  {
    src: '/assets/aistudio/IMG-20261230-WA0017_0f7c5ad8.webp',
    alt: 'White Sugar Free Khoya – Soft, Creamy and Freshly Made',
    target: { page: 'product' as const, slug: 'special-sugar-free-khoya' },
  },
  {
    src: '/assets/aistudio/IMG-20261230-WA0019_bfb00357.webp',
    alt: 'Green Khoya Pista Flavour – Fresh and Pure',
    target: { page: 'product' as const, slug: 'premium-special-green-khoya' },
  },
] as const;
export const SPECIAL_KHOYA_IMAGE =
  '/assets/aistudio/IMG-20261230-WA0004_e256463b.webp';
export const GREEN_KHOYA_IMAGE =
  '/assets/aistudio/IMG-20261230-WA0007_d2b2b162.webp';
export const SUGARFREE_KHOYA_IMAGE =
  '/assets/aistudio/IMG-20261230-WA0009_46216d0b.webp';
export const SAPNA_MEHNDI_IMAGE =
  '/assets/aistudio/IMG-20261220-WA0077_43d2caa2.webp';

export const DEFAULT_SETTINGS: StoreSettings = {
  businessName: 'Special New Sapna Mehndi & Mehar Special Khoya',
  brandIdentity: 'Mehar Special Khoya & Sapna Mehndi',
  ownerName: 'Mehran Ali Mahesar',
  phone: '0317-7730425',
  whatsappNumber: '923177730425',
  address: 'Idris, Near Marble Shop, Bypass Road, Mehar, Sindh, Pakistan',
  announcementText: 'Local Transport FREE · TCS Rs. 250/kg · Cash Payment Available',
  heroHeadline: 'Mehar Ki Asli Mithaas Aur Mehndi Ki Khushboo',
  heroSubheading:
    'Discover Premium Khoya and Special New Sapna Mehndi Powder – Delivered to Your Doorstep.',
  heroImageUrl: HERO_IMAGE,
  logoUrl: BRAND_LOGO_IMAGE,
  aboutStory:
    'We proudly serve customers across Pakistan from Mehar, Sindh. Led by Mehran Ali Mahesar, our shop specializes in traditional Mehar city Khoya (Mawa) and finely sifted Special New Sapna Mehndi Powder. Every order is carefully packed at our Bypass Road shop with honest pricing, clear communication, and reliable dispatch options.',
  localTransportEnabled: true,
  localTransportFee: 0,
  localTransportInstructions:
    'Local Transport shipping is FREE (Rs. 0). Cash payment is available when you collect your parcel from your city’s designated bus stop. Our team confirms dispatch timing and transport receipt on WhatsApp.',
  tcsEnabled: true,
  tcsFee: 250,
  tcsCodAvailable: true,
  tcsTransitNotice:
    'TCS courier charges are Rs. 250 per kg (estimated delivery approximately 3–4 days). Cash payment (Cash on Delivery) is available. Because Khoya (Mawa) is a perishable dairy preparation, extended transit time and weather conditions can affect its freshness and texture.',
  facebookUrl: '',
  instagramUrl: '',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'mehar-special-khoya',
    name: 'Mehar Special Khoya',
    slug: 'mehar-special-khoya',
    category: 'special-khoya',
    collection: 'khoya',
    shortDescription:
      'Rich slow-cooked golden-brown Mehar special khoya garnished with sliced almonds and pistachios.',
    description:
      'Traditional slow-cooked golden-brown Mehar special khoya (mawa), topped generously with sliced almonds and pistachios. Carefully prepared and packed fresh in Mehar, Sindh for home celebrations, traditional sweets, and family gatherings across Pakistan.',
    ingredients:
      'Slow-cooked traditional Mehar khoya garnished with sliced almonds and pistachios. Exact full ingredient details can be confirmed directly with our shop.',
    sweetenerInfo: '',
    images: [SPECIAL_KHOYA_IMAGE],
    weights: [
      { label: '250 Gram', grams: 250, price: 500, stock: 40 },
      { label: '500 Gram', grams: 500, price: 1000, stock: 35 },
      { label: '1 KG', grams: 1000, price: 2000, stock: 25 },
      { label: '2 KG', grams: 2000, price: 4000, stock: 12 },
    ],
    basePricePerKg: 2000,
    stockCount: 112,
    inStock: true,
    featured: true,
    isActive: true,
    sku: 'MMM-KH-001',
    specifications:
      'Origin: Mehar, Sindh · Style: Slow-cooked golden-brown khoya topped with almonds & pistachios · Packing: Food-grade sealed container',
    deliveryNotes:
      'Local intercity bus transport is recommended for faster arrival of Khoya. TCS transit takes approximately 3–4 days.',
  },
  {
    id: 'premium-special-green-khoya',
    name: 'Premium Special Green Khoya',
    slug: 'premium-special-green-khoya',
    category: 'green-khoya',
    collection: 'khoya',
    shortDescription:
      'Rich emerald green traditional Mehar khoya topped with chopped pistachios.',
    description:
      'Premium Special Green Khoya with a rich, vibrant finish and topped generously with chopped pistachios. Prepared in Mehar, Sindh and carefully weighed and packed per order for celebrations and gifting.',
    ingredients:
      'Traditional green khoya garnished with chopped pistachios. Contact us directly on WhatsApp for batch-specific ingredient details before ordering.',
    sweetenerInfo: '',
    images: [GREEN_KHOYA_IMAGE],
    weights: [
      { label: '250 Gram', grams: 250, price: 550, stock: 30 },
      { label: '500 Gram', grams: 500, price: 1100, stock: 25 },
      { label: '1 KG', grams: 1000, price: 2200, stock: 18 },
      { label: '2 KG', grams: 2000, price: 4400, stock: 10 },
    ],
    basePricePerKg: 2200,
    stockCount: 83,
    inStock: true,
    featured: true,
    isActive: true,
    sku: 'MMM-KH-002',
    specifications:
      'Origin: Mehar, Sindh · Variant: Special Green Khoya topped with pistachios · Packing: Food-grade sealed container',
    deliveryNotes:
      'For best texture, choose fast local bus transport where available. TCS courier delivery takes approximately 3–4 days.',
  },
  {
    id: 'special-sugar-free-khoya',
    name: 'Special Sugar-Free Khoya',
    slug: 'special-sugar-free-khoya',
    category: 'sugar-free-khoya',
    collection: 'khoya',
    shortDescription:
      'Creamy white sugar-free khoya topped with sliced almonds and pistachios; verify sweetener notes before ordering.',
    description:
      'White Special Sugar-Free Khoya featuring a clean, creamy texture topped generously with sliced almonds and pistachios, packed carefully in Mehar, Sindh. Please note that exact ingredient and sweetener details are managed by our store administrator—contact us directly for specific dietary inquiries before placing an order.',
    ingredients:
      'White sugar-free khoya garnished with sliced almonds and pistachios. Exact sweetener details are editable by the admin. No medical or diabetic suitability claims are made.',
    sweetenerInfo:
      'Sweetener details to be confirmed directly via Admin Settings or WhatsApp (0317-7730425).',
    images: [SUGARFREE_KHOYA_IMAGE],
    weights: [
      { label: '250 Gram', grams: 250, price: 625, stock: 25 },
      { label: '500 Gram', grams: 500, price: 1250, stock: 20 },
      { label: '1 KG', grams: 1000, price: 2500, stock: 15 },
      { label: '2 KG', grams: 2000, price: 5000, stock: 8 },
    ],
    basePricePerKg: 2500,
    stockCount: 68,
    inStock: true,
    featured: true,
    isActive: true,
    sku: 'MMM-KH-003',
    specifications:
      'Origin: Mehar, Sindh · Style: White sugar-free khoya with almonds & pistachios · Packing: Sealed food-grade container',
    deliveryNotes:
      'Refrigerate immediately upon arrival. TCS delivery may take approximately 3–4 days and can affect perishable freshness.',
  },
  {
    id: 'special-new-sapna-mehndi-powder',
    name: 'Special New Sapna Mehndi Powder',
    slug: 'special-new-sapna-mehndi-powder',
    category: 'sapna-mehndi',
    collection: 'mehndi',
    shortDescription:
      'Original New Sapna Mehndi (Hamza Mehran Product) from Mehar, Sindh — fine traditional mehndi powder.',
    description:
      'Original Special New Sapna Mehndi Powder (Hamza Mehran Product), Mehar’s renowned hand-milled mehndi ("Mehar ki mashhoor New Sapna Mehndi"). Helps leave hair silky, soft, and shiny ("Reshmi, mulayam aur chamakdar baal kare") and is suitable for traditional mehndi application. How to use (as printed on pack): Mix with warm water to form a smooth paste, clean hands thoroughly before applying, leave on hands for at least 30 minutes, or rinse off hair once dry.',
    ingredients:
      'Traditional stone-milled mehndi powder (prepared at Bypass Mehar, District Dadu, Sindh). Contact 0317-7730425 for batch inquiries.',
    sweetenerInfo: '',
    images: [SAPNA_MEHNDI_IMAGE],
    weights: [
      { label: '100 Gram', grams: 100, price: 100, stock: 80 },
      { label: '250 Gram', grams: 250, price: 200, stock: 65 },
      { label: '500 Gram', grams: 500, price: 350, stock: 50 },
      { label: '1 KG', grams: 1000, price: 600, stock: 45 },
    ],
    basePricePerKg: 600,
    stockCount: 240,
    inStock: true,
    featured: true,
    isActive: true,
    sku: 'MMM-MN-001',
    specifications:
      'Brand: New Sapna Mehndi (Hamza Mehran Product) · Origin: Bypass Mehar, District Dadu, Sindh · How to Use: Mix paste in warm water; keep 30+ min on hands or rinse hair when dry · Contact: 0317-7730425',
    deliveryNotes:
      'Ships reliably nationwide via both Local Transport and TCS courier delivery (approx. 3–4 days).',
  },
];

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const PAKISTAN_CITIES = [
  'Mehar',
  'Dadu',
  'Larkana',
  'Karachi',
  'Hyderabad',
  'Sukkur',
  'Jamshoro',
  'Shikarpur',
  'Jacobabad',
  'Nawabshah (Shaheed Benazirabad)',
  'Mirpurkhas',
  'Tando Adam',
  'Tando Allahyar',
  'Khairpur',
  'Ghotki',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Bahawalpur',
  'Sargodha',
  'Other',
];

export const FAQ_ITEMS = [
  {
    q: 'How do I place an order online?',
    a: 'Select your preferred Khoya or Special New Sapna Mehndi product, choose your weight and quantity, add it to your cart, and complete the checkout form with your city, complete address, and delivery preference. You can also send your order summary directly to our WhatsApp (0317-7730425).',
  },
  {
    q: 'What is the difference between Local Transport and TCS Delivery?',
    a: 'Local Transport shipping is FREE (Rs. 0) with Cash payment available, and your parcel is collected from your city’s designated bus stop—this is often quicker for Khoya. TCS Delivery charges Rs. 250 per kg with Cash payment available and delivers in approximately 3–4 days; however, long transit time can affect the freshness of perishable Khoya.',
  },
  {
    q: 'How do I pay for my order?',
    a: 'Cash payment is available on both Local Transport (FREE delivery) and TCS Courier (Rs. 250 per kg). After placing your order, you will go directly to WhatsApp (0317-7730425) where we will manually chat and confirm your preferred payment details.',
  },
  {
    q: 'Are your product prices fixed or updated from the store?',
    a: 'All prices displayed on this website are pulled directly from our live catalog database and can be updated by the store administrator as raw material or seasonal rates change.',
  },
  {
    q: 'Do you make medical or diabetic claims for Special Sugar-Free Khoya?',
    a: 'No. Special Sugar-Free Khoya is listed with editable admin ingredient and sweetener details. Please do not treat it as medically certified or assume diabetic suitability without verifying full ingredient details and consulting a qualified professional.',
  },
  {
    q: 'How can I track my order?',
    a: 'Every placed order receives a unique Order ID (e.g., MMM-2026-AB12CD). Enter that ID on the Track Order page at any time, or sign in to My Orders to view complete order history and live status updates.',
  },
  {
    q: 'How do I contact the shop directly?',
    a: 'You can call or message Mehran Ali Mahesar on 0317-7730425 (WhatsApp supported) or visit our shop at Idris, Near Marble Shop, Bypass Road, Mehar, Sindh, Pakistan.',
  },
];

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function calculateTotalWeightGrams(
  items: { grams?: number; quantity: number }[],
): number {
  return items.reduce((sum, item) => {
    const unitGrams = Number.isFinite(item.grams) && (item.grams as number) > 0 ? (item.grams as number) : 1000;
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 1;
    return sum + unitGrams * qty;
  }, 0);
}

export function calculateTcsBillableKg(totalGrams: number): number {
  if (!Number.isFinite(totalGrams) || totalGrams <= 0) return 1;
  return Math.max(1, Math.ceil(totalGrams / 1000));
}

export function formatWeightLabel(totalGrams: number): string {
  if (!Number.isFinite(totalGrams) || totalGrams <= 0) return '0 g';
  if (totalGrams < 1000) return `${Math.round(totalGrams)} g`;
  const kg = totalGrams / 1000;
  return `${Number.isInteger(kg) ? kg : kg.toFixed(2).replace(/\.?0+$/, '')} kg`;
}

export function calculateShippingFee(
  deliveryMethod: 'local-transport' | 'tcs',
  items: { grams?: number; quantity: number }[],
  settings: Pick<StoreSettings, 'localTransportFee' | 'tcsFee'>,
): {
  fee: number;
  totalGrams: number;
  billableKg: number;
  ratePerKg: number;
} {
  const totalGrams = calculateTotalWeightGrams(items);
  const billableKg = calculateTcsBillableKg(totalGrams);
  const ratePerKg = Math.max(0, Number(settings.tcsFee) || 0);
  if (deliveryMethod === 'local-transport') {
    const localFee = Math.max(0, Number(settings.localTransportFee) || 0);
    return { fee: localFee, totalGrams, billableKg, ratePerKg };
  }
  return {
    fee: billableKg * ratePerKg,
    totalGrams,
    billableKg,
    ratePerKg,
  };
}

export const GUEST_ORDERS_STORAGE_KEY = 'mmm_guest_orders_v1';

export interface GuestOrderRecord {
  orderNumber: string;
  fullName: string;
  mobile: string;
  whatsapp?: string;
  city: string;
  address: string;
  postalCode?: string;
  notes?: string;
  deliveryMethod: 'local-transport' | 'tcs';
  paymentMethod: string;
  paymentChoiceLabel?: string;
  items: {
    productId: string;
    name: string;
    image: string;
    weightLabel: string;
    grams: number;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: 'Pending';
  createdAt: string;
}

export function readGuestOrders(): GuestOrderRecord[] {
  try {
    const raw = window.localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuestOrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveGuestOrder(order: GuestOrderRecord): void {
  try {
    const existing = readGuestOrders().filter(
      (o) => o.orderNumber !== order.orderNumber,
    );
    const updated = [order, ...existing].slice(0, 30);
    window.localStorage.setItem(GUEST_ORDERS_STORAGE_KEY, JSON.stringify(updated));
    window.sessionStorage.setItem(
      `mmm_last_order_${order.orderNumber}`,
      JSON.stringify(order),
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function findGuestOrder(orderNumber: string): GuestOrderRecord | null {
  try {
    const cached = window.sessionStorage.getItem(`mmm_last_order_${orderNumber}`);
    if (cached) return JSON.parse(cached) as GuestOrderRecord;
  } catch {
    // continue
  }
  return readGuestOrders().find((o) => o.orderNumber === orderNumber) || null;
}

export function formatPaymentMethodLabel(method?: string): string {
  switch (method) {
    case 'cod-pending-confirmation':
      return 'Cash Payment';
    case 'easypaisa':
    case 'jazzcash':
    case 'bank-transfer':
    case 'advance-transport':
      return 'Confirm manually on WhatsApp';
    default:
      return method || 'Confirm manually on WhatsApp';
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MMM-${year}-${suffix}`;
}

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `92${digits.slice(1)}`;
  }
  return digits || '923177730425';
}

export function buildWhatsAppChatUrl(whatsappNumber: string, text: string): string {
  const clean = sanitizeWhatsAppNumber(whatsappNumber);
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppOrderMessage(order: {
  orderNumber: string;
  fullName: string;
  mobile: string;
  city: string;
  address: string;
  deliveryMethod: string;
  paymentMethod?: string;
  items: { name: string; weightLabel: string; quantity: number; lineTotal: number }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  notes?: string;
}): string {
  const deliveryLabel =
    order.deliveryMethod === 'local-transport'
      ? `Local Transport (${order.shippingFee === 0 ? 'FREE' : formatPKR(order.shippingFee)}, Bus Stop Collection)`
      : `TCS Delivery (${formatPKR(order.shippingFee)}, ~3–4 days)`;
  const lines = [
    `Assalam-o-Alaikum,`,
    ``,
    `*New Order Summary*`,
    `Order ID: ${order.orderNumber}`,
    `Customer: ${order.fullName}`,
    `Phone: ${order.mobile}`,
    `City: ${order.city}`,
    `Address: ${order.address}`,
    `Delivery Method: ${deliveryLabel}`,
    `Payment Method: ${formatPaymentMethodLabel(order.paymentMethod)}`,
    ``,
    `*Items:*`,
    ...order.items.map(
      (item) =>
        `• ${item.name} (${item.weightLabel}) × ${item.quantity} = ${formatPKR(
          item.lineTotal,
        )}`,
    ),
    ``,
    `Subtotal: ${formatPKR(order.subtotal)}`,
    `Delivery Charges: ${order.shippingFee === 0 ? 'FREE (Rs. 0)' : formatPKR(order.shippingFee)}`,
    `*Grand Total: ${formatPKR(order.totalAmount)}*`,
  ];
  if (order.notes && order.notes.trim()) {
    lines.push(`Notes: ${order.notes.trim()}`);
  }
  lines.push('', 'Please confirm my order and share payment details on WhatsApp. JazakAllah.');
  return lines.join('\n');
}

export function buildWhatsAppCartMessage(
  items: { name: string; weightLabel: string; quantity: number; unitPrice: number }[],
  subtotal: number,
  customerInfo?: { fullName?: string; mobile?: string; city?: string; address?: string },
): string {
  const lines = [
    `Assalam-o-Alaikum,`,
    `I would like to order the following items:`,
    ``,
    ...items.map(
      (i) =>
        `• ${i.name} (${i.weightLabel}) × ${i.quantity} = ${formatPKR(
          i.unitPrice * i.quantity,
        )}`,
    ),
    ``,
    `Estimated Subtotal: ${formatPKR(subtotal)}`,
  ];
  if (customerInfo?.fullName) lines.push(`Name: ${customerInfo.fullName}`);
  if (customerInfo?.mobile) lines.push(`Mobile: ${customerInfo.mobile}`);
  if (customerInfo?.city) lines.push(`City: ${customerInfo.city}`);
  if (customerInfo?.address) lines.push(`Address: ${customerInfo.address}`);
  lines.push('', 'Please confirm total with delivery charges.');
  return lines.join('\n');
}

export function formatFirestoreDate(value: Order['createdAt']): string {
  if (!value) return 'Just now';
  try {
    if (typeof value === 'string') {
      return new Date(value).toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
    if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
      return value.toDate().toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {
    return '—';
  }
  return '—';
}
