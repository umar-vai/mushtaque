import { createAuthClient } from 'better-auth/react';
import { API_BASE } from './api';

/** Web auth client: same-origin httpOnly cookie set by the Worker. */
export const authClient = createAuthClient({
  baseURL: `${API_BASE || (typeof window !== 'undefined' ? window.location.origin : '')}/api/auth`,
});

export async function authHeaders(): Promise<Record<string, string>> { return {}; }
export const authCredentials: RequestCredentials = 'include';
