'use client';

import { useState, useEffect } from 'react';
import { GiftItem } from '@/types/gift';
import Link from 'next/link';
import { getCurrentUser, clearAuthToken, deleteUser } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { getUserGiftList, saveUserGiftList, migrateGiftList } from '@/lib/gift-storage';

export default function GiftListAdmin() {
  const [items, setItems] = useState<GiftItem[]>([]);
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [price, setPrice] = useState('');
  const [picture, setPicture] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [user, setUser] = useState(getCurrentUser());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const router = useRouter();

  const [isLoaded, setIsLoaded] = useState(false);
  const [shareableLink, setShareableLink] = useState('');
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  // Load items from localStorage on mount
  useEffect(() => {
    if (user) {
      // Migrate old list if it exists
      migrateGiftList(user.id);
      
      // Load user-specific list
      const userItems = getUserGiftList(user.id);
      setItems(userItems);
      
      // Set shareable link (ensure slug exists)
      if (user.slug) {
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        setShareableLink(`${baseUrl}/list/${user.slug}`);
      }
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
    setIsLoaded(true);
  }, [user]);

  // Update shareable link when user slug becomes available
  useEffect(() => {
    if (user?.slug) {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      setShareableLink(`${baseUrl}/list/${user.slug}`);
    }
  }, [user?.slug]);

  // Save items to localStorage whenever items change (but only after initial load)
  useEffect(() => {
    if (isLoaded && user) {
      saveUserGiftList(user.id, items);
    } else if (isLoaded && !user) {
      // Fallback for backward compatibility
      localStorage.setItem('giftList', JSON.stringify(items));
    }
  }, [items, isLoaded, user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showDeleteConfirm && !target.closest('.user-menu')) {
        setShowDeleteConfirm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDeleteConfirm]);

  const handleScrape = async () => {
    if (!link.trim()) {
      alert('Please enter a link first');
      return;
    }

    setIsScraping(true);
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: link }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.name) setName(data.name);
        if (data.price) setPrice(data.price);
        if (data.picture) setPicture(data.picture);
      } else {
        console.error('Scraping failed:', data.error);
      }
    } catch (error) {
      console.error('Scraping error:', error);
    } finally {
      setIsScraping(false);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !link.trim()) {
      alert('Name and link are required!');
      return;
    }

    // Format price to € if it's a number
    let formattedPrice = price.trim();
    if (formattedPrice && !formattedPrice.startsWith('€')) {
      const numPrice = parseFloat(formattedPrice.replace(/[€,\s]/g, ''));
      if (!isNaN(numPrice)) {
        formattedPrice = `€${numPrice.toFixed(2).replace(/\.00$/, '')}`;
      }
    }

    const newItem: GiftItem = {
      id: Date.now().toString(),
      name: name.trim(),
      link: link.trim(),
      price: formattedPrice || undefined,
      picture: picture.trim() || undefined,
      isClaimed: false,
    };

    setItems([...items, newItem]);
    setName('');
    setLink('');
    setPrice('');
    setPicture('');
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all claimed items?')) {
      const updatedItems = items.map(item => ({ ...item, isClaimed: false }));
      setItems(updatedItems);
      if (user) {
        saveUserGiftList(user.id, updatedItems);
      } else {
        localStorage.setItem('giftList', JSON.stringify(updatedItems));
      }
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const updatedItems = items.filter(item => item.id !== id);
      setItems(updatedItems);
      if (user) {
        saveUserGiftList(user.id, updatedItems);
      } else {
        localStorage.setItem('giftList', JSON.stringify(updatedItems));
      }
    }
  };

  const handleResetItem = (id: string) => {
    const updatedItems = items.map(item => 
      item.id === id ? { ...item, isClaimed: false } : item
    );
    setItems(updatedItems);
    if (user) {
      saveUserGiftList(user.id, updatedItems);
    } else {
      localStorage.setItem('giftList', JSON.stringify(updatedItems));
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    router.push('/login');
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      await deleteUser(user.id);
      localStorage.removeItem('giftList');
      clearAuthToken();
      router.push('/signup');
    }
  };

  const claimedCount = items.filter(item => item.isClaimed).length;

  return (
    <>
      {/* Toast Notification */}
      {showCopiedToast && (
        <div className="fixed bottom-8 right-8 bg-gray-900 text-white px-6 py-4 rounded-lg shadow-xl z-50 flex items-center gap-3 transition-all duration-300 ease-in-out">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-medium">Link copied!</span>
        </div>
      )}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 text-gray-900">
            Admin Panel
          </h1>
          <p className="text-gray-600">
            Manage your gift list
          </p>
          {shareableLink && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Share your list:</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={shareableLink}
                  readOnly
                  className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(shareableLink);
                    setShowCopiedToast(true);
                    setTimeout(() => {
                      setShowCopiedToast(false);
                    }, 1000);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
          >
            View List
          </Link>
          {user && (
            <div className="relative user-menu">
              <button
                onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
                className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {user.email}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showDeleteConfirm && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-10">
                  <div className="space-y-3">
                    <Link
                      href="/reset-password"
                      className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                      onClick={() => setShowDeleteConfirm(false)}
                    >
                      Reset Password
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                    >
                      Sign Out
                    </button>
                    <hr className="border-gray-200" />
                    <button
                      onClick={handleDeleteAccount}
                      className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-600 mb-1">Total Items</div>
          <div className="text-3xl font-bold text-gray-900">{items.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-600 mb-1">Claimed</div>
          <div className="text-3xl font-bold text-blue-600">{claimedCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-600 mb-1">Available</div>
          <div className="text-3xl font-bold text-green-600">{items.length - claimedCount}</div>
        </div>
      </div>

      {/* Add Item Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 mb-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-6 text-gray-900">Add New Gift</h2>
        <form onSubmit={handleAddItem} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Product Link <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400"
                placeholder="https://example.com/product"
                required
              />
              <button
                type="button"
                onClick={handleScrape}
                disabled={isScraping || !link.trim()}
                className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isScraping ? 'Scraping...' : 'Auto-fill'}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              Paste a product link and click "Auto-fill" to automatically extract name, price, and image
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400"
              placeholder="e.g., Wireless Headphones"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Price (€)
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400"
                placeholder="e.g., 49.99 or €49.99"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Picture URL
              </label>
              <input
                type="url"
                value={picture}
                onChange={(e) => setPicture(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-400"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-sm"
          >
            Add Gift
          </button>
        </form>
      </div>

      {/* Gift List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">
            All Items ({items.length})
          </h2>
          {claimedCount > 0 && (
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors text-sm"
            >
              Reset All Claimed
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="text-6xl mb-4">🎁</div>
            <p className="text-gray-500 text-lg">No gifts added yet. Add your first gift above!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-xl border-2 p-5 transition-all ${
                  item.isClaimed
                    ? 'border-gray-200 opacity-60'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  {item.picture && (
                    <div className="flex-shrink-0">
                      <img
                        src={item.picture}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3
                            className={`text-lg font-semibold ${
                              item.isClaimed ? 'line-through text-gray-400' : 'text-gray-900'
                            }`}
                          >
                            {item.name}
                          </h3>
                          {item.isClaimed && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                              Claimed
                            </span>
                          )}
                        </div>
                        {item.price && (
                          <p className="text-lg font-semibold text-gray-900 mb-2">
                            {item.price}
                          </p>
                        )}
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          View Product →
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.isClaimed && (
                          <button
                            onClick={() => handleResetItem(item.id)}
                            className="text-blue-500 hover:text-blue-700 text-sm px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                            title="Reset claimed status"
                          >
                            Reset
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-500 hover:text-red-700 text-sm px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
}

