import type { Access } from '@drmushtaque/shared';
import { API_BASE } from './api';
import { authClient, authCredentials, authHeaders } from './auth';

export type Role = 'user' | 'editor' | 'admin';
export type Me = Access & { id: string; email: string; name: string; image: string | null; role: Role };

export class ApiError extends Error {
  constructor(public status: number, public body: any) { super(body?.error ?? `HTTP ${status}`); }
}

/** Signed-in API call (/api/me/*, /api/admin/*). Throws ApiError with the server's error body. */
export async function privateApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(await authHeaders()), ...(init.headers as Record<string, string>) };
  if (init.body && typeof init.body === 'string') headers['content-type'] = 'application/json';
  const res = await fetch(`${API_BASE}/api${path}`, { ...init, headers, credentials: authCredentials });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

/** Current session from Better Auth (reactive). `me` adds the server-computed role. */
export const useSession = authClient.useSession;

export function signInWithGoogle(callbackURL = '/account') {
  return authClient.signIn.social({ provider: 'google', callbackURL });
}
export function signOut() { return authClient.signOut(); }

import { useEffect, useState } from 'react';

/** Signed-in user with the server-computed role (bootstrap admins included). null = signed out. */
export function useMe() {
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const userId = session?.user?.id;
  useEffect(() => {
    if (isPending) return;
    if (!userId) { setMe(null); setLoading(false); return; }
    setLoading(true);
    privateApi<Me>('/me').then(setMe).catch(() => setMe(null)).finally(() => setLoading(false));
  }, [userId, isPending]);
  return { me, loading: isPending || loading };
}
