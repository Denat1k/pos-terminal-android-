import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { getSupabaseConfig } from '@/lib/env';
import { toUserMessage } from '@/lib/errors';

const { url: supabaseUrl, key: supabaseAnonKey } = getSupabaseConfig();

const isWebBrowser =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  typeof window.localStorage?.getItem === 'function';

const ssrMemory = new Map<string, string>();

function getBrowserStorage(): Storage | null {
  if (!isWebBrowser) return null;
  return window.localStorage;
}

const authStorage = {
  getItem: (key: string) => {
    if (Platform.OS !== 'web') {
      return SecureStore.getItemAsync(key);
    }
    const ls = getBrowserStorage();
    if (ls) return Promise.resolve(ls.getItem(key));
    return Promise.resolve(ssrMemory.get(key) ?? null);
  },
  setItem: (key: string, value: string) => {
    if (Platform.OS !== 'web') {
      return SecureStore.setItemAsync(key, value);
    }
    const ls = getBrowserStorage();
    if (ls) {
      ls.setItem(key, value);
      return Promise.resolve();
    }
    ssrMemory.set(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    if (Platform.OS !== 'web') {
      return SecureStore.deleteItemAsync(key);
    }
    const ls = getBrowserStorage();
    if (ls) {
      ls.removeItem(key);
      return Promise.resolve();
    }
    ssrMemory.delete(key);
    return Promise.resolve();
  },
};

async function fetchWithFriendlyErrors(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    throw new Error(toUserMessage(error));
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    fetch: fetchWithFriendlyErrors,
  },
});

export const isSupabaseConfigured = Boolean(supabaseUrl) && Boolean(supabaseAnonKey);
