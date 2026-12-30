import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps {
  mode: 'all' | 'khoya' | 'mehndi';
  initialQuery?: string;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  mode,
  initialQuery = '',
}) => {
  const { products, productsLoading, navigate } = useStore();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [showFilters, setShowFilters] = useState(false);

  const meta =
    mode === 'khoya'
      ? {
          title: 'Khoya Collection',
          subtitle: 'Traditional Mehar Special, Green Khoya & Sugar-Free Khoya.',
        }
      : mode === 'mehndi'
        ? {
            title: 'Sapna Mehndi',
            subtitle: 'Finely sifted traditional mehndi leaf powder.',
          }
        : {
            title: 'All Products',
            subtitle: 'Browse authentic Mehar Khoya & Special New Sapna Mehndi.',
          };

  const filtered = useMemo(() => {
    const active = products.filter((p) => p.isActive !== false);
    const byCollection =
      mode === 'khoya'
        ? active.filter((p) => p.collection === 'khoya')
        : mode === 'mehndi'
          ? active.filter((p) => p.collection === 'mehndi')
          : active;

    const term = searchQuery.trim().toLowerCase();
    const byQuery = byCollection.filter((p) => {
      if (p.basePricePerKg > maxPrice) return false;
      if (!term) return true;
      return (
        p.name.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      );
    });

    const sorted = [...byQuery];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.basePricePerKg - b.basePricePerKg);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.basePricePerKg - a.basePricePerKg);
    }
    return sorted;
  }, [products, mode, searchQuery, sortBy, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-5">
      {/* Luxury Heritage Page Header */}
      <div className="bg-gradient-to-r from-[#FFFEFA] via-[#FDF6E7] to-[#FAF0DA] border border-[#E5D3AD] rounded-3xl px-4 py-4 sm:px-7 sm:py-6 flex flex-wrap items-center justify-between gap-3 shadow-[0_6px_20px_rgba(36,91,58,0.05)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="w-9 h-9 rounded-full bg-white border border-[#E5D3AD] flex items-center justify-center text-[#1B4A2E] hover:bg-[#FAF1DC] cursor-pointer shrink-0"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4A2E] leading-tight">
              {meta.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#6F522B]">
              {meta.subtitle}
            </p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5D3AD] text-xs font-bold text-[#1B4A2E] tabular-nums whitespace-nowrap">
          {filtered.length} product{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Emerald & Gold Segmented Category Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FAF1DC] border border-[#E5D3AD] rounded-full w-full sm:w-auto sm:min-w-[300px]">
          {[
            { label: 'All', active: mode === 'all', target: { page: 'shop' } as const },
            { label: 'Khoya', active: mode === 'khoya', target: { page: 'khoya' } as const },
            { label: 'Mehndi', active: mode === 'mehndi', target: { page: 'mehndi' } as const },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => navigate(tab.target)}
              className={`py-2 px-4 text-xs sm:text-sm font-bold rounded-full transition-all whitespace-nowrap cursor-pointer ${
                tab.active
                  ? 'bg-gradient-to-b from-[#1D7E38] to-[#115923] text-white shadow-sm'
                  : 'text-[#3A2210] hover:text-[#1B4A2E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + Filter + Sort Toolbar */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 sm:justify-end">
          <div className="relative flex-1 min-w-[160px] sm:max-w-xs">
            <Search className="w-4 h-4 text-[#856F52] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E5D3AD] rounded-full text-sm text-[#20251F] focus:outline-none focus:border-[#1B7B32]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="px-4 py-2.5 bg-white border border-[#E5D3AD] rounded-full text-xs font-bold text-[#1B4A2E] inline-flex items-center gap-1.5 hover:border-[#1B7B32] cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1B7B32]" />
            Filter
          </button>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
            }
            aria-label="Sort products"
            className="bg-white border border-[#E5D3AD] rounded-full px-4 py-2.5 text-xs font-bold text-[#1B4A2E] focus:outline-none focus:border-[#1B7B32] cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Low to High</option>
            <option value="price-desc">High to Low</option>
          </select>
        </div>
      </div>

      {/* Expandable Price Filter */}
      {showFilters && (
        <div className="p-4 rounded-2xl bg-[#FCE7EF]/45 border border-[#F2D5E0] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-[200px]">
            <label className="text-xs font-semibold text-[#20251F] flex justify-between">
              <span>Max Price per KG</span>
              <span className="text-[#D4145A] tabular-nums">
                Rs. {maxPrice.toLocaleString('en-PK')}
              </span>
            </label>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#D4145A]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setMaxPrice(5000);
              setSearchQuery('');
            }}
            className="px-4 py-1.5 rounded-full bg-white text-[#D4145A] text-xs font-semibold border border-[#F2D5E0] cursor-pointer"
          >
            Reset
          </button>
        </div>
      )}

      {/* 2-Column Mobile / 4-Column Desktop Grid */}
      {productsLoading ? (
        <div className="py-16 text-center text-sm text-[#5C6B61]">
          Loading products...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-14 text-center bg-white border border-[#EFE4D8] rounded-2xl space-y-3">
          <p className="font-display text-2xl font-bold text-[#20251F]">
            No matching products found
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setMaxPrice(5000);
              navigate({ page: 'shop' });
            }}
            className="px-6 py-2 bg-[#D4145A] text-white text-xs font-semibold rounded-full cursor-pointer"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
