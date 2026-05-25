'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

/**
 * STRATEGIC HARDENED SINGLETON (v188.0)
 * --------------------------------------------------
 * Definitive resolution for Firestore "Unexpected state (ID: ca9)".
 * Implements a strict dual-layer atomic cache to ensure Firebase 
 * services are initialized EXACTLY ONCE per browser session.
 */

interface FirebaseServices {
  app: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
}

const VAULT_KEY = '__SMD_STRATEGIC_VAULT_V188_0__';

export function initializeFirebase(): FirebaseServices {
  if (typeof window === 'undefined') {
    return { app: {} as any, firestore: {} as any, auth: {} as any };
  }

  const g = globalThis as any;

  // 1. ATOMIC GLOBAL CHECK
  // If the vault already exists, return it immediately without touching SDK constructors
  if (g[VAULT_KEY]) {
    return g[VAULT_KEY];
  }

  // 2. IDEMPOTENT APP INITIALIZATION
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  
  // 3. SERVICE ACQUISITION
  const firestore = getFirestore(app);
  const auth = getAuth(app);

  const services: FirebaseServices = { 
    app, 
    firestore, 
    auth 
  };

  // 4. IMMUTABLE VAULT LOCK
  // Lock the services into globalThis to prevent any secondary initialization attempts
  try {
    Object.defineProperty(g, VAULT_KEY, {
      value: services,
      writable: false,
      configurable: false,
      enumerable: false
    });
  } catch (e) {
    g[VAULT_KEY] = services;
  }

  return services;
}

export * from './provider';
export * from './client-provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
