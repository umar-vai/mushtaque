import { createAuthClient } from 'better-auth/react';
import { expoClient } from '@better-auth/expo/client';
import * as SecureStore from 'expo-secure-store';
import { API_BASE } from './api';

/**
 * Native auth client: Google sign-in opens the system browser and returns via the `drmushtaque://` scheme;
 * the session cookie is kept in the OS keystore (SecureStore), never in AsyncStorage.
 */
export const authClient = createAuthClient({
  baseURL: `${API_BASE}/api/auth`,
  plugins: [expoClient({ scheme: 'drmushtaque', storagePrefix: 'drmushtaque', storage: SecureStore })],
});

/** Headers for our own signed-in API calls (/api/me, /api/admin). */
export async function authHeaders(): Promise<Record<string, string>> {
  const cookie = await authClient.getCookie();
  return cookie ? { cookie } : {};
}
export const authCredentials: RequestCredentials = 'omit';
