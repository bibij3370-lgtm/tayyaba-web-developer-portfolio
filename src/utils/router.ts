import { useCallback, useEffect, useState } from 'react';

export function useAppRouter() {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (pathname.startsWith('/admin')) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, nofollow, noarchive';
      document.title = 'Admin Portal — Tayyaba Portfolio';
    } else {
      if (robotsMeta) {
        robotsMeta.remove();
      }
      document.title = 'Tayyaba — Web Developer Portfolio';
    }
  }, [pathname]);

  const navigate = useCallback((targetPath: string, replace = false) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === targetPath) return;
    if (replace) {
      window.history.replaceState(null, '', targetPath);
    } else {
      window.history.pushState(null, '', targetPath);
    }
    setPathname(targetPath);
    window.scrollTo(0, 0);
  }, []);

  return { pathname, navigate };
}
