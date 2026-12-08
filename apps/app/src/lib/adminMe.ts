import { createContext, useContext } from 'react';
import type { Me } from './session';

export const AdminMeContext = createContext<Me | null>(null);
/** The signed-in editor/admin; only available inside /admin. */
export const useAdminMe = () => useContext(AdminMeContext)!;
