'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, ArrowLeft, Star, Check, ShoppingCart, MessageSquare, 
  HelpCircle, Sparkles, Scale, Info
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';

export default function ProductDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { addToCompare, compareItems } = useCompare();

  const getCartItemQty = (productId: string) => {
    const item = cartItems.find((ci) => ci.product.id === productId);
    return item ? item.quantity : 0;
  };

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);

          // Load related products
          const relRes = await fetch('/api/products');
          if (relRes.ok) {
            const relData = await relRes.json();
            // Filter out current product and filter by same category if possible
            const filtered = relData.products
              .filter((p: any) => p.id !== id)
              .slice(0, 3);
            setRelatedProducts(filtered);
          }
        }
      } catch (err) {
        console.error('Failed to load product details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse space-y-8">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <div className="text-4xl">⚠️</div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Product not found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The requested water purifier does not exist or has been removed from the catalog.
        </p>
        <Link href="/products" className="text-sm font-semibold text-sky-500 hover:underline">
          Back to products catalog
        </Link>
      </div>
    );
  }

  const specKeys = Object.entries(product.specifications || {});

  const handleWhatsAppConsult = () => {
    const adminPhone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '916302049285').replace(/\D/g, '');
    const text = encodeURIComponent(`Hello AquaCare Pro team, I would like to consult/enquire about purchasing your model "${product.name}" priced at ₹${product.price}. Please provide detail schedules and AMC details.`);
    window.open(`https://wa.me/${adminPhone}?text=${text}`, '_blank');
  };

  const handleCompareClick = () => {
    addToCompare({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      features: product.features,
      specifications: product.specifications,
      images: product.images
    });
  };

  const mockReviews = [
    { author: 'Meera Patel', rating: 5, comment: 'Highly impressed with the TDS calibration. Tastes excellent!', date: 'May 12, 2026' },
    { author: 'Aman Saxena', rating: 4, comment: 'Sleek design, fits beautifully in my modular kitchen.', date: 'April 20, 2026' }
  ];

  return (
    <div className="pb-24 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      
      {/* Back button */}
      <div>
        <Link 
          href="/products" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-450 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products Catalog
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Side: Product Gallery & Zoom (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div 
            className="border border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50 dark:bg-slate-900 h-96 relative flex items-center justify-center overflow-hidden select-none cursor-zoom-in"
            onClick={() => setIsZoomed(!isZoomed)}
          >
            {/* Visual zoom indicator */}
            <span className="absolute top-4 left-4 text-[10px] bg-slate-900/60 text-white font-bold rounded-full px-2 py-0.5 pointer-events-none">
              {isZoomed ? 'Click to Shrink' : 'Click to Zoom'}
            </span>

            {product.images && product.images.length > 0 && product.images[activeImageIdx] !== '/placeholder-purifier.jpg' ? (
              <img 
                src={product.images[activeImageIdx]} 
                alt={product.name} 
                className={`transition-all duration-300 ${isZoomed ? 'scale-150' : 'scale-100'} w-full h-full object-contain p-6`} 
              />
            ) : (
              <div className={`transition-all duration-300 ${isZoomed ? 'scale-150' : 'scale-100'} flex flex-col items-center gap-2`}>
                <span className="text-slate-350 dark:text-slate-650 text-5xl font-black">🚰</span>
                <span className="text-[10px] text-slate-400 font-bold tracking-widest">{product.category}</span>
              </div>
            )}

            <div className="absolute top-4 right-4 px-3 py-1 bg-sky-500 text-white text-xs font-semibold rounded-full shadow-sm">
              {product.specifications.warranty || '12 Months'} Coverage
            </div>
          </div>

          {/* Miniatures list */}
          <div className="flex gap-2.5">
            {product.images && product.images.length > 0 && product.images[0] !== '/placeholder-purifier.jpg' ? (
              product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 border rounded-2xl flex items-center justify-center overflow-hidden bg-slate-55 dark:bg-slate-900/50 hover:border-sky-500 transition-all ${
                    activeImageIdx === idx 
                      ? 'border-sky-500 ring-2 ring-sky-100 dark:ring-sky-950/20' 
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain p-1.5" />
                </button>
              ))
            ) : (
              [...Array(3)].map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 border rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-900/50 hover:border-sky-500 transition-all ${
                    activeImageIdx === idx 
                      ? 'border-sky-500 ring-2 ring-sky-100 dark:ring-sky-950/20' 
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span className="text-slate-400 text-sm">🚰</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Product Details & Specs (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Header Title */}
          <div className="space-y-3">
            <span className="px-3 py-1 text-xs font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/30 rounded-full w-fit">
              {product.category}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4">
              <div className="flex gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs text-slate-400 font-medium">({mockReviews.length} client reviews)</span>
            </div>

            <div className="pt-2">
              <span className="text-2xl font-black text-slate-800 dark:text-white">
                ₹{product.price.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">Including GST & Free Installation</span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Product Overview</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Purification Benefits</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {product.features.map((feat: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <div className="p-0.5 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 rounded-full shrink-0 mt-0.5">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Specifications Sheet */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Info className="h-4 w-4 text-sky-500" />
              Technical Specifications
            </h3>
            
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
              <div className="grid grid-cols-2 bg-slate-55/50 dark:bg-slate-900/50 p-3 font-semibold border-b border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-400">
                <span>Parameter</span>
                <span>Specification Details</span>
              </div>
              
              <div className="divide-y divide-slate-100 dark:divide-slate-850">
                {specKeys.map(([key, val]: [string, any]) => (
                  <div key={key} className="grid grid-cols-2 p-3 font-medium text-slate-700 dark:text-slate-300">
                    <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <span>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Client Reviews Section */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Client Feedback</h3>
            <div className="space-y-3.5">
              {mockReviews.map((rev, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-850 p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{rev.author}</span>
                    <span className="text-slate-400">{rev.date}</span>
                  </div>
                  <div className="flex gap-0.5 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Related Products Recommendation */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-12 border-t border-slate-150 dark:border-slate-900">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Recommended Alternatives</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <div 
                key={rel.id}
                className="bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[9px] font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {rel.category}
                  </span>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white mt-3 truncate hover:text-sky-500">
                    <Link href={`/products/${rel.id}`}>{rel.name}</Link>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{rel.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-3">
                  <span className="font-black text-sm text-slate-800 dark:text-white">₹{rel.price.toLocaleString()}</span>
                  <Link 
                    href={`/products/${rel.id}`}
                    className="text-[10px] font-bold text-sky-500 hover:text-sky-600 hover:underline cursor-pointer"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sticky Bottom Actions Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] backdrop-blur-md px-6 py-4 flex items-center justify-between max-w-full">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-6">
          <div className="hidden sm:flex flex-col">
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Active Selection</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{product.name}</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={handleCompareClick}
              className="flex items-center gap-1.5 px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-350 text-xs font-bold rounded-xl cursor-pointer transition-all"
            >
              <Scale className="h-4 w-4" />
              Compare
            </button>

            <button
              onClick={handleWhatsAppConsult}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 border border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl cursor-pointer transition-all"
            >
              <MessageSquare className="h-4 w-4 fill-emerald-600 dark:fill-emerald-400 text-emerald-500 dark:text-emerald-950" />
              WhatsApp Consult
            </button>

            {getCartItemQty(product.id) > 0 ? (
              <div className="flex items-center gap-2 bg-sky-50 dark:bg-sky-955/20 border border-sky-100 dark:border-sky-900 rounded-xl px-2 py-2.5 shadow-sm min-w-[120px] justify-between">
                <button
                  onClick={() => updateQuantity(product.id, getCartItemQty(product.id) - 1)}
                  className="px-2.5 py-1 text-sky-650 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-955/50 rounded-lg transition-colors font-bold text-xs cursor-pointer select-none"
                >
                  -
                </button>
                <span className="text-xs font-black text-sky-600 dark:text-sky-400 min-w-5 text-center">
                  {getCartItemQty(product.id)}
                </span>
                <button
                  onClick={() => updateQuantity(product.id, getCartItemQty(product.id) + 1)}
                  className="px-2.5 py-1 text-sky-655 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-955/50 rounded-lg transition-colors font-bold text-xs cursor-pointer select-none"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  category: product.category,
                  images: product.images
                }, 1)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-98"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
