import * as SecureStore from 'expo-secure-store';

const KEY = 'everest_local_user_id';

export async function getStoredUserId(): Promise<string | null> {
  return SecureStore.getItemAsync(KEY);
}

export async function setStoredUserId(userId: string): Promise<void> {
  await SecureStore.setItemAsync(KEY, userId);
}

export async function clearStoredUserId(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
