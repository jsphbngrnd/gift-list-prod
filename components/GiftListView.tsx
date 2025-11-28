'use client';

import { useState, useEffect } from 'react';
import { GiftItem } from '@/types/gift';
import { getUserGiftList } from '@/lib/gift-storage';

type SortOption = 'none' | 'price-asc' | 'price-desc';

interface GiftListViewProps {
  userId?: string;
}

export default function GiftListView({ userId }: GiftListViewProps = {}) {
  const [items, setItems] = useState<GiftItem[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('none');

  // Load items from localStorage on mount
  useEffect(() => {
    if (userId) {
      // Load user-specific list
      const userItems = getUserGiftList(userId);
      setItems(userItems);
    } else {
      // Fallback to old storage for backward compatibility
      const savedItems = localStorage.getItem('giftList');
      if (savedItems) {
        try {
          const parsed = JSON.parse(savedItems);
          setItems(parsed);
        } catch (e) {
          console.error('Error parsing saved items:', e);
        }
      }
    }
  }, [userId]);

  // Listen for storage changes (for multi-tab sync)
  useEffect(() => {
    const handleStorageChange = () => {
      if (userId) {
        const userItems = getUserGiftList(userId);
        setItems(userItems);
      } else {
        const savedItems = localStorage.getItem('giftList');
        if (savedItems) {
          try {
            setItems(JSON.parse(savedItems));
          } catch (e) {
            console.error('Error parsing saved items:', e);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [userId]);

  // Sort items
  const sortedItems = [...items].sort((a, b) => {
    if (sortBy === 'none') return 0;
    
    const getPrice = (item: GiftItem): number => {
      if (!item.price) return 0;
      const priceStr = item.price.replace(/[€,\s]/g, '');
      return parseFloat(priceStr) || 0;
    };

    const priceA = getPrice(a);
    const priceB = getPrice(b);

    if (sortBy === 'price-asc') {
      return priceA - priceB;
    } else {
      return priceB - priceA;
    }
  });

  const handleToggleClaim = (id: string) => {
    const updatedItems = items.map(item => 
      item.id === id ? { ...item, isClaimed: !item.isClaimed } : item
    );
    setItems(updatedItems);
    localStorage.setItem('giftList', JSON.stringify(updatedItems));
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-3 text-gray-900">
          Gift List
        </h1>
        <div className="flex items-center justify-between">
          <p className="text-gray-600 text-lg">
            Select a gift to claim it
          </p>
          {items.length > 0 && (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
            >
              <option value="none">Sort by...</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="text-6xl mb-4">🎁</div>
          <p className="text-gray-500 text-lg">No gifts added yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedItems.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl border-2 transition-all duration-200 overflow-hidden ${
                item.isClaimed
                  ? 'border-gray-200 opacity-50'
                  : 'border-gray-200 hover:border-blue-500 hover:shadow-lg'
              }`}
            >
              {item.picture && (
                <div className="aspect-video bg-gray-100 overflow-hidden">
                  <img
                    src={item.picture}
                    alt={item.name}
                    className={`w-full h-full object-cover ${
                      item.isClaimed ? 'grayscale' : ''
                    }`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3
                    className={`text-lg font-semibold flex-1 ${
                      item.isClaimed ? 'line-through text-gray-400' : 'text-gray-900'
                    }`}
                  >
                    {item.name}
                  </h3>
                  <label className="flex-shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isClaimed}
                      onChange={() => handleToggleClaim(item.id)}
                      disabled={item.isClaimed}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </label>
                </div>
                
                {item.price && (
                  <p className="text-xl font-bold text-gray-900 mb-3">
                    {item.price}
                  </p>
                )}

                {item.isClaimed ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Claimed
                  </div>
                ) : (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
                  >
                    View Product
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

