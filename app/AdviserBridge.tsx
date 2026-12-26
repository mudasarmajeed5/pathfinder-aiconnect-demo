'use client';

import { createContext, useContext, useRef, type ReactNode, type RefObject } from 'react';
import type { AiModuleHandle } from '@tensorpass/aiconnect-react';

const AdviserContext = createContext<RefObject<AiModuleHandle|null>|null>(null);

export function AdviserBridge({children}:{children:ReactNode}) {
  const handle=useRef<AiModuleHandle|null>(null);
  return <AdviserContext.Provider value={handle}>{children}</AdviserContext.Provider>;
}
export function useAdviserHandle() {
  const handle=useContext(AdviserContext);
  if(!handle)throw new Error('Course adviser must be inside AdviserBridge');
  return handle;
}
