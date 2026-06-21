'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, ArrowUpDown, Scale, ShoppingCart, ShieldCheck, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';

export default function ProductsPage() {
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { addToCompare, compareItems, removeFromCompare } = useCompare();

  const getCartItemQty = (productId: string) => {
    const item = cartItems.find((ci) => ci.product.id === productId);
    return item ? item.quantity : 0;
  };

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSort, setActiveSort] = useState('newest');

  const categories = ['All', 'RO Purifiers', 'UV Purifiers', 'UF Purifiers', 'Commercial Purifiers'];

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (activeCategory !== 'All') queryParams.append('category', activeCategory);
        if (search) queryParams.append('search', search);
        if (activeSort === 'price-asc') queryParams.append('sort', 'price-asc');
        if (activeSort === 'price-desc') queryParams.append('sort', 'price-desc');

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products);
        }
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    }
    const debounceTimer = setTimeout(loadProducts, 300);
    return () => clearTimeout(debounceTimer);
  }, [activeCategory, search, activeSort]);

  const isInCompare = (id: string) => {
    return !!compareItems.find((item) => item.id === id);
  };

  const handleCompareClick = (prod: any) => {
    if (isInCompare(prod.id)) {
      removeFromCompare(prod.id);
    } else {
      addToCompare({
        id: prod.id,
        name: prod.name,
        price: prod.price,
        category: prod.category,
        features: prod.features,
        specifications: prod.specifications,
        images: prod.images
      });
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 dark:text-white">
          Our Purification Systems
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Find the perfect system tailored to your input water source. Compare models and get a direct quote on WhatsApp.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-4 rounded-2xl flex flex-col md:flex-row items-center gap-4 shadow-sm">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search purifiers..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
          />
        </div>

        {/* Categories Scroller */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:flex-1 py-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-250 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350 border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sorting dropdown */}
        <div className="relative w-full md:w-48 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-450 shrink-0" />
          <select
            value={activeSort}
            onChange={(e) => setActiveSort(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-3xl h-[450px] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-3xl p-8">
          <div className="text-slate-300 dark:text-slate-700 text-5xl mb-4">🚰</div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No purifiers found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-2">
            Try adjusting your search filters or browse other category tabs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((prod) => (
            <div 
              key={prod.id} 
              className="bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-300 flex flex-col group"
            >
              {/* Product Image Panel */}
              <div className="h-60 relative overflow-hidden bg-slate-50 dark:bg-slate-900 flex items-center justify-center border-b border-slate-100 dark:border-slate-900">
                {prod.images && prod.images.length > 0 && prod.images[0] !== '/placeholder-purifier.jpg' ? (
                  <img 
                    src={prod.images[0]} 
                    alt={prod.name} 
                    className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" 
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-slate-350 dark:text-slate-650 text-4xl">🚰</span>
                    <span className="text-slate-400 dark:text-slate-600 text-[10px] font-semibold uppercase tracking-widest">
                      {prod.category}
                    </span>
                  </div>
                )}
                
                <div className="absolute top-4 right-4 px-2.5 py-1 bg-sky-500 text-white text-[10px] font-bold rounded-full">
                  {prod.specifications.warranty || `${prod.warrantyMonths}m Warranty`}
                </div>
              </div>

              {/* Product details */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white hover:text-sky-500 transition-colors">
                    <Link href={`/products/${prod.id}`}>{prod.name}</Link>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-450 mt-2 line-clamp-2 leading-relaxed">
                    {prod.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-slate-100 dark:border-slate-900 pt-4">
                    {prod.features.slice(0, 3).map((feat: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 dark:text-slate-550 uppercase font-semibold">Price</span>
                    <span className="text-xl font-black text-slate-800 dark:text-white">
                      ₹{prod.price.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCompareClick(prod)}
                      className={`p-2 border rounded-xl transition-all cursor-pointer ${
                        isInCompare(prod.id)
                          ? 'border-sky-500 bg-sky-50 text-sky-500 dark:bg-sky-950/20'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400'
                      }`}
                      title="Compare specs"
                    >
                      <Scale className="h-4.5 w-4.5" />
                    </button>
                    
                    {getCartItemQty(prod.id) > 0 ? (
                      <div className="flex items-center gap-1 bg-sky-50 dark:bg-sky-955/20 border border-sky-100 dark:border-sky-900 rounded-xl px-1 py-0.5 shadow-sm">
                        <button
                          onClick={() => updateQuantity(prod.id, getCartItemQty(prod.id) - 1)}
                          className="px-2 py-1 text-sky-650 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-950/50 rounded-lg transition-colors font-bold text-xs cursor-pointer select-none"
                        >
                          -
                        </button>
                        <span className="text-xs font-black text-sky-600 dark:text-sky-400 min-w-5 text-center">
                          {getCartItemQty(prod.id)}
                        </span>
                        <button
                          onClick={() => updateQuantity(prod.id, getCartItemQty(prod.id) + 1)}
                          className="px-2 py-1 text-sky-650 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-950/50 rounded-lg transition-colors font-bold text-xs cursor-pointer select-none"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart({
                          id: prod.id,
                          name: prod.name,
                          price: prod.price,
                          category: prod.category,
                          images: prod.images
                        }, 1)}
                        className="px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95"
                      >
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
