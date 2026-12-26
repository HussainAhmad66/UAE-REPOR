import { useEffect, useState } from 'react';

export type AppRoute = { page: 'home'; section: string } | { page: 'anatomy' };

const ANATOMY_HASH = '#/anatomy';

export function parseRoute(hash: string): AppRoute {
  const raw = hash.replace(/^#/, '');
  if (raw === '/anatomy' || raw.startsWith('/anatomy?') || raw.startsWith('/anatomy/')) {
    return { page: 'anatomy' };
  }
  return { page: 'home', section: raw };
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(typeof window === 'undefined' ? '' : window.location.hash)
  );

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export { ANATOMY_HASH };

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
