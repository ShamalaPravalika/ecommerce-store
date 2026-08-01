import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, ArrowUpDown, Filter, Sparkles, RefreshCw } from 'lucide-react';
import { Product, Category } from '../types';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  searchQuery: string;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onResetFilters: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

export const ProductList: React.FC<ProductListProps> = ({
  products,
  categories,
  selectedCategory,
  searchQuery,
  onQuickView,
  onAddToCart,
  onResetFilters,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(300);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory) || {
    id: 'all',
    name: 'All Products',
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Filter in stock
    if (onlyInStock) {
      list = list.filter((p) => p.stock > 0);
    }

    // Filter price
    list = list.filter((p) => p.price <= maxPrice);

    // Sorting logic
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'featured':
      default:
        list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }

    return list;
  }, [products, onlyInStock, maxPrice, sortBy]);

  return (
    <div id="product-section" className="space-y-6">
      {/* Category Banner Header */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-900/50 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Curated Marketplace
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {activeCategoryObj.name}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3 bg-slate-900/60 px-4 py-2.5 rounded-xl border border-slate-700/80">
            <div className="text-center">
              <span className="block text-xs text-slate-400">Products</span>
              <span className="text-sm font-bold text-white">{filteredProducts.length}</span>
            </div>
            <div className="h-6 w-px bg-slate-700" />
            <div className="text-center">
              <span className="block text-xs text-slate-400">Avg Rating</span>
              <span className="text-sm font-bold text-amber-400">4.8 ★</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="bg-slate-800/90 border border-slate-700 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-sm">
        {/* Controls Left */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-400" />
            <span>Filters:</span>
          </div>

          {/* In Stock Only Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer hover:text-white select-none">
            <input
              id="filter-in-stock-checkbox"
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900"
            />
            <span>In Stock Only</span>
          </label>

          {/* Max Price Slider */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
            <span>Max Price:</span>
            <input
              id="filter-max-price-slider"
              type="range"
              min="20"
              max="300"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-indigo-500 cursor-pointer"
            />
            <span className="font-bold text-white">${maxPrice}</span>
          </div>
        </div>

        {/* Sort Right */}
        <div className="flex items-center gap-2 text-xs">
          <ArrowUpDown className="w-4 h-4 text-indigo-400" />
          <span className="text-slate-400 font-medium">Sort by:</span>
          <select
            id="sort-by-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Grid of Products */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl">
          <SlidersHorizontal className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No products found</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-4">
            We couldn't find any items matching your current filters or search term. Try resetting your filters.
          </p>
          <button
            id="reset-filters-btn"
            onClick={() => {
              setOnlyInStock(false);
              setMaxPrice(300);
              onResetFilters();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-lg transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};
