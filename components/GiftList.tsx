'use client';

import { useState, useEffect } from 'react';
import { GiftItem } from '@/types/gift';

export default function GiftList() {
  const [items, setItems] = useState<GiftItem[]>([]);
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [price, setPrice] = useState('');
  const [picture, setPicture] = useState('');

  // Load items from localStorage on mount
  useEffect(() => {
    const savedItems = localStorage.getItem('giftList');
    if (savedItems) {
      setItems(JSON.parse(savedItems));
    }
  }, []);

  // Save items to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('giftList', JSON.stringify(items));
  }, [items]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !link.trim()) {
      alert('Name and link are required!');
      return;
    }

    const newItem: GiftItem = {
      id: Date.now().toString(),
      name: name.trim(),
      link: link.trim(),
      price: price.trim() || undefined,
      picture: picture.trim() || undefined,
      isClaimed: false,
    };

    setItems([...items, newItem]);
    setName('');
    setLink('');
    setPrice('');
    setPicture('');
  };

  const handleToggleClaim = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, isClaimed: !item.isClaimed } : item
    ));
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all claimed items?')) {
      setItems(items.map(item => ({ ...item, isClaimed: false })));
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-center mb-2 text-red-600">
          🎁 Gift List 🎁
        </h1>
        <p className="text-center text-gray-600 mb-4">
          Add gifts to your list and let visitors claim them!
        </p>
        {items.some(item => item.isClaimed) && (
          <div className="text-center mb-4">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm transition-colors"
            >
              Reset All Claimed Items
            </button>
          </div>
        )}
      </div>

      {/* Add Item Form */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-4">Add New Gift</h2>
        <form onSubmit={handleAddItem} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="e.g., Wireless Headphones"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Link <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="https://example.com/product"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price (optional)</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="e.g., $49.99"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Picture URL (optional)</label>
              <input
                type="url"
                value={picture}
                onChange={(e) => setPicture(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Add Gift
          </button>
        </form>
      </div>

      {/* Gift List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold mb-4">
          Gift List ({items.length} {items.length === 1 ? 'item' : 'items'})
        </h2>
        {items.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-lg">No gifts added yet. Add your first gift above! 🎁</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-lg shadow-md p-6 border-2 transition-all ${
                item.isClaimed
                  ? 'border-gray-300 opacity-60'
                  : 'border-transparent hover:border-red-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 pt-1">
                  <input
                    type="checkbox"
                    checked={item.isClaimed}
                    onChange={() => handleToggleClaim(item.id)}
                    disabled={item.isClaimed}
                    className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500 cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3
                          className={`text-xl font-semibold ${
                            item.isClaimed ? 'line-through text-gray-400' : 'text-gray-900'
                          }`}
                        >
                          {item.name}
                        </h3>
                        {item.isClaimed && (
                          <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded">
                            Claimed
                          </span>
                        )}
                      </div>
                      {item.price && (
                        <p className="text-lg font-medium text-green-600 mb-2">
                          {item.price}
                        </p>
                      )}
                      {item.picture && (
                        <div className="mb-3">
                          <img
                            src={item.picture}
                            alt={item.name}
                            className="max-w-xs max-h-48 rounded-lg object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-block text-blue-600 hover:text-blue-800 underline ${
                          item.isClaimed ? 'pointer-events-none opacity-50' : ''
                        }`}
                      >
                        View Product →
                      </a>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

