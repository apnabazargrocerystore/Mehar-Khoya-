import React from 'react';
import { Bell, Heart, MapPin, Package, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, navigate } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'profile' })}
          className="p-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
          aria-label="Back to account"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#D4145A]">Saved Favorites</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#245B3A]">
            My Wishlist ({saved.length})
          </h1>
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="bg-white border border-[#EAE0CE] rounded-2xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" strokeWidth={1.7} />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#20251F]">
            No favorites saved yet
          </h2>
          <p className="text-sm text-[#5C6B61] max-w-sm mx-auto">
            Tap the heart icon on any Khoya or Sapna Mehndi product to keep it handy here.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="px-6 py-2.5 rounded-full bg-[#D4145A] text-white text-sm font-semibold cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export const AddressesPage: React.FC = () => {
  const { profile, user, navigate, signInWithGoogle } = useStore();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'profile' })}
          className="p-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
          aria-label="Back to account"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#D4145A]">Delivery Book</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#245B3A]">
            My Addresses
          </h1>
        </div>
      </div>

      {!user ? (
        <div className="bg-white border border-[#EAE0CE] rounded-2xl p-10 text-center space-y-4">
          <MapPin className="w-8 h-8 text-[#D4145A] mx-auto" />
          <p className="text-sm text-[#5C6B61]">
            Sign in with Google to save and manage your delivery address.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="px-6 py-2.5 rounded-full bg-[#D4145A] text-white text-sm font-semibold cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#EAE0CE] rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#16734A]">
                Default Shipping Address
              </p>
              <p className="font-semibold text-[#20251F]">
                {profile?.displayName || user.displayName || 'Customer'}
              </p>
              <p className="text-sm text-[#5C6B61]">
                {profile?.address || 'No street address saved yet.'}
              </p>
              <p className="text-sm text-[#5C6B61]">
                {profile?.city || 'City not set'}
                {profile?.postalCode ? ` · ${profile.postalCode}` : ''}
              </p>
              {profile?.phone && (
                <p className="text-xs text-[#8B5E3C] tabular-nums pt-1">
                  Mobile: {profile.phone}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'profile' })}
              className="px-4 py-2 rounded-full bg-[#FCE7EF] text-[#D4145A] text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Edit Address
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { navigate, settings } = useStore();

  const items = [
    {
      icon: Package,
      title: 'Nationwide Delivery & Cash Payment',
      body: `Local Transport is ${settings.localTransportFee === 0 ? 'FREE' : `${settings.localTransportFee} PKR`} (Cash on collection at bus stop) and TCS Delivery is ${settings.tcsFee} PKR/kg (Cash on Delivery, approx. 3–4 days).`,
    },
    {
      icon: Bell,
      title: 'Direct WhatsApp Order Confirmation',
      body: `After placing an order, tap "Send on WhatsApp" to share your Order ID directly with ${settings.ownerName} (${settings.phone}).`,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="p-2 rounded-full hover:bg-[#FCE7EF] text-[#20251F] cursor-pointer"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold text-[#D4145A]">Store Updates</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#245B3A]">
            Notifications
          </h1>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white border border-[#EAE0CE] rounded-2xl p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-[#FCE7EF] text-[#D4145A] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[#20251F]">
                  {item.title}
                </h2>
                <p className="text-xs text-[#5C6B61] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
