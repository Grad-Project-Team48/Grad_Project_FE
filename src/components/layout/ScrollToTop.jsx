import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (typeof window !== 'undefined') {
    window.history.scrollRestoration = 'manual';
  }
  return null;
}
