import { useEffect, useRef } from 'react';
import { AnatomyPage } from './components/AnatomyPage';
import { AssistantWidget } from './components/AssistantWidget';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { useHashRoute } from './hooks/useHashRoute';

/** Instant scroll that bypasses the global `scroll-behavior: smooth`. */
function jumpTo(run: () => void) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  run();
  window.requestAnimationFrame(() => {
    root.style.scrollBehavior = previous;
  });
}

export default function App() {
  const route = useHashRoute();
  const lastHomeScroll = useRef(0);
  const previousPage = useRef<'home' | 'anatomy' | null>(null);

  useEffect(() => {
    if (route.page !== 'home') return;
    const onScroll = () => {
      lastHomeScroll.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route.page]);

  useEffect(() => {
    const cameFrom = previousPage.current;
    previousPage.current = route.page;

    if (route.page === 'anatomy') {
      jumpTo(() => window.scrollTo({ top: 0, behavior: 'auto' }));
      return;
    }

    // Same-page anchors on the home page keep the site's native smooth scrolling.
    if (cameFrom !== 'anatomy') return;

    if (!route.section) {
      const restore = lastHomeScroll.current;
      if (restore > 0) jumpTo(() => window.scrollTo({ top: restore, behavior: 'auto' }));
      return;
    }

    // Let the home scroll scenes initialise before jumping to the requested section.
    const timer = window.setTimeout(() => {
      const target = document.getElementById(route.section);
      if (!target) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      jumpTo(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }, 140);

    return () => window.clearTimeout(timer);
  }, [route]);

  return (
    <div id="top" className="min-h-screen bg-white text-[#202124]">
      <a href="#main" className="sr-only z-50 rounded bg-white p-3 focus:not-sr-only focus:absolute">
        Skip to content
      </a>

      <Header />

      <main id="main">{route.page === 'anatomy' ? <AnatomyPage /> : <HomePage />}</main>

      <Footer />
      <AssistantWidget />
    </div>
  );
}
