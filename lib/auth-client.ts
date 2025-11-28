'use client';

import Cookies from 'js-cookie';

const JWT_SECRET = 'your-secret-key-change-in-production'; // Should match server

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  slug: string;
  createdAt: string;
}

// Client-side user storage
function loadUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('app_users');
  return stored ? JSON.parse(stored) : [];
}

function saveUsers(usersData: User[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('app_users', JSON.stringify(usersData));
}

// Simple password hashing for client-side (in production, use server-side bcrypt)
async function hashPasswordSimple(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string): Promise<string> {
  // Generate a salt and hash the password
  const salt = Math.random().toString(36).substring(2, 15);
  const hash = await hashPasswordSimple(password, salt);
  return `${salt}:${hash}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const passwordHash = await hashPasswordSimple(password, salt);
  return passwordHash === hash;
}

export function generateToken(userId: string): string {
  // Simple token generation (in production, use proper JWT)
  return btoa(JSON.stringify({ userId, timestamp: Date.now() }));
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    const decoded = JSON.parse(atob(token));
    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

function generateSlug(email: string, userId: string): string {
  // Generate a slug from email (before @) or use a short ID
  const emailPart = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  const shortId = userId.slice(-6);
  return `${emailPart}-${shortId}`;
}

export async function createUser(email: string, password: string): Promise<User> {
  const usersData = loadUsers();
  
  if (usersData.find(u => u.email === email)) {
    throw new Error('User already exists');
  }

  const passwordHash = await hashPassword(password);
  const userId = Date.now().toString();
  const slug = generateSlug(email, userId);
  
  const user: User = {
    id: userId,
    email,
    passwordHash,
    slug,
    createdAt: new Date().toISOString(),
  };

  usersData.push(user);
  saveUsers(usersData);
  return user;
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const usersData = loadUsers();
  const user = usersData.find(u => u.email === email);
  
  if (!user) return null;
  
  const isValid = await verifyPassword(password, user.passwordHash);
  return isValid ? user : null;
}

export function getCurrentUser(): User | null {
  const token = Cookies.get('auth_token');
  if (!token) return null;
  
  const decoded = verifyToken(token);
  if (!decoded) return null;
  
  const usersData = loadUsers();
  const user = usersData.find(u => u.id === decoded.userId);
  
  // Ensure user has a slug (for existing users)
  if (user && !user.slug) {
    user.slug = generateSlug(user.email, user.id);
    saveUsers(usersData);
  }
  
  return user || null;
}

export function getUserBySlug(slug: string): User | null {
  const usersData = loadUsers();
  const user = usersData.find(u => u.slug === slug);
  
  // If user doesn't have a slug yet (old users), generate one
  if (!user && usersData.length > 0) {
    // Try to find by ID if slug matches an ID pattern
    const userById = usersData.find(u => u.id === slug);
    if (userById && !userById.slug) {
      userById.slug = generateSlug(userById.email, userById.id);
      saveUsers(usersData);
      return userById;
    }
  }
  
  return user || null;
}

export function setAuthToken(token: string) {
  Cookies.set('auth_token', token, { expires: 30 });
}

export function clearAuthToken() {
  Cookies.remove('auth_token');
}

export async function deleteUser(userId: string): Promise<boolean> {
  const usersData = loadUsers();
  const filtered = usersData.filter(u => u.id !== userId);
  saveUsers(filtered);
  clearAuthToken();
  return filtered.length < usersData.length;
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<boolean> {
  const usersData = loadUsers();
  const user = usersData.find(u => u.id === userId);
  
  if (!user) return false;
  
  user.passwordHash = await hashPassword(newPassword);
  saveUsers(usersData);
  return true;
}

