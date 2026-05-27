import Constants from 'expo-constants';

function trim(value: string | undefined): string {
  return value?.trim() ?? '';
}

function fromExtra(): { url: string; key: string } {
  const extra = Constants.expoConfig?.extra as
    | { supabaseUrl?: string; supabaseAnonKey?: string }
    | undefined;

  return {
    url: trim(extra?.supabaseUrl),
    key: trim(extra?.supabaseAnonKey),
  };
}

export function getSupabaseConfig() {
  const fromEnv = {
    url: trim(process.env.EXPO_PUBLIC_SUPABASE_URL),
    key: trim(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  };
  const extra = fromExtra();

  const url = (fromEnv.url || extra.url).replace(/\/+$/, '');
  const key = fromEnv.key || extra.key;

  return { url, key };
}

export function getSupabaseHost(): string | null {
  try {
    return new URL(getSupabaseConfig().url).hostname;
  } catch {
    return null;
  }
}
