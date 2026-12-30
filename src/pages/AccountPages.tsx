import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Heart,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Printer,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import {
  GuestOrderRecord,
  PAKISTAN_CITIES,
  buildWhatsAppChatUrl,
  buildWhatsAppOrderMessage,
  formatFirestoreDate,
  formatPKR,
  formatPaymentMethodLabel,
  readGuestOrders,
} from '../data/defaults';
import { Order } from '../types/store';

/* ============================================================================
 * SCREEN 03: LOGIN / SIGN UP
 * ============================================================================ */
export const AuthPage: React.FC<{ mode: 'login' | 'register' }> = () => {
  const { navigate, settings } = useStore();
  void Eye;
  void EyeOff;
  void Lock;
  void Mail;

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-20">
      <div className="bg-gradient-to-b from-white via-[#FFFDF6] to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-7 sm:p-9 shadow-sm text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-[#E8F5EC] text-[#16734A] flex items-center justify-center mx-auto">
          <MessageCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E]">
            No Login Needed!
          </h1>
          <p className="text-sm text-[#5C6B61] leading-relaxed">
            Login and sign up have been removed for your convenience. Place your order directly and confirm order &amp; payment manually with us on WhatsApp.
          </p>
        </div>
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="w-full py-3 rounded-full bg-gradient-to-b from-[#34A84A] to-[#0F5520] text-white text-sm font-bold cursor-pointer shadow-sm"
          >
            Browse Products &amp; Order
          </button>
          <a
            href={buildWhatsAppChatUrl(
              settings.whatsappNumber,
              'Assalam-o-Alaikum, I want to place an order.',
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Order on WhatsApp ({settings.phone})
          </a>
          <button
            type="button"
            onClick={() => navigate({ page: 'my-orders' })}
            className="w-full py-2.5 rounded-full bg-[#FCE7EF] text-[#D4145A] text-xs font-bold cursor-pointer"
          >
            View My Recent Orders
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SCREEN 11: MY ACCOUNT
 * ============================================================================ */
export const ProfilePage: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    authReady,
    wishlist,
    signInWithGoogle,
    signOutUser,
    refreshProfile,
    navigate,
    showToast,
  } = useStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '');
  const [city, setCity] = useState(profile?.city || 'Mehar');
  const [address, setAddress] = useState(profile?.address || '');
  const [postalCode, setPostalCode] = useState(profile?.postalCode || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setWhatsapp(profile.whatsapp || '');
      setCity(profile.city || 'Mehar');
      setAddress(profile.address || '');
      setPostalCode(profile.postalCode || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(50),
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setOrders(snapshot.docs.map((s) => ({ ...(s.data() as Omit<Order, 'id'>), id: s.id })));
      },
      () => {
        // Ignore silent stat listener issues
      },
    );
    return unsub;
  }, [authReady, user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center mx-auto">
          <User className="w-8 h-8" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#20251F]">
          My Account
        </h1>
        <p className="text-sm text-[#5C6B61]">
          Sign in to view your orders, saved addresses, and wishlist.
        </p>
        <button
          type="button"
          onClick={() => signInWithGoogle()}
          className="px-8 py-3 rounded-full bg-[#D4145A] text-white text-sm font-semibold cursor-pointer"
        >
          Continue with Google
        </button>
      </div>
    );
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: displayName.trim().slice(0, 120) || 'Customer',
        phone: phone.trim().slice(0, 30),
        whatsapp: whatsapp.trim().slice(0, 30),
        city: city.trim().slice(0, 80),
        address: address.trim().slice(0, 500),
        postalCode: postalCode.trim().slice(0, 20),
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      setEditingProfile(false);
      showToast('Profile details saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    { label: 'My Orders', icon: Package, badge: totalOrders > 0 ? String(totalOrders) : undefined, action: () => navigate({ page: 'my-orders' }) },
    { label: 'My Profile', icon: User, action: () => setEditingProfile((v) => !v) },
    { label: 'My Addresses', icon: MapPin, action: () => navigate({ page: 'addresses' }) },
    { label: 'My Wishlist', icon: Heart, badge: wishlist.length > 0 ? String(wishlist.length) : undefined, action: () => navigate({ page: 'wishlist' }) },
    { label: 'Notifications', icon: Bell, action: () => navigate({ page: 'notifications' }) },
    { label: 'Help & Support', icon: HelpCircle, action: () => navigate({ page: 'contact' }) },
    { label: 'About Us', icon: Info, action: () => navigate({ page: 'about' }) },
    { label: 'Privacy Policy', icon: ShieldCheck, action: () => navigate({ page: 'privacy' }) },
    { label: 'Terms & Conditions', icon: FileText, action: () => navigate({ page: 'terms' }) },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12 space-y-5">
      {/* Avatar & Name Card */}
      <div className="bg-white border border-[#EFE4D8] rounded-3xl p-6 text-center space-y-3 shadow-xs">
        <div className="w-20 h-20 rounded-full mx-auto bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center overflow-hidden border-2 border-[#D4145A]/25">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-9 h-9" />
          )}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#20251F]">
            {profile?.displayName || user.displayName || 'Customer'}
          </h1>
          <p className="text-xs text-[#5C6B61] tabular-nums">
            {profile?.phone || user.email}
          </p>
        </div>

        {/* Live Order Stats Strip */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F2E9DD]">
          <div>
            <p className="text-lg font-bold text-[#20251F] tabular-nums">
              {totalOrders}
            </p>
            <p className="text-[11px] text-[#5C6B61]">Total Orders</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[#D4145A] tabular-nums">
              {pendingOrders}
            </p>
            <p className="text-[11px] text-[#5C6B61]">Pending</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[#16734A] tabular-nums">
              {deliveredOrders}
            </p>
            <p className="text-[11px] text-[#5C6B61]">Delivered</p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate({ page: 'admin' })}
            className="w-full mt-2 py-2.5 rounded-full bg-[#245B3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Open Admin Dashboard
          </button>
        )}
      </div>

      {/* Inline Profile Editor when tapped */}
      {editingProfile && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#EFE4D8] rounded-3xl p-6 space-y-3.5"
        >
          <h2 className="font-display text-2xl font-bold text-[#20251F]">
            Edit Profile
          </h2>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Full Name"
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number"
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
          />
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="WhatsApp Number"
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
          />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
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
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Complete Address"
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
          />
          <input
            type="text"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            placeholder="Postal Code"
            className="w-full border border-[#E5D7C6] rounded-xl px-3.5 py-2 text-sm bg-[#FFFDF6]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="flex-1 py-2.5 rounded-full bg-[#FCE7EF] text-[#D4145A] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-full bg-[#D4145A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Storyboard Account Menu List */}
      <div className="bg-white border border-[#EFE4D8] rounded-3xl overflow-hidden divide-y divide-[#F4ECE0] shadow-xs">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FCE7EF]/35 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#20251F]">
                <Icon className="w-[18px] h-[18px] text-[#245B3A]" strokeWidth={1.8} />
                {item.label}
              </span>
              <span className="flex items-center gap-2">
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-[#D4145A] text-white text-[10px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#9BA39D]" />
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => signOutUser()}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-red-50 transition-colors cursor-pointer text-red-700"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <LogOut className="w-[18px] h-[18px]" strokeWidth={1.8} />
            Logout
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * MY ORDERS LIST
 * ============================================================================ */
export const MyOrdersPage: React.FC = () => {
  const { user, authReady, navigate, settings, showToast } = useStore();
  const [guestOrders] = useState<GuestOrderRecord[]>(() => readGuestOrders());
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(50),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Order[] = snapshot.docs.map((snap) => ({
          ...(snap.data() as Omit<Order, 'id'>),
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
        setOrders(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [authReady, user]);

  const handleCancelOrder = async (order: Order) => {
    if (order.status !== 'Pending') return;
    const nowIso = new Date().toISOString();
    const updatedHistory = [
      ...(order.statusHistory || []),
      {
        status: 'Cancelled' as const,
        note: 'Cancelled by customer while Pending.',
        updatedAt: nowIso,
      },
    ].slice(-20);

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: 'Cancelled',
        statusHistory: updatedHistory,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orderTracking', order.id), {
        status: 'Cancelled',
        statusHistory: updatedHistory,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Order ${order.orderNumber} cancelled.`, 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E]">
              My Orders
            </h1>
            <p className="text-xs text-[#5C6B61]">
              Recent orders placed on this device — tap any order to view receipt or send on WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'track-order' })}
            className="text-xs font-semibold text-[#D4145A] hover:underline cursor-pointer"
          >
            Track by Order ID
          </button>
        </div>

        {guestOrders.length === 0 ? (
          <div className="bg-gradient-to-b from-white to-[#FAF3E4] border border-[#E5D3AD] rounded-3xl p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#E8F5EC] text-[#16734A] flex items-center justify-center mx-auto">
              <Package className="w-8 h-8" />
            </div>
            <p className="font-display text-2xl font-bold text-[#1B4A2E]">
              No orders on this device yet
            </p>
            <p className="text-xs sm:text-sm text-[#5C6B61]">
              Place an order in seconds — no login required!
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="px-7 py-2.5 rounded-full bg-gradient-to-b from-[#34A84A] to-[#0F5520] text-white text-sm font-bold cursor-pointer"
              >
                Browse Products
              </button>
              <a
                href={buildWhatsAppChatUrl(
                  settings.whatsappNumber,
                  'Assalam-o-Alaikum, I want to place an order.',
                )}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Order
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {guestOrders.map((order) => (
              <article
                key={order.orderNumber}
                className="bg-white border border-[#E5D3AD] rounded-2xl p-5 space-y-3.5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F2E9DD] pb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#16734A]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#5C6B61]">
                      {formatFirestoreDate(order.createdAt)} · {order.city} ·{' '}
                      {order.paymentChoiceLabel || formatPaymentMethodLabel(order.paymentMethod)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-[#1B4A2E]">
                      {order.deliveryMethod === 'local-transport'
                        ? 'Local Transport (FREE)'
                        : `TCS (${formatPKR(order.shippingFee)})`}
                    </p>
                    <p className="text-base font-bold text-[#13602F] tabular-nums">
                      {formatPKR(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#4A5950]">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span>
                        {item.name} ({item.weightLabel}) × {item.quantity}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatPKR(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F2E9DD] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ page: 'order-success', orderId: order.orderNumber })
                    }
                    className="px-4 py-2 rounded-full bg-[#FAF3E3] border border-[#E5D3AD] text-[#1B4A2E] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Order Receipt
                  </button>
                  <a
                    href={buildWhatsAppChatUrl(
                      settings.whatsappNumber,
                      buildWhatsAppOrderMessage({
                        orderNumber: order.orderNumber,
                        fullName: order.fullName,
                        mobile: order.mobile,
                        city: order.city,
                        address: order.address,
                        deliveryMethod: order.deliveryMethod,
                        paymentMethod:
                          order.paymentChoiceLabel ||
                          formatPaymentMethodLabel(order.paymentMethod),
                        items: order.items,
                        subtotal: order.subtotal,
                        shippingFee: order.shippingFee,
                        totalAmount: order.totalAmount,
                        notes: order.notes,
                      }),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[#25D366] text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send on WhatsApp
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#20251F]">
          My Orders
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'track-order' })}
          className="text-xs font-semibold text-[#D4145A] hover:underline cursor-pointer"
        >
          Track Order ID
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#5C6B61]">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#EFE4D8] rounded-3xl p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#20251F]">No orders yet</p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="px-7 py-2.5 rounded-full bg-[#D4145A] text-white text-sm font-semibold cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#EFE4D8] rounded-2xl p-5 space-y-3.5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F2E9DD] pb-3">
                <div>
                  <p className="font-mono text-sm font-bold text-[#16734A]">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-[#5C6B61]">
                    {formatFirestoreDate(order.createdAt)} · {order.city}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-xs font-bold ${
                      order.status === 'Cancelled' ? 'text-red-700' : 'text-[#16734A]'
                    }`}
                  >
                    {order.status}
                  </p>
                  <p className="text-base font-bold text-[#D4145A] tabular-nums">
                    {formatPKR(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-xs text-[#4A5950]">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span>
                      {item.name} ({item.weightLabel}) × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPKR(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F2E9DD] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ page: 'track-order', orderId: order.orderNumber })
                    }
                    className="font-semibold text-[#D4145A] hover:underline cursor-pointer"
                  >
                    Track Timeline
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ page: 'order-success', orderId: order.orderNumber })
                    }
                    className="inline-flex items-center gap-1 text-[#5C6B61] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Receipt
                  </button>
                  <a
                    href={buildWhatsAppChatUrl(
                      settings.whatsappNumber,
                      `Assalam-o-Alaikum, checking on order ${order.orderNumber}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#16734A] font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Support
                  </a>
                </div>
                {order.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => handleCancelOrder(order)}
                    className="inline-flex items-center gap-1 text-red-700 font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
