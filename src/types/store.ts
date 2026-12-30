import { Timestamp } from 'firebase/firestore';

export type ProductCategory =
  | 'special-khoya'
  | 'green-khoya'
  | 'sugar-free-khoya'
  | 'sapna-mehndi';

export type ProductCollection = 'khoya' | 'mehndi';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type DeliveryMethod = 'local-transport' | 'tcs';

export type PaymentMethod =
  | 'advance-transport'
  | 'cod-pending-confirmation'
  | 'bank-transfer'
  | 'easypaisa'
  | 'jazzcash';

export type PaymentStatus =
  | 'awaiting-confirmation'
  | 'confirmed'
  | 'cod-subject-to-confirmation';

export interface WeightOption {
  label: string;
  grams: number;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  collection: ProductCollection;
  shortDescription: string;
  description: string;
  ingredients: string;
  sweetenerInfo: string;
  images: string[];
  weights: WeightOption[];
  basePricePerKg: number;
  stockCount: number;
  inStock: boolean;
  featured: boolean;
  isActive: boolean;
  sku: string;
  specifications: string;
  deliveryNotes: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  collection: ProductCollection;
  weightLabel: string;
  grams: number;
  unitPrice: number;
  quantity: number;
  availableWeights: WeightOption[];
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  weightLabel: string;
  grams: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  note: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail?: string;
  fullName: string;
  mobile: string;
  whatsapp?: string;
  city: string;
  address: string;
  postalCode?: string;
  notes?: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface OrderTracking {
  orderNumber: string;
  userId: string;
  city: string;
  deliveryMethod: DeliveryMethod;
  itemCount: number;
  totalAmount: number;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  whatsapp?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  role: 'customer' | 'admin';
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp | string;
}

export interface ContactMessage {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt?: Timestamp | string;
}

export interface StoreSettings {
  businessName: string;
  brandIdentity: string;
  ownerName: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  announcementText: string;
  heroHeadline: string;
  heroSubheading: string;
  heroImageUrl: string;
  logoUrl: string;
  aboutStory: string;
  localTransportEnabled: boolean;
  localTransportFee: number;
  localTransportInstructions: string;
  tcsEnabled: boolean;
  tcsFee: number;
  tcsCodAvailable: boolean;
  tcsTransitNotice: string;
  facebookUrl: string;
  instagramUrl: string;
  updatedAt?: Timestamp | string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'splash' }
  | { page: 'onboarding' }
  | { page: 'shop'; query?: string; category?: ProductCategory }
  | { page: 'khoya' }
  | { page: 'mehndi' }
  | { page: 'product'; slug: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'order-success'; orderId: string }
  | { page: 'track-order'; orderId?: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'faq' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'returns' }
  | { page: 'login' }
  | { page: 'register' }
  | { page: 'profile' }
  | { page: 'wishlist' }
  | { page: 'addresses' }
  | { page: 'notifications' }
  | { page: 'my-orders' }
  | { page: 'guide' }
  | { page: 'admin' };
