import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const USERS_FILE = 'users.json';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

// Simple file-based user storage (in production, use a database)
let users: User[] = [];

// Load users from file system (in production, use a database)
function loadUsers(): User[] {
  if (typeof window !== 'undefined') {
    // Client-side: use localStorage
    const stored = localStorage.getItem('app_users');
    return stored ? JSON.parse(stored) : [];
  }
  // Server-side: would read from file/database
  return users;
}

function saveUsers(usersData: User[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('app_users', JSON.stringify(usersData));
  }
  users = usersData;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export async function createUser(email: string, password: string): Promise<User> {
  const usersData = loadUsers();
  
  if (usersData.find(u => u.email === email)) {
    throw new Error('User already exists');
  }

  const passwordHash = await hashPassword(password);
  const user: User = {
    id: Date.now().toString(),
    email,
    passwordHash,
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

export async function getUserById(userId: string): Promise<User | null> {
  const usersData = loadUsers();
  return usersData.find(u => u.id === userId) || null;
}

export async function deleteUser(userId: string): Promise<boolean> {
  const usersData = loadUsers();
  const filtered = usersData.filter(u => u.id !== userId);
  saveUsers(filtered);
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

