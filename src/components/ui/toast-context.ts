import { createContext, useContext } from 'react';

export type ToastApi = { toast: (message: string) => void };
export const ToastContext = createContext<ToastApi>({ toast: () => {} });

export function useToast(): ToastApi {
  return useContext(ToastContext);
}
