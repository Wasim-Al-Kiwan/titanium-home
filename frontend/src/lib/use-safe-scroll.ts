'use client';

import { type RefObject, useEffect, useState } from 'react';
import {
  useScroll,
  type UseScrollOptions,
} from 'framer-motion';

/**
 * SSR-safe useScroll — avoids "Target ref is defined but not hydrated" in Next.js.
 * Defers scroll measurement until after client mount.
 */
export function useSafeScroll(options: UseScrollOptions) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return useScroll({
    ...options,
    target: mounted ? options.target : undefined,
  });
}

export function useIsMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** Apply motion styles only after hydration to avoid ref/motion mismatches */
export function useMotionReady(ref: RefObject<HTMLElement | null>) {
  const mounted = useIsMounted();
  return mounted && ref.current !== null;
}
