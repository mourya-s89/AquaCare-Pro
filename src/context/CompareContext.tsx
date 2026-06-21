'use client';

import React, { createContext, useContext, useState } from 'react';

export interface CompareProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  features: string[];
  specifications: Record<string, string>;
  images: string[];
}

interface CompareContextType {
  compareItems: CompareProduct[];
  addToCompare: (product: CompareProduct) => boolean;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareItems, setCompareItems] = useState<CompareProduct[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const addToCompare = (product: CompareProduct) => {
    if (compareItems.find((item) => item.id === product.id)) {
      return false; // Already added
    }
    if (compareItems.length >= 3) {
      return false; // Max limit of 3 products reached
    }
    setCompareItems((prev) => [...prev, product]);
    setIsDrawerOpen(true); // Auto-open drawer when adding
    return true;
  };

  const removeFromCompare = (productId: string) => {
    setCompareItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCompare = () => {
    setCompareItems([]);
    setIsDrawerOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isDrawerOpen,
        setIsDrawerOpen,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
