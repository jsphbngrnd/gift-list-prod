'use client';

import { GiftItem } from '@/types/gift';

// Store gift lists per user ID
export function getUserGiftList(userId: string): GiftItem[] {
  if (typeof window === 'undefined') return [];
  const key = `giftList_${userId}`;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : [];
}

export function saveUserGiftList(userId: string, items: GiftItem[]): void {
  if (typeof window === 'undefined') return;
  const key = `giftList_${userId}`;
  localStorage.setItem(key, JSON.stringify(items));
}

// For backward compatibility, migrate old giftList to user-specific storage
export function migrateGiftList(userId: string): void {
  if (typeof window === 'undefined') return;
  const oldList = localStorage.getItem('giftList');
  if (oldList) {
    try {
      const items = JSON.parse(oldList);
      saveUserGiftList(userId, items);
      // Keep old list for now, can remove later
    } catch (e) {
      console.error('Error migrating gift list:', e);
    }
  }
}

