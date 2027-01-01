import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from '../data/defaults';
import {
  AppRoute,
  CartItem,
  Product,
  ProductCategory,
  Review,
  StoreSettings,
  UserProfile,
  WeightOption,
} from '../types/store';

const VALID_CATEGORIES: readonly ProductCategory[] = [
  'special-khoya',
  'green-khoya',
  'sugar-free-khoya',
  'sapna-mehndi',
];

const CART_STORAGE_KEY = 'mmm_cart_v1';
const WISHLIST_STORAGE_KEY = 'mmm_wishlist_v1';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export interface WhatsAppOrderTarget {
  product: Product;
  weight?: WeightOption;
  quantity?: number;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  products: Product[];
  productsLoadedFromDb: boolean;
  productsLoading: boolean;
  settings: StoreSettings;
  settingsLoadedFromDb: boolean;
  reviews: Review[];
  reviewsLoading: boolean;
  wishlist: string[];
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  whatsappOrderTarget: WhatsAppOrderTarget | null;
  openWhatsAppOrder: (product: Product, weight?: WeightOption, quantity?: number) => void;
  closeWhatsAppOrder: () => void;
  addToCart: (product: Product, weight: WeightOption, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, weightLabel: string, quantity: number) => void;
  updateCartWeight: (productId: string, oldWeightLabel: string, newWeight: WeightOption) => void;
  removeFromCart: (productId: string, weightLabel: string) => void;
  clearCart: () => void;
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  initializeStoreData: () => Promise<void>;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parseHash(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'home' };

  const [rawPath, rawQuery] = cleaned.split('?');
  const parts = rawPath.split('/').filter(Boolean);
  const head = parts[0] || '';
  const param = parts[1] ? decodeURIComponent(parts[1]) : undefined;
  const searchParams = new URLSearchParams(rawQuery || '');

  switch (head) {
    case 'splash':
      return { page: 'splash' };
    case 'onboarding':
      return { page: 'onboarding' };
    case 'shop': {
      const rawCat = searchParams.get('cat');
      const category =
        rawCat && VALID_CATEGORIES.includes(rawCat as ProductCategory)
          ? (rawCat as ProductCategory)
          : undefined;
      return {
        page: 'shop',
        query: searchParams.get('q') || undefined,
        category,
      };
    }
    case 'khoya':
      return { page: 'khoya' };
    case 'mehndi':
      return { page: 'mehndi' };
    case 'product':
      return param ? { page: 'product', slug: param } : { page: 'shop' };
    case 'cart':
      return { page: 'cart' };
    case 'checkout':
      return { page: 'checkout' };
    case 'order-success':
      return param ? { page: 'order-success', orderId: param } : { page: 'my-orders' };
    case 'track-order':
      return { page: 'track-order', orderId: param || searchParams.get('id') || undefined };
    case 'about':
      return { page: 'about' };
    case 'contact':
      return { page: 'contact' };
    case 'faq':
      return { page: 'faq' };
    case 'privacy':
      return { page: 'privacy' };
    case 'terms':
      return { page: 'terms' };
    case 'returns':
      return { page: 'returns' };
    case 'login':
      return { page: 'login' };
    case 'register':
      return { page: 'register' };
    case 'profile':
      return { page: 'profile' };
    case 'wishlist':
      return { page: 'wishlist' };
    case 'addresses':
      return { page: 'addresses' };
    case 'notifications':
      return { page: 'notifications' };
    case 'my-orders':
      return { page: 'my-orders' };
    case 'guide':
      return { page: 'guide' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

export function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'splash':
      return '#/splash';
    case 'onboarding':
      return '#/onboarding';
    case 'shop': {
      const qs = new URLSearchParams();
      if (route.query) qs.set('q', route.query);
      if (route.category) qs.set('cat', route.category);
      const qStr = qs.toString();
      return qStr ? `#/shop?${qStr}` : '#/shop';
    }
    case 'khoya':
      return '#/khoya';
    case 'mehndi':
      return '#/mehndi';
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'order-success':
      return `#/order-success/${encodeURIComponent(route.orderId)}`;
    case 'track-order':
      return route.orderId
        ? `#/track-order/${encodeURIComponent(route.orderId)}`
        : '#/track-order';
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'faq':
      return '#/faq';
    case 'privacy':
      return '#/privacy';
    case 'terms':
      return '#/terms';
    case 'returns':
      return '#/returns';
    case 'login':
      return '#/login';
    case 'register':
      return '#/register';
    case 'profile':
      return '#/profile';
    case 'wishlist':
      return '#/wishlist';
    case 'addresses':
      return '#/addresses';
    case 'notifications':
      return '#/notifications';
    case 'my-orders':
      return '#/my-orders';
    case 'guide':
      return '#/guide';
    case 'admin':
      return '#/admin';
  }
}

function readInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.productId === 'string' &&
        typeof item.weightLabel === 'string' &&
        typeof item.unitPrice === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function readInitialWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHash(window.location.hash),
  );
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [productsLoadedFromDb, setProductsLoadedFromDb] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [settingsLoadedFromDb, setSettingsLoadedFromDb] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>(readInitialWishlist);
  const [cart, setCart] = useState<CartItem[]>(readInitialCart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [whatsappOrderTarget, setWhatsappOrderTarget] =
    useState<WhatsAppOrderTarget | null>(null);

  const openWhatsAppOrder = useCallback(
    (product: Product, weight?: WeightOption, quantity = 1) => {
      setCartDrawerOpen(false);
      setWhatsappOrderTarget({ product, weight, quantity });
    },
    [],
  );

  const closeWhatsAppOrder = useCallback(() => {
    setWhatsappOrderTarget(null);
  }, []);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdminFromDoc, setIsAdminFromDoc] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3200);
    },
    [],
  );

  // Hash routing listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash === nextHash) {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = nextHash;
    }
    setCartDrawerOpen(false);
  }, []);

  // Persist cart & wishlist in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlist]);

  const toggleWishlist = useCallback(
    (productId: string, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(
            productName ? `Removed ${productName} from wishlist.` : 'Removed from wishlist.',
            'info',
          );
          return prev.filter((id) => id !== productId);
        }
        showToast(
          productName ? `Saved ${productName} to wishlist.` : 'Saved to wishlist.',
        );
        return [...prev, productId];
      });
    },
    [showToast],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  // Replace legacy shop name or old phone number if still stored in existing Firestore records
  const stripLegacyBrand = (text: string | undefined, replacement: string): string =>
    text
      ? text
          .replace(/\bmahess?ar\s+mehndi\s+marka?[zs]\b/gi, replacement)
          .replace(/0303-?3473157/g, '0317-7730425')
          .replace(/923033473157/g, '923177730425')
      : '';

  const upgradeProductImages = (productId: string, imgs?: string[]): string[] => {
    const fallbackById: Record<string, string> = {
      'mehar-special-khoya': INITIAL_PRODUCTS[0].images[0],
      'premium-special-green-khoya': INITIAL_PRODUCTS[1].images[0],
      'special-sugar-free-khoya': INITIAL_PRODUCTS[2].images[0],
      'special-new-sapna-mehndi-powder': INITIAL_PRODUCTS[3].images[0],
    };
    const nextPhoto = fallbackById[productId];
    if (!imgs || imgs.length === 0) return nextPhoto ? [nextPhoto] : [];
    return imgs.map((url) =>
      url.startsWith('/src/assets/images/product_') && nextPhoto ? nextPhoto : url,
    );
  };

  // Live Products subscription
  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setProducts(INITIAL_PRODUCTS);
          setProductsLoadedFromDb(false);
        } else {
          const list: Product[] = snapshot.docs.map((snap) => {
            const raw = snap.data() as Omit<Product, 'id'>;
            return {
              ...raw,
              id: snap.id,
              images: upgradeProductImages(snap.id, raw.images),
              shortDescription: stripLegacyBrand(raw.shortDescription, 'our shop'),
              description: stripLegacyBrand(raw.description, 'our shop'),
              ingredients: stripLegacyBrand(raw.ingredients, 'our shop'),
              sweetenerInfo: stripLegacyBrand(raw.sweetenerInfo, 'our shop'),
              specifications: stripLegacyBrand(raw.specifications, 'our shop'),
            };
          });
          setProducts(list);
          setProductsLoadedFromDb(true);
        }
        setProductsLoading(false);
      },
      (error) => {
        console.error('Products listener error:', error);
        setProductsLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  // Live Store Settings subscription
  useEffect(() => {
    const ref = doc(db, 'settings', 'store');
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data() as Partial<StoreSettings>;
          const merged: StoreSettings = {
            ...DEFAULT_SETTINGS,
            ...raw,
          };
          const cleanBrand = stripLegacyBrand(
            merged.brandIdentity,
            DEFAULT_SETTINGS.brandIdentity,
          ).trim();
          const normalizedLocalFee =
            merged.localTransportFee === 300 ? 0 : merged.localTransportFee;
          const normalizedTcsFee =
            merged.tcsFee === 450 ? 250 : merged.tcsFee;
          const normalizedLocalInstructions =
            merged.localTransportInstructions &&
            /paid in advance/i.test(merged.localTransportInstructions)
              ? DEFAULT_SETTINGS.localTransportInstructions
              : merged.localTransportInstructions ||
                DEFAULT_SETTINGS.localTransportInstructions;
          const normalizedTcsNotice =
            merged.tcsTransitNotice &&
            /subject to confirmation/i.test(merged.tcsTransitNotice)
              ? DEFAULT_SETTINGS.tcsTransitNotice
              : merged.tcsTransitNotice || DEFAULT_SETTINGS.tcsTransitNotice;
          const normalizedAnnouncement =
            !merged.announcementText ||
            /Authentic Mehar Products/i.test(merged.announcementText) ||
            /Local Transport FREE · TCS Rs\. 250\/kg · Cash Payment Available/i.test(
              merged.announcementText,
            )
              ? DEFAULT_SETTINGS.announcementText
              : merged.announcementText;
          const normalizedOwner =
            !merged.ownerName || /Mehran Ali Mahesar/i.test(merged.ownerName)
              ? DEFAULT_SETTINGS.ownerName
              : merged.ownerName;
          const normalizedAddress =
            !merged.address ||
            /Idris|Marble Shop/i.test(merged.address)
              ? DEFAULT_SETTINGS.address
              : merged.address;
          const normalizedAbout = stripLegacyBrand(merged.aboutStory, 'Our shop')
            .replace(/Mehran Ali Mahesar/gi, 'Sajid Ali Depar');

          setSettings({
            ...merged,
            brandIdentity: cleanBrand || DEFAULT_SETTINGS.brandIdentity,
            ownerName: normalizedOwner,
            address: normalizedAddress,
            aboutStory: normalizedAbout,
            announcementText: normalizedAnnouncement,
            localTransportFee: normalizedLocalFee,
            localTransportInstructions: normalizedLocalInstructions,
            tcsFee: normalizedTcsFee,
            tcsCodAvailable: true,
            tcsTransitNotice: normalizedTcsNotice,
            phone: merged.phone.replace(/0303-?3473157/g, '0317-7730425'),
            whatsappNumber: merged.whatsappNumber
              .replace(/923033473157/g, '923177730425')
              .replace(/0303-?3473157/g, '923177730425'),
            logoUrl: merged.logoUrl?.trim() || DEFAULT_SETTINGS.logoUrl,
          });
          setSettingsLoadedFromDb(true);
        } else {
          setSettings(DEFAULT_SETTINGS);
          setSettingsLoadedFromDb(false);
        }
      },
      (error) => {
        console.error('Settings listener error:', error);
      },
    );
    return unsubscribe;
  }, []);

  // Live Genuine Reviews subscription
  useEffect(() => {
    const q = query(collection(db, 'reviews'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Review[] = snapshot.docs.map((snap) => ({
          ...(snap.data() as Omit<Review, 'id'>),
          id: snap.id,
        }));
        list.sort((a, b) => {
          const at =
            a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
              ? a.createdAt.toMillis()
              : 0;
          const bt =
            b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
              ? b.createdAt.toMillis()
              : 0;
          return bt - at;
        });
        setReviews(list);
        setReviewsLoading(false);
      },
      (error) => {
        console.error('Reviews listener error:', error);
        setReviewsLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  const fetchUserProfileAndRole = useCallback(async (currentUser: User) => {
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setProfile(userSnap.data() as UserProfile);
      } else if (currentUser.emailVerified && currentUser.email) {
        const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> & {
          createdAt: ReturnType<typeof serverTimestamp>;
          updatedAt: ReturnType<typeof serverTimestamp>;
        } = {
          uid: currentUser.uid,
          email: currentUser.email.slice(0, 200),
          displayName: (currentUser.displayName || 'Customer').slice(0, 120),
          role: 'customer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile({
          uid: newProfile.uid,
          email: newProfile.email,
          displayName: newProfile.displayName,
          role: 'customer',
        });
      }
    } catch (error) {
      console.error('Profile fetch/create notice:', error);
    }

    try {
      const adminRef = doc(db, 'admins', currentUser.uid);
      const adminSnap = await getDoc(adminRef);
      setIsAdminFromDoc(adminSnap.exists());
    } catch {
      setIsAdminFromDoc(false);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await fetchUserProfileAndRole(nextUser);
      } else {
        setProfile(null);
        setIsAdminFromDoc(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [fetchUserProfileAndRole]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === ADMIN_EMAIL || isAdminFromDoc;
  }, [user, isAdminFromDoc]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      showToast(`Welcome, ${result.user.displayName || 'customer'}!`);
      return result.user;
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      if (err?.code === 'auth/popup-closed-by-user') {
        showToast('Sign-in was cancelled.', 'info');
      } else {
        showToast('Unable to sign in right now. Please try again.', 'error');
      }
      return null;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      showToast('You have been signed out.', 'info');
    } catch {
      showToast('Unable to sign out right now.', 'error');
    }
  }, [showToast]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await fetchUserProfileAndRole(auth.currentUser);
    }
  }, [fetchUserProfileAndRole]);

  // Explicit admin action to seed initial 4 products + store settings atomically
  const initializeStoreData = useCallback(async () => {
    if (!isAdmin) {
      showToast('Admin access required to initialize store data.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const product of INITIAL_PRODUCTS) {
        const ref = doc(db, 'products', product.id);
        batch.set(ref, {
          name: product.name,
          slug: product.slug,
          category: product.category,
          collection: product.collection,
          shortDescription: product.shortDescription,
          description: product.description,
          ingredients: product.ingredients,
          sweetenerInfo: product.sweetenerInfo,
          images: product.images,
          weights: product.weights,
          basePricePerKg: product.basePricePerKg,
          stockCount: product.stockCount,
          inStock: product.inStock,
          featured: product.featured,
          isActive: product.isActive,
          sku: product.sku,
          specifications: product.specifications,
          deliveryNotes: product.deliveryNotes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      const settingsRef = doc(db, 'settings', 'store');
      batch.set(settingsRef, {
        ...DEFAULT_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast('Catalog and store settings initialized in Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isAdmin, showToast]);

  // Sync live product prices into cart items whenever Firestore catalog updates
  useEffect(() => {
    if (!productsLoadedFromDb) return;
    setCart((prev) =>
      prev.map((item) => {
        const fresh = products.find((p) => p.id === item.productId);
        if (!fresh) return item;
        const matchedWeight = fresh.weights.find((w) => w.label === item.weightLabel);
        if (!matchedWeight) return { ...item, availableWeights: fresh.weights };
        return {
          ...item,
          name: fresh.name,
          image: fresh.images[0] || item.image,
          unitPrice: matchedWeight.price,
          availableWeights: fresh.weights,
        };
      }),
    );
  }, [products, productsLoadedFromDb]);

  const addToCart = useCallback(
    (
      product: Product,
      weight: WeightOption,
      quantity = 1,
      openDrawer = true,
    ) => {
      const safeQty = Math.max(1, Math.min(50, Math.floor(quantity)));
      setCart((prev) => {
        const index = prev.findIndex(
          (i) => i.productId === product.id && i.weightLabel === weight.label,
        );
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            unitPrice: weight.price,
            quantity: Math.min(50, updated[index].quantity + safeQty),
            availableWeights: product.weights,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0] || '',
            collection: product.collection,
            weightLabel: weight.label,
            grams: weight.grams,
            unitPrice: weight.price,
            quantity: safeQty,
            availableWeights: product.weights,
          },
        ];
      });
      showToast(`Added ${product.name} (${weight.label}) to cart.`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [showToast],
  );

  const updateCartQuantity = useCallback(
    (productId: string, weightLabel: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) => !(i.productId === productId && i.weightLabel === weightLabel),
          ),
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.weightLabel === weightLabel
            ? { ...i, quantity: Math.min(50, quantity) }
            : i,
        ),
      );
    },
    [],
  );

  const updateCartWeight = useCallback(
    (productId: string, oldWeightLabel: string, newWeight: WeightOption) => {
      setCart((prev) => {
        const target = prev.find(
          (i) => i.productId === productId && i.weightLabel === oldWeightLabel,
        );
        if (!target) return prev;
        const alreadyExists = prev.find(
          (i) =>
            i.productId === productId &&
            i.weightLabel === newWeight.label &&
            i.weightLabel !== oldWeightLabel,
        );
        if (alreadyExists) {
          return prev
            .filter(
              (i) =>
                !(i.productId === productId && i.weightLabel === oldWeightLabel),
            )
            .map((i) =>
              i.productId === productId && i.weightLabel === newWeight.label
                ? {
                    ...i,
                    quantity: Math.min(50, i.quantity + target.quantity),
                    unitPrice: newWeight.price,
                  }
                : i,
            );
        }
        return prev.map((i) =>
          i.productId === productId && i.weightLabel === oldWeightLabel
            ? {
                ...i,
                weightLabel: newWeight.label,
                grams: newWeight.grams,
                unitPrice: newWeight.price,
              }
            : i,
        );
      });
    },
    [],
  );

  const removeFromCart = useCallback(
    (productId: string, weightLabel: string) => {
      setCart((prev) =>
        prev.filter(
          (i) => !(i.productId === productId && i.weightLabel === weightLabel),
        ),
      );
      showToast('Item removed from cart.', 'info');
    },
    [showToast],
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  // Unused helper reference to satisfy tree-shaking check on `where`
  void where;

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      products,
      productsLoadedFromDb,
      productsLoading,
      settings,
      settingsLoadedFromDb,
      reviews,
      reviewsLoading,
      wishlist,
      toggleWishlist,
      isWishlisted,
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      setCartDrawerOpen,
      whatsappOrderTarget,
      openWhatsAppOrder,
      closeWhatsAppOrder,
      addToCart,
      updateCartQuantity,
      updateCartWeight,
      removeFromCart,
      clearCart,
      authReady,
      user,
      profile,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      refreshProfile,
      initializeStoreData,
      toast,
      showToast,
    }),
    [
      route,
      navigate,
      products,
      productsLoadedFromDb,
      productsLoading,
      settings,
      settingsLoadedFromDb,
      reviews,
      reviewsLoading,
      wishlist,
      toggleWishlist,
      isWishlisted,
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      whatsappOrderTarget,
      openWhatsAppOrder,
      closeWhatsAppOrder,
      addToCart,
      updateCartQuantity,
      updateCartWeight,
      removeFromCart,
      clearCart,
      authReady,
      user,
      profile,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      refreshProfile,
      initializeStoreData,
      toast,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
