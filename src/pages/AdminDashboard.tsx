import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Truck,
  Settings,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Printer,
  Upload,
  CheckCircle2,
  Database,
  X,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import {
  ORDER_STATUSES,
  buildWhatsAppChatUrl,
  formatFirestoreDate,
  formatPKR,
  slugify,
} from '../data/defaults';
import {
  ContactMessage,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  ProductCollection,
  StoreSettings,
  UserProfile,
  WeightOption,
} from '../types/store';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'customers'
  | 'shipping'
  | 'settings'
  | 'messages';

export const AdminDashboard: React.FC = () => {
  const {
    user,
    isAdmin,
    authReady,
    signInWithGoogle,
    products,
    productsLoadedFromDb,
    settings,
    settingsLoadedFromDb,
    initializeStoreData,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [initializing, setInitializing] = useState(false);

  // Order filters & invoice modal
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [orderDateFilter, setOrderDateFilter] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [expandedCustomerUid, setExpandedCustomerUid] = useState<string | null>(null);

  // Product editor modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Shipping & Settings local drafts
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Live admin listeners (strictly gated on authReady && isAdmin)
  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), limit(100)),
      (snapshot) => {
        const list: Order[] = snapshot.docs.map((s) => ({
          ...(s.data() as Omit<Order, 'id'>),
          id: s.id,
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
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders'),
    );

    const unsubCustomers = onSnapshot(
      query(collection(db, 'users'), limit(100)),
      (snapshot) => {
        setCustomers(snapshot.docs.map((s) => s.data() as UserProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users'),
    );

    const unsubMessages = onSnapshot(
      query(collection(db, 'contactMessages'), limit(100)),
      (snapshot) => {
        const list: ContactMessage[] = snapshot.docs.map((s) => ({
          ...(s.data() as Omit<ContactMessage, 'id'>),
          id: s.id,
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
        setMessages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'contactMessages'),
    );

    return () => {
      unsubOrders();
      unsubCustomers();
      unsubMessages();
    };
  }, [authReady, isAdmin]);

  // Derived KPI stats
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const confirmedOrders = orders.filter((o) => o.status === 'Confirmed').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const totalSales = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const totalCustomers = customers.length;
    const totalProducts = products.length;
    const lowStockProducts = products.filter((p) => p.stockCount <= 15).length;
    return {
      totalOrders,
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      totalSales,
      totalCustomers,
      totalProducts,
      lowStockProducts,
    };
  }, [orders, customers, products]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) {
        return false;
      }
      if (orderDateFilter) {
        const iso =
          o.createdAt && typeof o.createdAt === 'object' && 'toDate' in o.createdAt
            ? o.createdAt.toDate().toISOString().slice(0, 10)
            : '';
        if (iso !== orderDateFilter) return false;
      }
      if (q) {
        const hay = `${o.orderNumber} ${o.fullName} ${o.mobile} ${o.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter, orderDateFilter]);

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#5C6B61]">
        Verifying admin access...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#EAE0CE] rounded-2xl p-8 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-[#8B5E3C] mx-auto" />
          <h1 className="font-display text-3xl font-bold text-[#1D2B22]">
            Protected Admin Dashboard
          </h1>
          <p className="text-sm text-[#5C6B61] leading-relaxed">
            {user
              ? `Signed in as ${user.email}, which does not have administrator privileges. Please sign in with the verified store owner account.`
              : `Sign in with the verified store administrator Google account (${ADMIN_EMAIL}) to manage products, orders, customers, and settings.`}
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="px-6 py-3 bg-[#245B3A] text-[#FFFDF6] text-sm font-semibold rounded-lg hover:bg-[#194229] cursor-pointer"
          >
            Sign in with Admin Google Account
          </button>
        </div>
      </div>
    );
  }

  const handleInitDb = async () => {
    setInitializing(true);
    try {
      await initializeStoreData();
    } finally {
      setInitializing(false);
    }
  };

  const handleUpdateOrderStatus = async (
    order: Order,
    nextStatus: OrderStatus,
    nextPaymentStatus?: PaymentStatus,
  ) => {
    const nowIso = new Date().toISOString();
    const updatedHistory = [
      ...(order.statusHistory || []),
      {
        status: nextStatus,
        note: `Updated by admin to ${nextStatus}.`,
        updatedAt: nowIso,
      },
    ].slice(-20);

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: nextStatus,
        paymentStatus: nextPaymentStatus || order.paymentStatus,
        statusHistory: updatedHistory,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orderTracking', order.id), {
        status: nextStatus,
        statusHistory: updatedHistory,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Order ${order.orderNumber} updated to ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        businessName: settingsDraft.businessName.trim().slice(0, 150),
        brandIdentity: settingsDraft.brandIdentity.trim().slice(0, 120),
        ownerName: settingsDraft.ownerName.trim().slice(0, 120),
        phone: settingsDraft.phone.trim().slice(0, 30),
        whatsappNumber: settingsDraft.whatsappNumber.trim().slice(0, 30),
        address: settingsDraft.address.trim().slice(0, 300),
        announcementText: settingsDraft.announcementText.trim().slice(0, 200),
        heroHeadline: settingsDraft.heroHeadline.trim().slice(0, 160),
        heroSubheading: settingsDraft.heroSubheading.trim().slice(0, 320),
        heroImageUrl: settingsDraft.heroImageUrl.trim().slice(0, 500),
        logoUrl: settingsDraft.logoUrl.trim().slice(0, 500),
        aboutStory: settingsDraft.aboutStory.trim().slice(0, 2000),
        localTransportEnabled: Boolean(settingsDraft.localTransportEnabled),
        localTransportFee: Math.max(0, Number(settingsDraft.localTransportFee) || 0),
        localTransportInstructions: settingsDraft.localTransportInstructions
          .trim()
          .slice(0, 1000),
        tcsEnabled: Boolean(settingsDraft.tcsEnabled),
        tcsFee: Math.max(0, Number(settingsDraft.tcsFee) || 0),
        tcsCodAvailable: Boolean(settingsDraft.tcsCodAvailable),
        tcsTransitNotice: settingsDraft.tcsTransitNotice.trim().slice(0, 1000),
        facebookUrl: settingsDraft.facebookUrl.trim().slice(0, 300),
        instagramUrl: settingsDraft.instagramUrl.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
      showToast('Store settings saved and published live.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUploadAsset = async (file: File, folder: string): Promise<string | null> => {
    setUploadingImage(true);
    try {
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const storageRef = ref(storage, `${folder}/${safeName}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      showToast('Image uploaded to Firebase Storage.');
      return url;
    } catch {
      showToast(
        'Firebase Storage upload failed (verify Storage bucket rules). You can paste an image URL instead.',
        'error',
      );
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const openNewProduct = () => {
    setEditingProduct({
      id: '',
      name: '',
      slug: '',
      category: 'special-khoya',
      collection: 'khoya',
      shortDescription: '',
      description: '',
      ingredients: '',
      sweetenerInfo: '',
      images: [],
      weights: [
        { label: '250 Gram', grams: 250, price: 500, stock: 20 },
        { label: '500 Gram', grams: 500, price: 1000, stock: 20 },
        { label: '1 KG', grams: 1000, price: 2000, stock: 15 },
      ],
      basePricePerKg: 2000,
      stockCount: 55,
      inStock: true,
      featured: true,
      isActive: true,
      sku: `MMM-${Date.now().toString().slice(-4)}`,
      specifications: 'Origin: Mehar, Sindh',
      deliveryNotes: '',
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanSlug = slugify(editingProduct.slug || editingProduct.name);
    const productId = editingProduct.id || cleanSlug || `prod-${Date.now()}`;
    if (!/^[a-zA-Z0-9_-]+$/.test(productId)) {
      showToast('Invalid product slug/ID.', 'error');
      return;
    }

    const totalStock = editingProduct.weights.reduce(
      (s, w) => s + Math.max(0, Number(w.stock) || 0),
      0,
    );

    const payload = {
      name: editingProduct.name.trim().slice(0, 120),
      slug: cleanSlug,
      category: editingProduct.category,
      collection: editingProduct.collection,
      shortDescription: editingProduct.shortDescription.trim().slice(0, 300),
      description: editingProduct.description.trim().slice(0, 2500),
      ingredients: editingProduct.ingredients.trim().slice(0, 1000),
      sweetenerInfo: editingProduct.sweetenerInfo.trim().slice(0, 500),
      images: editingProduct.images.filter(Boolean).slice(0, 10),
      weights: editingProduct.weights.slice(0, 10).map((w) => ({
        label: w.label.trim(),
        grams: Math.max(1, Number(w.grams) || 100),
        price: Math.max(0, Number(w.price) || 0),
        stock: Math.max(0, Number(w.stock) || 0),
      })),
      basePricePerKg: Math.max(0, Number(editingProduct.basePricePerKg) || 0),
      stockCount: totalStock,
      inStock: editingProduct.inStock && totalStock > 0,
      featured: Boolean(editingProduct.featured),
      isActive: Boolean(editingProduct.isActive),
      sku: editingProduct.sku.trim().slice(0, 60),
      specifications: editingProduct.specifications.trim().slice(0, 1000),
      deliveryNotes: editingProduct.deliveryNotes.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    };

    try {
      const refDoc = doc(db, 'products', productId);
      if (editingProduct.id && productsLoadedFromDb) {
        await updateDoc(refDoc, payload);
        showToast(`${payload.name} updated in real time.`);
      } else {
        await setDoc(refDoc, { ...payload, createdAt: serverTimestamp() });
        showToast(`${payload.name} saved to catalog.`);
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await deleteDoc(doc(db, 'products', product.id));
      showToast(`${product.name} deleted.`, 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${product.id}`);
    }
  };

  const handleResolveMessage = async (msg: ContactMessage) => {
    try {
      await updateDoc(doc(db, 'contactMessages', msg.id), {
        status: msg.status === 'new' ? 'resolved' : 'new',
      });
      showToast('Inquiry status updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msg.id}`);
    }
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'settings', label: 'Website Settings', icon: Settings },
    { id: 'messages', label: `Messages (${messages.filter((m) => m.status === 'new').length})`, icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EAE0CE]">
        <div>
          <p className="text-xs font-medium text-[#8B5E3C] tracking-[0.06em]">
            Store Administration · {settings.brandIdentity}
          </p>
          <h1 className="font-display text-4xl font-bold text-[#1D2B22]">
            Admin Dashboard
          </h1>
          <p className="text-xs text-[#5C6B61] mt-1">
            Signed in as {user.email}
          </p>
        </div>

        {(!productsLoadedFromDb || !settingsLoadedFromDb) && (
          <button
            type="button"
            disabled={initializing}
            onClick={handleInitDb}
            className="px-5 py-2.5 bg-[#C9A45C] hover:bg-[#B8924A] text-[#1D2B22] text-xs font-bold rounded-lg inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            {initializing
              ? 'Initializing Firestore...'
              : 'Initialize 4 Products & Settings in Firestore'}
          </button>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 no-print">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#245B3A] text-[#FFFDF6]'
                  : 'bg-[#FAF4EA] text-[#1D2B22] hover:bg-[#F4E8D5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders', value: stats.totalOrders },
              { label: 'Pending Orders', value: stats.pendingOrders },
              { label: 'Confirmed Orders', value: stats.confirmedOrders },
              { label: 'Delivered Orders', value: stats.deliveredOrders },
              { label: 'Total Sales', value: formatPKR(stats.totalSales) },
              { label: 'Total Customers', value: stats.totalCustomers },
              { label: 'Total Products', value: stats.totalProducts },
              { label: 'Low Stock Products', value: stats.lowStockProducts },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white border border-[#EAE0CE] rounded-xl p-5"
              >
                <p className="text-xs text-[#5C6B61] font-medium">{kpi.label}</p>
                <p className="text-2xl sm:text-3xl font-bold text-[#1D2B22] mt-1.5 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#EAE0CE] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#1D2B22]">
                Recent Orders
              </h2>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-[#245B3A] hover:underline cursor-pointer"
              >
                Manage All Orders
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-sm text-[#5C6B61]">
                No orders placed yet. Orders submitted through checkout will appear here in real time.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#8B5E3C] border-b border-[#EAE0CE]">
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold">Order ID</th>
                      <th className="py-2.5 pr-4 font-semibold">Customer</th>
                      <th className="py-2.5 pr-4 font-semibold">City</th>
                      <th className="py-2.5 pr-4 font-semibold">Total</th>
                      <th className="py-2.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECE0]">
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-mono text-xs font-semibold">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 pr-4">{o.fullName}</td>
                        <td className="py-3 pr-4 text-[#5C6B61]">{o.city}</td>
                        <td className="py-3 pr-4 font-semibold tabular-nums">
                          {formatPKR(o.totalAmount)}
                        </td>
                        <td className="py-3 font-semibold text-[#245B3A]">
                          {o.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#EAE0CE] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search Order ID, name, phone, city..."
              className="border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-[#245B3A]"
            />
            <select
              value={orderStatusFilter}
              onChange={(e) =>
                setOrderStatusFilter(e.target.value as 'ALL' | OrderStatus)
              }
              className="bg-white border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-[#245B3A]"
            >
              <option value="ALL">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={orderDateFilter}
              onChange={(e) => setOrderDateFilter(e.target.value)}
              className="border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-[#245B3A]"
            />
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#EAE0CE] rounded-xl p-10 text-center text-sm text-[#5C6B61]">
              No matching orders found.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((o) => (
                <article
                  key={o.id}
                  className="bg-white border border-[#EAE0CE] rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0E7D7] pb-4">
                    <div>
                      <p className="font-mono text-base font-bold text-[#1D2B22]">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-[#5C6B61] mt-0.5">
                        {formatFirestoreDate(o.createdAt)} ·{' '}
                        {o.deliveryMethod === 'local-transport'
                          ? 'Local Transport'
                          : 'TCS Delivery'}{' '}
                        · Payment: {o.paymentStatus}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(o, e.target.value as OrderStatus)
                        }
                        aria-label={`Order status for ${o.orderNumber}`}
                        className="bg-[#FAF4EA] border border-[#DCCEB5] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#245B3A] cursor-pointer"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateOrderStatus(o, o.status, 'confirmed')
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#245B3A] text-[#245B3A] text-xs font-semibold hover:bg-[#245B3A]/5 cursor-pointer"
                      >
                        Confirm Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(o)}
                        className="px-3 py-1.5 rounded-lg border border-[#DCCEB5] text-[#1D2B22] text-xs font-medium inline-flex items-center gap-1 hover:bg-[#FAF4EA] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Invoice
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="font-semibold text-[#1D2B22]">{o.fullName}</p>
                      <p className="text-xs text-[#5C6B61] tabular-nums">
                        Phone: {o.mobile} · WhatsApp: {o.whatsapp || o.mobile}
                      </p>
                      <p className="text-xs text-[#5C6B61]">
                        {o.address}, {o.city} {o.postalCode || ''}
                      </p>
                      {o.notes && (
                        <p className="text-xs text-[#8B5E3C] pt-1">
                          Note: {o.notes}
                        </p>
                      )}
                      <a
                        href={buildWhatsAppChatUrl(
                          o.whatsapp || o.mobile,
                          `Assalam-o-Alaikum ${o.fullName}, regarding your order ${o.orderNumber} (Status: ${o.status}).`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#16734A] hover:underline pt-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Message Customer on WhatsApp
                      </a>
                    </div>

                    <div className="bg-[#FAF4EA] rounded-lg p-3.5 space-y-1.5 text-xs">
                      {o.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.name} ({item.weightLabel}) × {item.quantity}
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatPKR(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-[#E0D4BE] flex justify-between font-bold text-sm text-[#245B3A]">
                        <span>Total (incl. {formatPKR(o.shippingFee)} delivery)</span>
                        <span className="tabular-nums">{formatPKR(o.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#5C6B61]">
              {productsLoadedFromDb
                ? 'Products are synced live with Firestore.'
                : 'Showing default reference catalog. Initialize Firestore or save a product to make live edits.'}
            </p>
            <button
              type="button"
              onClick={openNewProduct}
              className="px-4 py-2.5 bg-[#245B3A] text-[#FFFDF6] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Product
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-[#EAE0CE] rounded-xl p-5 flex gap-4"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#FAF4EA] shrink-0">
                  <SafeImage
                    src={p.images[0]}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[#1D2B22] truncate">
                      {p.name}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct({
                            ...p,
                            images: [...p.images],
                            weights: p.weights.map((w) => ({ ...w })),
                          });
                          setIsProductModalOpen(true);
                        }}
                        className="p-1.5 text-[#245B3A] hover:bg-[#FAF4EA] rounded-md cursor-pointer"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#5C6B61] mt-1 tabular-nums">
                    {formatPKR(p.basePricePerKg)} / KG · Stock: {p.stockCount} ·{' '}
                    {p.isActive ? 'Active' : 'Disabled'}
                  </p>
                  <p className="text-xs text-[#8B5E3C] mt-1 truncate">
                    {p.weights.map((w) => `${w.label}: ${formatPKR(w.price)}`).join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CUSTOMERS */}
      {tab === 'customers' && (
        <div className="bg-white border border-[#EAE0CE] rounded-xl overflow-hidden">
          {customers.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#5C6B61]">
              No registered customers yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0E7D7]">
              {customers.map((c) => {
                const custOrders = orders.filter((o) => o.userId === c.uid);
                const expanded = expandedCustomerUid === c.uid;
                return (
                  <div key={c.uid} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#1D2B22]">{c.displayName}</p>
                        <p className="text-xs text-[#5C6B61]">
                          {c.email} · {c.phone || 'No phone saved'} · {c.city || 'No city saved'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCustomerUid(expanded ? null : c.uid)
                        }
                        className="text-xs font-semibold text-[#245B3A] hover:underline cursor-pointer tabular-nums"
                      >
                        {custOrders.length} Order{custOrders.length === 1 ? '' : 's'}
                      </button>
                    </div>
                    {expanded && (
                      <div className="bg-[#FAF4EA] rounded-lg p-4 text-xs space-y-2">
                        <p className="text-[#5C6B61]">
                          Address: {c.address || 'Not provided'}
                        </p>
                        {custOrders.length === 0 ? (
                          <p className="text-[#8B5E3C]">No orders placed yet.</p>
                        ) : (
                          custOrders.map((co) => (
                            <div
                              key={co.id}
                              className="flex justify-between gap-2 pt-1 border-t border-[#E6D9C5]"
                            >
                              <span className="font-mono">{co.orderNumber}</span>
                              <span>{co.status}</span>
                              <span className="font-semibold tabular-nums">
                                {formatPKR(co.totalAmount)}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. SHIPPING MANAGEMENT */}
      {tab === 'shipping' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#EAE0CE] rounded-xl p-6 sm:p-8 space-y-6 max-w-3xl"
        >
          <h2 className="font-display text-2xl font-bold text-[#1D2B22]">
            Delivery &amp; Shipping Configuration
          </h2>

          <div className="space-y-4 pb-6 border-b border-[#F0E7D7]">
            <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1D2B22] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.localTransportEnabled}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    localTransportEnabled: e.target.checked,
                  })
                }
                className="accent-[#245B3A]"
              />
              Enable Local Transport (Bus Stop Collection)
            </label>
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Local Transport Fee (PKR — 0 = FREE)
              </label>
              <input
                type="number"
                min={0}
                value={settingsDraft.localTransportFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    localTransportFee: Number(e.target.value),
                  })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Local Transport Payment &amp; Collection Instructions
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={settingsDraft.localTransportInstructions}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    localTransportInstructions: e.target.value,
                  })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1D2B22] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.tcsEnabled}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    tcsEnabled: e.target.checked,
                  })
                }
                className="accent-[#245B3A]"
              />
              Enable TCS Courier Delivery
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#1D2B22] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.tcsCodAvailable}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    tcsCodAvailable: e.target.checked,
                  })
                }
                className="accent-[#245B3A]"
              />
              Cash on Delivery (COD) Option Shown (Subject to Confirmation)
            </label>
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                TCS Delivery Fee per KG (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settingsDraft.tcsFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    tcsFee: Number(e.target.value),
                  })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                TCS Transit &amp; Freshness Notice
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={settingsDraft.tcsTransitNotice}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    tcsTransitNotice: e.target.value,
                  })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 bg-[#245B3A] text-[#FFFDF6] text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Shipping Settings'}
          </button>
        </form>
      )}

      {/* 6. WEBSITE SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#EAE0CE] rounded-xl p-6 sm:p-8 space-y-5 max-w-3xl"
        >
          <h2 className="font-display text-2xl font-bold text-[#1D2B22]">
            Website Branding &amp; Content Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Brand Identity
              </label>
              <input
                type="text"
                maxLength={120}
                value={settingsDraft.brandIdentity}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, brandIdentity: e.target.value })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Owner Name
              </label>
              <input
                type="text"
                maxLength={120}
                value={settingsDraft.ownerName}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, ownerName: e.target.value })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Display Phone Number
              </label>
              <input
                type="text"
                maxLength={30}
                value={settingsDraft.phone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                WhatsApp Number (92XXXXXXXXXX)
              </label>
              <input
                type="text"
                maxLength={30}
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              Full Business Name
            </label>
            <input
              type="text"
              maxLength={150}
              value={settingsDraft.businessName}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, businessName: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              Shop Address
            </label>
            <input
              type="text"
              maxLength={300}
              value={settingsDraft.address}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, address: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              Announcement Bar Text
            </label>
            <input
              type="text"
              maxLength={200}
              value={settingsDraft.announcementText}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              maxLength={160}
              value={settingsDraft.heroHeadline}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              Hero Subheading
            </label>
            <textarea
              rows={2}
              maxLength={320}
              value={settingsDraft.heroSubheading}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, heroSubheading: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Logo Image URL (optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={settingsDraft.logoUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })
                  }
                  placeholder="Leave blank for custom emblem"
                  className="flex-1 border border-[#DCCEB5] rounded-lg px-3 py-2 text-xs"
                />
                <label className="px-3 py-2 bg-[#FAF4EA] border border-[#DCCEB5] rounded-lg text-xs font-medium cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await handleUploadAsset(file, 'branding');
                      if (url) setSettingsDraft((d) => ({ ...d, logoUrl: url }));
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Hero Banner Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={settingsDraft.heroImageUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroImageUrl: e.target.value })
                  }
                  className="flex-1 border border-[#DCCEB5] rounded-lg px-3 py-2 text-xs"
                />
                <label className="px-3 py-2 bg-[#FAF4EA] border border-[#DCCEB5] rounded-lg text-xs font-medium cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await handleUploadAsset(file, 'banners');
                      if (url) setSettingsDraft((d) => ({ ...d, heroImageUrl: url }));
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Facebook URL
              </label>
              <input
                type="url"
                maxLength={300}
                value={settingsDraft.facebookUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })
                }
                placeholder="https://facebook.com/..."
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                maxLength={300}
                value={settingsDraft.instagramUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                }
                placeholder="https://instagram.com/..."
                className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1D2B22] mb-1">
              About Us Story
            </label>
            <textarea
              rows={4}
              maxLength={2000}
              value={settingsDraft.aboutStory}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, aboutStory: e.target.value })
              }
              className="w-full border border-[#DCCEB5] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingSettings || uploadingImage}
            className="px-6 py-2.5 bg-[#245B3A] text-[#FFFDF6] text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Website Settings'}
          </button>
        </form>
      )}

      {/* 7. MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white border border-[#EAE0CE] rounded-xl p-10 text-center text-sm text-[#5C6B61]">
              No customer messages yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="bg-white border border-[#EAE0CE] rounded-xl p-5 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#1D2B22]">{m.subject}</p>
                    <p className="text-xs text-[#5C6B61]">
                      {m.name} · {m.phone} · {formatFirestoreDate(m.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleResolveMessage(m)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                      m.status === 'resolved'
                        ? 'bg-[#EEF6F1] text-[#245B3A]'
                        : 'bg-[#FAF4EA] text-[#8B5E3C]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {m.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
                  </button>
                </div>
                <p className="text-sm text-[#3D4B42] leading-relaxed">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* PRODUCT EDITOR MODAL */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D2B22]/55 backdrop-blur-xs">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FFFDF6] border border-[#E6D9C5] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E8DEC9] pb-4">
              <h2 className="font-display text-3xl font-bold text-[#1D2B22]">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-2 text-[#5C6B61] hover:text-[#1D2B22] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                      slug: editingProduct.id
                        ? editingProduct.slug
                        : slugify(e.target.value),
                    })
                  }
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Base Price / KG (PKR)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editingProduct.basePricePerKg}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      basePricePerKg: Number(e.target.value),
                    })
                  }
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => {
                    const cat = e.target.value as ProductCategory;
                    const col: ProductCollection =
                      cat === 'sapna-mehndi' ? 'mehndi' : 'khoya';
                    setEditingProduct({
                      ...editingProduct,
                      category: cat,
                      collection: col,
                    });
                  }}
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="special-khoya">Special Khoya</option>
                  <option value="green-khoya">Special Green Khoya</option>
                  <option value="sugar-free-khoya">Sugar-Free Khoya</option>
                  <option value="sapna-mehndi">Sapna Mehndi Powder</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SKU</label>
                <input
                  type="text"
                  value={editingProduct.sku}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sku: e.target.value })
                  }
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Short Description</label>
              <input
                type="text"
                maxLength={300}
                value={editingProduct.shortDescription}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    shortDescription: e.target.value,
                  })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Full Description</label>
              <textarea
                rows={3}
                maxLength={2500}
                value={editingProduct.description}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, description: e.target.value })
                }
                className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Ingredients (Editable)
                </label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={editingProduct.ingredients}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, ingredients: e.target.value })
                  }
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Sweetener Info (for Sugar-Free)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={editingProduct.sweetenerInfo}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sweetenerInfo: e.target.value })
                  }
                  className="w-full border border-[#DCCEB5] rounded-lg px-3 py-2 text-xs bg-white"
                />
              </div>
            </div>

            {/* Product Images Upload / URLs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">Product Images</label>
                <label className="px-3 py-1.5 bg-[#FAF4EA] border border-[#DCCEB5] rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingImage ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await handleUploadAsset(file, 'products');
                      if (url) {
                        setEditingProduct((prev) =>
                          prev ? { ...prev, images: [...prev.images, url] } : prev,
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <div className="space-y-2">
                {editingProduct.images.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => {
                        const next = [...editingProduct.images];
                        next[idx] = e.target.value;
                        setEditingProduct({ ...editingProduct, images: next });
                      }}
                      className="flex-1 border border-[#DCCEB5] rounded-lg px-3 py-1.5 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          images: editingProduct.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      ...editingProduct,
                      images: [...editingProduct.images, ''],
                    })
                  }
                  className="text-xs font-semibold text-[#245B3A] hover:underline cursor-pointer"
                >
                  + Add Image URL Slot
                </button>
              </div>
            </div>

            {/* Weight Options */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">Weight Options, Prices &amp; Stock</label>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      ...editingProduct,
                      weights: [
                        ...editingProduct.weights,
                        { label: '1 KG', grams: 1000, price: 2000, stock: 10 },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-[#245B3A] hover:underline cursor-pointer"
                >
                  + Add Weight
                </button>
              </div>
              <div className="space-y-2">
                {editingProduct.weights.map((w: WeightOption, idx: number) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      placeholder="Label"
                      value={w.label}
                      onChange={(e) => {
                        const next = [...editingProduct.weights];
                        next[idx] = { ...w, label: e.target.value };
                        setEditingProduct({ ...editingProduct, weights: next });
                      }}
                      className="col-span-4 border border-[#DCCEB5] rounded-lg px-2.5 py-1.5 text-xs bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Grams"
                      value={w.grams}
                      onChange={(e) => {
                        const next = [...editingProduct.weights];
                        next[idx] = { ...w, grams: Number(e.target.value) };
                        setEditingProduct({ ...editingProduct, weights: next });
                      }}
                      className="col-span-2 border border-[#DCCEB5] rounded-lg px-2 py-1.5 text-xs bg-white tabular-nums"
                    />
                    <input
                      type="number"
                      placeholder="PKR"
                      value={w.price}
                      onChange={(e) => {
                        const next = [...editingProduct.weights];
                        next[idx] = { ...w, price: Number(e.target.value) };
                        setEditingProduct({ ...editingProduct, weights: next });
                      }}
                      className="col-span-3 border border-[#DCCEB5] rounded-lg px-2 py-1.5 text-xs bg-white tabular-nums"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={w.stock}
                      onChange={(e) => {
                        const next = [...editingProduct.weights];
                        next[idx] = { ...w, stock: Number(e.target.value) };
                        setEditingProduct({ ...editingProduct, weights: next });
                      }}
                      className="col-span-2 border border-[#DCCEB5] rounded-lg px-2 py-1.5 text-xs bg-white tabular-nums"
                    />
                    <button
                      type="button"
                      disabled={editingProduct.weights.length <= 1}
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          weights: editingProduct.weights.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 text-red-700 disabled:opacity-30 cursor-pointer flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-semibold">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.inStock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                  }
                  className="accent-[#245B3A]"
                />
                In Stock
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.featured}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, featured: e.target.checked })
                  }
                  className="accent-[#245B3A]"
                />
                Featured on Home
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isActive}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                  }
                  className="accent-[#245B3A]"
                />
                Visible in Store
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#E8DEC9]">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 border border-[#DCCEB5] rounded-lg text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#245B3A] text-[#FFFDF6] text-sm font-semibold rounded-lg cursor-pointer"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* INVOICE PRINT MODAL */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D2B22]/55">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 space-y-6 border border-[#E6D9C5]">
            <div className="flex items-start justify-between border-b border-[#EAE0CE] pb-4">
              <div className="flex items-center gap-3">
                <BrandLogo logoUrl={settings.logoUrl} size={40} />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#245B3A]">
                    {settings.brandIdentity}
                  </h2>
                  <p className="text-xs text-[#5C6B61]">{settings.address}</p>
                  <p className="text-xs text-[#5C6B61] tabular-nums">{settings.phone}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="no-print p-2 text-[#5C6B61] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#1D2B22]">Bill / Ship To:</p>
                <p>{invoiceOrder.fullName}</p>
                <p className="tabular-nums">{invoiceOrder.mobile}</p>
                <p>
                  {invoiceOrder.address}, {invoiceOrder.city}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-sm">{invoiceOrder.orderNumber}</p>
                <p>{formatFirestoreDate(invoiceOrder.createdAt)}</p>
                <p>Status: {invoiceOrder.status}</p>
                <p>
                  {invoiceOrder.deliveryMethod === 'local-transport'
                    ? 'Local Transport'
                    : 'TCS Delivery'}
                </p>
              </div>
            </div>

            <table className="w-full text-xs text-left border-t border-b border-[#EAE0CE]">
              <thead>
                <tr className="text-[#8B5E3C]">
                  <th className="py-2">Product</th>
                  <th className="py-2">Weight</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4ECE0]">
                {invoiceOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2">{item.name}</td>
                    <td className="py-2">{item.weightLabel}</td>
                    <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-2 text-right tabular-nums font-semibold">
                      {formatPKR(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1 text-xs text-right">
              <p>Subtotal: {formatPKR(invoiceOrder.subtotal)}</p>
              <p>Delivery: {formatPKR(invoiceOrder.shippingFee)}</p>
              <p className="text-base font-bold text-[#245B3A] tabular-nums">
                Grand Total: {formatPKR(invoiceOrder.totalAmount)}
              </p>
            </div>

            <div className="no-print flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="px-4 py-2 border border-[#DCCEB5] rounded-lg text-xs cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-[#245B3A] text-[#FFFDF6] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
