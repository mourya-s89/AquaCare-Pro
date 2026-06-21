'use client';

import React, { useState } from 'react';
import { useCompare } from '@/context/CompareContext';
import { useCart } from '@/context/CartContext';
import { X, ArrowRight, ShieldCheck, Scale, Check, ShoppingCart } from 'lucide-react';
import Image from 'next/image';

export default function CompareDrawer() {
  const { compareItems, removeFromCompare, clearCompare, isDrawerOpen, setIsDrawerOpen } = useCompare();
  const { addToCart } = useCart();
  const [showModal, setShowModal] = useState(false);

  if (compareItems.length === 0 || !isDrawerOpen) return null;

  const handleOpenComparison = () => {
    setShowModal(true);
  };

  // Compile unique keys of specifications to compare
  const specKeys = [
    { label: 'Price', key: 'price', isFormat: (val: number) => `₹${val.toLocaleString()}` },
    { label: 'Technology', key: 'technology' },
    { label: 'Purification Stages', key: 'stages' },
    { label: 'Storage Capacity', key: 'capacity' },
    { label: 'Warranty Duration', key: 'warranty' },
    { label: 'Dimensions', key: 'dimensions' },
    { label: 'Weight', key: 'weight' },
    { label: 'Water Source compatibility', key: 'sourceWater' },
    { label: 'Flow Rate Capacity', key: 'flowRate' },
  ];

  return (
    <>
      {/* Floating Bottom Drawer */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 border-t border-sky-100 dark:border-slate-800 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md px-4 py-4 sm:px-6 transition-transform duration-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Product Comparison</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Compare up to 3 water purifiers side-by-side</p>
            </div>
          </div>

          {/* Product Items List */}
          <div className="flex items-center gap-3 overflow-x-auto py-1 max-w-full">
            {compareItems.map((item) => (
              <div 
                key={item.id}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs shadow-sm group relative"
              >
                <div className="w-8 h-8 rounded-lg relative overflow-hidden bg-slate-50 border border-slate-100 dark:border-slate-900 shrink-0 flex items-center justify-center">
                  {item.images && item.images.length > 0 && item.images[0] !== '/placeholder-purifier.jpg' ? (
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-sky-50 dark:bg-sky-950/20 flex items-center justify-center font-bold text-[9px] text-sky-500">
                      AC
                    </div>
                  )}
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">{item.name}</span>
                <button
                  onClick={() => removeFromCompare(item.id)}
                  className="p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Remove from compare"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            
            {compareItems.length < 3 && (
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-[10px] text-slate-400 font-medium">
                + Add {3 - compareItems.length} more
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearCompare}
              className="px-4 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
            >
              Clear All
            </button>
            
            <button
              onClick={handleOpenComparison}
              disabled={compareItems.length < 2}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer ${
                compareItems.length >= 2 
                  ? 'bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 shadow-sky-500/10'
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              Compare Specs
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              aria-label="Close drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Detail Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-sky-500" />
                <h3 className="font-bold text-lg text-slate-800 dark:text-white">Specs Comparison</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                aria-label="Close Comparison"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Comparison Table */}
            <div className="flex-1 overflow-y-auto p-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider w-1/4">Specs</th>
                    {compareItems.map((item) => (
                      <th key={item.id} className="py-4 px-4 w-1/4">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-slate-800 dark:text-white text-base">{item.name}</span>
                          <span className="text-xs text-sky-600 dark:text-sky-400 font-semibold px-2 py-0.5 bg-sky-50 dark:bg-sky-950/30 rounded-full w-fit">
                            {item.category}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {specKeys.map((spec) => (
                    <tr key={spec.label} className="hover:bg-slate-50/40 dark:hover:bg-slate-850/10">
                      <td className="py-3.5 text-sm font-semibold text-slate-500 dark:text-slate-400">{spec.label}</td>
                      {compareItems.map((item) => {
                        let val: any = '';
                        if (spec.key === 'price') {
                          val = spec.isFormat ? spec.isFormat(item.price) : item.price;
                        } else {
                          val = item.specifications[spec.key] || 'N/A';
                        }
                        return (
                          <td key={item.id} className="py-3.5 px-4 text-sm text-slate-800 dark:text-slate-200 font-medium">
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  
                  {/* Features Bullet List Comparison */}
                  <tr className="align-top hover:bg-slate-50/40 dark:hover:bg-slate-850/10">
                    <td className="py-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Key Features</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-4 px-4">
                        <ul className="space-y-1.5">
                          {item.features.slice(0, 4).map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-350">
                              <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Actions comparison */}
                  <tr className="align-middle border-t border-slate-200 dark:border-slate-800">
                    <td className="py-6"></td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-6 px-4">
                        <button
                          onClick={() => {
                            addToCart({
                              id: item.id,
                              name: item.name,
                              price: item.price,
                              category: item.category,
                              images: item.images
                            }, 1);
                            setShowModal(false);
                          }}
                          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 transition-all cursor-pointer shadow-md shadow-sky-500/10"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
