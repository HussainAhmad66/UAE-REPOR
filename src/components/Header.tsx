
import { useEffect, useRef, useState } from 'react';

import {
  FAQS,
  NAV_GROUPS,
  PHONE_DISPLAY,
  PHONE_HREF,
  PRIMARY_BUTTON_CLASS,
  SITE_NAME,
  TEXT_LINK_CLASS,
} from '../data/siteData';

import { BrandMark, Icon } from './Icon';

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const SEARCH_INDEX = [
  ...NAV_GROUPS.flatMap((group) =>
    group.links.map(([name, href]) => ({
      name,
      href,
      keywords: group.name,
    }))
  ),
  ...FAQS.map(([question, answer], index) => ({
    name: question,
    href: `#faq-${index}`,
    keywords: answer,
  })),
];

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activePanel, setActivePanel] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [query, setQuery] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  // Track header height and banner state
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    document.documentElement.dataset.banner = showBanner ? 'open' : 'closed';

    const syncHeaderHeight = () => {
      const height = Math.round(
        el.getBoundingClientRect().height
      );

      document.documentElement.style.setProperty(
        '--header-h',
        `${height}px`
      );
    };

    syncHeaderHeight();

    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(el);

    return () => observer.disconnect();
  }, [showBanner, mobileOpen, activePanel]);

  // Scroll animation
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const difference = currentScrollY - lastScrollY;

        if (currentScrollY < 80) {
          setIsVisible(true);
        } else if (mobileOpen || activePanel) {
          setIsVisible(true);
        } else if (difference > 5) {
          setIsVisible(false);
        } else if (difference < -5) {
          setIsVisible(true);
        }

        lastScrollY = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [mobileOpen, activePanel]);

  // Search
  const tokens = normalize(query).split(/\s+/).filter(Boolean);

  const results = SEARCH_INDEX.filter(({ name, keywords }) => {
    const haystack = normalize(`${name} ${keywords}`);

    return tokens.every((token) =>
      haystack.includes(token)
    );
  }).slice(0, 8);

  const selectedGroup = NAV_GROUPS.find(
    (group) => group.id === activePanel
  );

  // Close all navigation panels
  const closeAll = () => {
    setActivePanel('');
    setMobileOpen(false);
  };

  // Toggle desktop navigation
  const togglePanel = (id: string) => {
    setMobileOpen(false);

    setActivePanel((current) =>
      current === id ? '' : id
    );
  };

  // Search result navigation
  const handleResultClick = (href: string) => {
    if (href.startsWith('#faq-')) {
      const target = document.getElementById(href.slice(1));

      if (target instanceof HTMLDetailsElement) {
        target.open = true;
      }
    }

    closeAll();
  };

  // Keyboard support
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLElement>
  ) => {
    if (event.key === 'Escape') {
      if (activePanel || mobileOpen) {
        const targetId = mobileOpen
          ? 'mobile-toggle'
          : activePanel === 'search'
            ? 'nav-search'
            : `nav-${activePanel}`;

        closeAll();

        requestAnimationFrame(() => {
          document.getElementById(targetId)?.focus();
        });
      }
    }
  };

  return (
    <header
      ref={headerRef}
      onKeyDown={handleKeyDown}
      className={`
        sticky top-0 z-50 w-full bg-white
        transition-transform duration-300 ease-in-out
        motion-reduce:transition-none
        ${
          isVisible
            ? 'translate-y-0'
            : '-translate-y-full'
        }
      `}
    >
      <div className="relative border-b border-[#dadce0]">

        {/* MAIN HEADER */}
        <div className="
          flex min-h-14 items-center gap-1
          px-2.5
          sm:min-h-16 sm:gap-2 sm:px-4
          md:gap-5 lg:px-6
        ">

          {/* MOBILE MENU BUTTON */}
          <button
            id="mobile-toggle"
            type="button"
            aria-label={
              mobileOpen ? 'Close menu' : 'Open menu'
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-links"
            onClick={() => {
              setActivePanel('');
              setMobileOpen((current) => !current);
              setIsVisible(true);
            }}
            className="
              grid size-10 shrink-0 place-items-center
              rounded-full
              transition-colors
              hover:bg-[#f1f3f4]
              focus-visible:outline-2
              focus-visible:outline-[#0b57d0]
              sm:size-11 lg:hidden
            "
          >
            <Icon
              name={mobileOpen ? 'close' : 'menu'}
              size={22}
            />
          </button>

          {/* LOGO */}
          <a
            href="#top"
            aria-label={`${SITE_NAME} home`}
            onClick={closeAll}
            className="
              me-1 flex min-h-11 min-w-0
              items-center sm:me-2
            "
          >
            <BrandMark />
          </a>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="
              hidden items-center gap-1
              lg:flex xl:gap-4
            "
          >
            {NAV_GROUPS.map((group) => (
              <button
                key={group.id}
                id={`nav-${group.id}`}
                type="button"
                aria-expanded={activePanel === group.id}
                aria-controls="header-panel"
                onClick={() => togglePanel(group.id)}
                className="
                  flex min-h-11 items-center gap-1
                  whitespace-nowrap rounded-full
                  px-2 text-base text-[#3c4043]
                  transition-colors
                  hover:bg-[#f1f3f4]
                  focus-visible:outline-2
                  focus-visible:outline-[#0b57d0]
                  xl:px-3
                "
              >
                {group.name}

                <span
                  className={`
                    transition-transform duration-200
                    ${
                      activePanel === group.id
                        ? 'rotate-180'
                        : ''
                    }
                  `}
                >
                  <Icon name="drop" size={18} />
                </span>
              </button>
            ))}
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="
            ms-auto flex shrink-0
            items-center gap-1
            sm:gap-2 lg:gap-3
          ">

            {/* SEARCH BUTTON */}
            <button
              id="nav-search"
              type="button"
              aria-label="Search"
              aria-expanded={activePanel === 'search'}
              aria-controls="header-panel"
              onClick={() => {
                togglePanel('search');
                setIsVisible(true);
              }}
              className="
                grid size-10 place-items-center
                rounded-full text-[#3c4043]
                transition-colors
                hover:bg-[#f1f3f4]
                focus-visible:outline-2
                focus-visible:outline-[#0b57d0]
                sm:size-11
              "
            >
              <Icon name="search" size={22} />
            </button>

            {/* CALL BUTTON */}
            <a
              href={PHONE_HREF}
              aria-label={`Call ${SITE_NAME} at ${PHONE_DISPLAY}`}
              className={`
                ${PRIMARY_BUTTON_CLASS}
                min-h-10 min-w-10
                gap-2 whitespace-nowrap
                px-2.5 sm:min-h-11
                sm:min-w-11 sm:px-5
              `}
            >
              <Icon name="phone" size={18} />

              <bdi
                dir="ltr"
                className="hidden sm:inline"
              >
                {PHONE_DISPLAY}
              </bdi>
            </a>
          </div>
        </div>

        {/* DESKTOP DROPDOWN / SEARCH PANEL */}
        <div
          id="header-panel"
          aria-hidden={!activePanel}
          className={`
            absolute inset-x-0 top-full z-40
            max-h-[min(70dvh,calc(100dvh-4.25rem))]
            overflow-auto overscroll-contain
            border-y border-[#dadce0]
            bg-white shadow-md
            transition-all duration-300 ease-in-out
            motion-reduce:transition-none
            ${
              activePanel
                ? 'visible translate-y-0 opacity-100'
                : 'invisible -translate-y-2 opacity-0 pointer-events-none'
            }
          `}
        >
          {activePanel === 'search' ? (
            <div
              role="search"
              className="
                mx-auto max-w-3xl
                p-5 md:px-10
              "
            >
              <label
                htmlFor="site-search"
                className="
                  mb-2 block font-semibold
                  text-[#152c46]
                "
              >
                Search services and FAQs
              </label>

              <input
                ref={searchInputRef}
                id="site-search"
                type="search"
                autoFocus
                placeholder="Try “water leaks” or “pickup”"
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                aria-controls="search-results"
                className="
                  min-h-12 w-full rounded-full
                  border border-[#747775]
                  bg-[#f8f9fa] px-5 text-base
                  outline-none
                  focus:border-[#0b57d0]
                  focus:ring-2 focus:ring-[#0b57d0]/20
                "
              />

              <p
                role="status"
                aria-live="polite"
                className="mt-4 text-sm font-medium"
              >
                {tokens.length
                  ? results.length
                    ? `Search results: ${results.length}`
                    : 'No matches. Try “leaks” or “pickup”.'
                  : 'Quick links'}
              </p>

              <ul
                id="search-results"
                className="
                  mt-2 grid gap-x-4
                  sm:grid-cols-2
                "
              >
                {results.map(({ name, href }) => (
                  <li key={`${href}:${name}`}>
                    <a
                      href={href}
                      onClick={() =>
                        handleResultClick(href)
                      }
                      className={TEXT_LINK_CLASS}
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            selectedGroup && (
              <nav
                aria-label={selectedGroup.name}
                className="
                  mx-auto max-w-5xl
                  p-5 md:px-10
                "
              >
                <p className="text-xl font-medium">
                  {selectedGroup.name}
                </p>

                <ul className="
                  mt-3 flex flex-wrap gap-x-8 gap-y-2
                ">
                  {selectedGroup.links.map(
                    ([label, href]) => (
                      <li key={label}>
                        <a
                          href={href}
                          onClick={closeAll}
                          className={TEXT_LINK_CLASS}
                        >
                          {label}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </nav>
            )
          )}
        </div>

        {/* MOBILE NAVIGATION */}
        <nav
          id="mobile-links"
          aria-label="Mobile navigation"
          aria-hidden={!mobileOpen}
          className={`
            absolute inset-x-0 top-full z-40
            max-h-[min(75dvh,calc(100dvh-4.25rem))]
            overflow-auto overscroll-contain
            border-y border-[#dadce0]
            bg-white px-5 shadow-md
            transition-all duration-300 ease-in-out
            motion-reduce:transition-none
            ${
              mobileOpen
                ? 'visible translate-y-0 opacity-100'
                : 'invisible -translate-y-2 opacity-0 pointer-events-none'
            }
          `}
        >
          <div className="py-3">

            {NAV_GROUPS.map((group) => (
              <details
                key={group.id}
                className="border-b border-[#e8eaed]"
              >
                <summary className="
                  flex min-h-12 cursor-pointer
                  items-center justify-between
                  py-3 font-medium
                  text-[#202124]
                  transition-colors
                  hover:text-[#0b57d0]
                  [&::-webkit-details-marker]:hidden
                ">
                  {group.name}

                  <span className="
                    transition-transform duration-200
                    [[open]_&]:rotate-180
                  ">
                    <Icon name="drop" size={18} />
                  </span>
                </summary>

                <ul className="
                  space-y-1 pb-3 ps-4
                  animate-in fade-in slide-in-from-top-2
                  duration-200
                ">
                  {group.links.map(
                    ([label, href]) => (
                      <li key={label}>
                        <a
                          href={href}
                          className={TEXT_LINK_CLASS}
                          onClick={closeAll}
                        >
                          {label}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </details>
            ))}

            {/* MOBILE CTA */}
            <a
              href="#get-started"
              onClick={closeAll}
              className={`
                ${PRIMARY_BUTTON_CLASS}
                my-4 flex w-full
                justify-center
              `}
            >
              Prepare for repair
            </a>
          </div>
        </nav>
      </div>

      {/* ANNOUNCEMENT BANNER */}
      {showBanner && (
        <div className="
          relative flex min-h-11
          items-center justify-center
          bg-[#e8f0fe]
          py-1.5 pe-12 ps-3
          text-center text-xs
          text-[#202124]
          transition-all duration-300
          sm:min-h-14 sm:py-2
          sm:pe-14 sm:ps-4 sm:text-sm
        ">
          <p className="leading-snug">
            <strong>Serving Sharjah.</strong>{' '}

            <span className="hidden sm:inline">
              Washer pickup and return.
            </span>{' '}

            <a
              className="
                whitespace-nowrap font-medium
                text-[#0b57d0] underline
              "
              href="#roadmap"
            >
              See how it works
            </a>
          </p>

          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => {
              setShowBanner(false);

              requestAnimationFrame(() => {
                headerRef.current
                  ?.querySelector<HTMLAnchorElement>(
                    'a[href="#top"]'
                  )
                  ?.focus();
              });
            }}
            className="
              absolute end-1
              grid size-10 place-items-center
              rounded-full
              transition-colors
              hover:bg-[#d3e3fd]
              focus-visible:outline-2
              focus-visible:outline-[#0b57d0]
              sm:end-2 sm:size-11
            "
          >
            <Icon name="close" size={20} />
          </button>
        </div>
      )}
    </header>
  );
}
