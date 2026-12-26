import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WASHER_CLIPS, WASHER_IMAGE } from '../data/washerClips';
import {
  ANATOMY_CHAPTERS,
  ANATOMY_PINS,
  WASHER_PARTS,
} from '../data/washerAnatomy';
import { useI18n } from '../i18n';
import { Icon } from './Icon';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const SRC_W = WASHER_IMAGE.width;
const SRC_H = WASHER_IMAGE.height;
const LAST_CHAPTER = ANATOMY_CHAPTERS.length - 1;

/** Layout switches to the side-by-side narrative + diagram arrangement. */
const SPLIT_QUERY =
  '(min-width: 1024px), (min-width: 720px) and (orientation: landscape) and (min-height: 560px), (orientation: landscape) and (max-height: 559px)';

const chapterForProgress = (progress: number) => {
  for (let i = ANATOMY_CHAPTERS.length - 1; i >= 0; i--) {
    if (progress >= ANATOMY_CHAPTERS[i].range[0]) return i;
  }
  return 0;
};

interface Fit {
  k: number;
  ox: number;
  oy: number;
}

export function WasherStage() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const guidesRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pinRefs = useRef<Array<HTMLDivElement | null>>([]);
  const railFillDesktopRef = useRef<HTMLSpanElement>(null);
  const railFillMobileRef = useRef<HTMLSpanElement>(null);

  const [fit, setFit] = useState<Fit>({ k: 0, ox: 0, oy: 0 });
  const [ready, setReady] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [split, setSplit] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.matchMedia(SPLIT_QUERY).matches
  );

  const chapter = ANATOMY_CHAPTERS[chapterIndex];

  useEffect(() => {
    const query = window.matchMedia(SPLIT_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSplit(event.matches);
    setSplit(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // ── Fit the 1152×864 canvas inside the diagram panel ──────────────────
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      const rect = viewport.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const k = Math.min(rect.width / SRC_W, rect.height / SRC_H);
      const next: Fit = {
        k,
        ox: (rect.width - SRC_W * k) / 2,
        oy: (rect.height - SRC_H * k) / 2,
      };
      setFit((prev) =>
        Math.abs(prev.k - next.k) < 0.0005 &&
        Math.abs(prev.ox - next.ox) < 0.5 &&
        Math.abs(prev.oy - next.oy) < 0.5
          ? prev
          : next
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    window.addEventListener('orientationchange', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  // ── Decode the source illustration before revealing the layers ────────
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.decoding = 'async';
    img.src = WASHER_IMAGE.src;
    const done = () => {
      if (alive) setReady(true);
    };
    if (typeof img.decode === 'function') {
      img.decode().then(done).catch(done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
    return () => {
      alive = false;
    };
  }, []);

  // ── Scroll-driven assembly ────────────────────────────────────────────
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const sync = (progress: number) => {
      const nextChapter = chapterForProgress(progress);
      setChapterIndex((prev) => (prev === nextChapter ? prev : nextChapter));
      if (railFillDesktopRef.current) {
        railFillDesktopRef.current.style.transform = `scaleY(${progress})`;
      }
      if (railFillMobileRef.current) {
        railFillMobileRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const mm = gsap.matchMedia();

    const buildScene = (isMobile: boolean) =>
      gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: isMobile ? 0.25 : 0.6,
            invalidateOnRefresh: true,
            onRefresh: (self) => sync(self.progress),
            onUpdate: (self) => sync(self.progress),
          },
        });

        tl.set({}, {}, 1);

        for (const part of WASHER_PARTS) {
          const el = layerRefs.current[part.id];
          if (!el) continue;
          const [start, end] = part.motion;
          tl.to(
            el,
            { x: 0, y: 0, rotation: 0, scale: 1, duration: end - start, ease: part.ease ?? 'power2.inOut' },
            start
          );
        }

        // Camera eases back from the assembled machine to the full exploded layout.
        if (cameraRef.current) {
          tl.fromTo(
            cameraRef.current,
            { scale: isMobile ? 1.8 : 1.34 },
            { scale: 1, duration: isMobile ? 0.12 : 0.1, ease: 'power2.inOut' },
            0.03
          );
        }

        // Dashed assembly guides belong to the fully exploded drawing.
        if (guidesRef.current) {
          tl.fromTo(
            guidesRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.05, ease: 'power1.out' },
            0.9
          );
        }

        // Contact shadow grounds the whole machine, then releases as it opens.
        if (shadowRef.current) {
          tl.fromTo(
            shadowRef.current,
            { opacity: 0.9, scaleX: 1 },
            { opacity: 0, scaleX: 0.74, duration: 0.14, ease: 'power1.in' },
            0.05
          );
        }

        // Numbered inspection pins arrive with the exploded summary.
        pinRefs.current.forEach((pin, index) => {
          if (!pin) return;
          tl.fromTo(
            pin,
            { opacity: 0, scale: 0.55 },
            { opacity: 1, scale: 1, duration: 0.035, ease: 'power2.out' },
            0.925 + index * 0.012
          );
        });
      }, section);

    const noPreference = '(prefers-reduced-motion: no-preference)';
    // Side-by-side layout: desktop, landscape tablets and short landscape screens.
    mm.add(`${noPreference} and (min-width: 1024px)`, () => buildScene(false));
    mm.add(
      `${noPreference} and (min-width: 720px) and (max-width: 1023px) and (orientation: landscape) and (min-height: 560px)`,
      () => buildScene(false)
    );
    mm.add(
      `${noPreference} and (orientation: landscape) and (max-height: 559px)`,
      () => buildScene(false)
    );
    // Stacked layout: phones and portrait tablets.
    mm.add(
      `${noPreference} and (max-width: 1023px) and (orientation: portrait)`,
      () => buildScene(true)
    );
    mm.add(
      `${noPreference} and (max-width: 719px) and (orientation: landscape) and (min-height: 560px)`,
      () => buildScene(true)
    );

    let active = true;
    document.fonts?.ready?.then(() => {
      if (!active) return;
      ScrollTrigger.refresh();
    });

    return () => {
      active = false;
      mm.revert();
    };
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    ScrollTrigger.refresh();
  }, [ready]);

  const goToChapter = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const target = ANATOMY_CHAPTERS[index];
    const span = target.range[1] - target.range[0];
    const progress =
      index === LAST_CHAPTER
        ? 0.965
        : index === 0
          ? 0.02
          : target.range[0] + span * 0.55;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    if (reduced) {
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo({ top: section.offsetTop + scrollable * progress });
      window.requestAnimationFrame(() => {
        root.style.scrollBehavior = previous;
      });
      return;
    }
    window.scrollTo({
      top: section.offsetTop + scrollable * progress,
      behavior: 'smooth',
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="anatomy-scene-title"
      data-anatomy-split={split ? 'true' : undefined}
      className="relative h-[620svh] bg-white lg:h-[560svh]"
    >
      <h2 id="anatomy-scene-title" className="sr-only">
        {t('Scroll-driven teardown of a front-load washing machine')}
      </h2>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="mx-auto grid h-full w-full max-w-[1360px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] px-0 pt-[calc(var(--header-h,64px)+10px)] sm:px-8 split:grid-cols-[320px_minmax(0,1fr)] split:grid-rows-[minmax(0,1fr)] split:pt-0 split:pb-6 lg:grid-cols-[400px_minmax(0,1fr)] xl:grid-cols-[470px_minmax(0,1fr)] xl:px-14">
          {/* ── Narrative column ─────────────────────────────────────── */}
          <div className="flex flex-col px-4 sm:px-0 split:col-start-1 split:row-start-1 split:h-full split:justify-between split:gap-5 split:pb-4 split:pe-5 split:pt-[calc(var(--header-h,64px)+26px)] lg:pe-6 xl:pe-10 short-landscape:justify-center short-landscape:gap-0 short-landscape:pt-[calc(var(--header-h,64px)+6px)] short-landscape:pb-2">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sm font-medium text-[#0b57d0]">
                  {t('Step {step} of {total}', { step: chapter.step, total: LAST_CHAPTER })}
                </p>
                <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-[#bdc1c6] sm:block" />
                <p className="hidden text-sm text-[#3c4043] sm:block short-landscape:hidden!">{t('29 parts')}</p>
              </div>

              <div
                key={chapter.id}
                className="mt-2 min-h-[9.75rem] sm:min-h-[10.5rem] motion-safe:animate-[anatomy-chapter-in_0.45s_cubic-bezier(0.16,1,0.3,1)_both] split:mt-3 split:min-h-[15.5rem] short-landscape:mt-1 short-landscape:min-h-0"
              >
                <h3 className="text-balance text-[26px] leading-[1.15] font-semibold tracking-[-0.01em] text-[#202124] sm:text-[32px] split:text-[32px] lg:text-[38px] lg:leading-[1.15] xl:text-[42px] short-landscape:text-[22px]!">
                  {t(chapter.title)}
                </h3>
                <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#3c4043] sm:text-[15px] split:mt-3.5 split:text-base short-landscape:hidden!">
                  {t(chapter.body)}
                </p>

                {chapter.chips.length > 0 ? (
                  <ul className="mt-4 hidden flex-wrap gap-1.5 split:flex short-landscape:hidden!" aria-label={t('Parts in this step')}>
                    {chapter.chips.map((chip) => (
                      <li
                        key={chip}
                        className="rounded-full bg-[#f1f3f4] px-3 py-1 text-[13px] text-[#3c4043]"
                      >
                        {t(chip)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-4 hidden gap-2.5 split:grid short-landscape:hidden!" aria-label={t('Inspection points')}>
                    {ANATOMY_PINS.map((pin, index) => (
                      <li key={pin.label} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-xs font-semibold text-[#174ea6]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[15px] leading-snug font-medium text-[#202124]">
                            {t(pin.label)}
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-[1.45] text-[#3c4043] [@media(max-height:840px)]:hidden">
                            {t(pin.note)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {chapterIndex === 0 ? (
                <p className="mt-3 hidden items-center gap-2 text-sm font-medium text-[#0b57d0] split:inline-flex short-landscape:hidden!">
                  <span className="motion-safe:animate-[anatomy-scroll-cue_1.8s_ease-in-out_infinite]">
                    <Icon name="down" size={18} />
                  </span>
                  {t('Scroll to disassemble')}
                </p>
              ) : null}
            </div>

            {/* Desktop chapter rail */}
            <nav aria-label={t('Teardown steps')} className="hidden split:block rtl:split:mb-14 short-landscape:hidden!">
              <ol className="relative flex flex-col">
                <span
                  aria-hidden="true"
                  className="absolute start-[3px] top-3 bottom-3 w-0.5 rounded-full bg-[#e8eaed]"
                />
                <span
                  ref={railFillDesktopRef}
                  aria-hidden="true"
                  style={{ transform: 'scaleY(0)' }}
                  className="absolute start-[3px] top-3 bottom-3 w-0.5 origin-top rounded-full bg-[#0b57d0]"
                />
                {ANATOMY_CHAPTERS.map((item, index) => {
                  const active = index === chapterIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goToChapter(index)}
                        aria-current={active ? 'step' : undefined}
                        className="group flex min-h-7 w-full items-center gap-3 rounded-lg py-0.5 pe-2 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b57d0]"
                      >
                        <span
                          aria-hidden="true"
                          className={`relative z-10 ms-0.5 size-1.5 shrink-0 rounded-full transition-colors ${
                            active ? 'bg-[#0b57d0]' : 'bg-[#bdc1c6] group-hover:bg-[#80868b]'
                          }`}
                        />
                        <span
                          className={`w-5 shrink-0 text-xs font-medium tabular-nums ${
                            active ? 'text-[#0b57d0]' : 'text-[#5f6368]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span
                          className={`truncate text-[15px] transition-colors ${
                            active
                              ? 'font-semibold text-[#202124]'
                              : 'text-[#3c4043] group-hover:text-[#202124]'
                          }`}
                        >
                          {t(item.title)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          {/* ── Diagram panel ────────────────────────────────────────── */}
          <div className="relative min-h-0 px-4 pb-2 sm:px-0 split:col-start-2 split:row-start-1">
            <div
              ref={viewportRef}
              className="relative h-full w-full overflow-hidden rounded-[22px] bg-[#e8f0fe] sm:rounded-[28px]"
            >
              {/* Canvas: clipped layers cut from the single source image */}
              <div ref={cameraRef} className="absolute inset-0" style={{ transformOrigin: '50% 50%' }}>
                <div
                  ref={canvasRef}
                  role="img"
                  aria-label={t('Animated exploded view of a front-load washing machine separating into its parts')}
                  className="absolute top-0 left-0 origin-top-left"
                  style={{
                    width: SRC_W,
                    height: SRC_H,
                    transform: `translate(${fit.ox}px, ${fit.oy}px) scale(${fit.k})`,
                  }}
                >
                  <div
                    ref={shadowRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute"
                    style={{
                      left: 430,
                      top: 628,
                      width: 380,
                      height: 92,
                      zIndex: 4,
                      background:
                        'radial-gradient(ellipse at 50% 50%, rgba(60,64,67,0.34) 0%, rgba(60,64,67,0.16) 38%, rgba(60,64,67,0) 70%)',
                    }}
                  />

                  {WASHER_PARTS.map((part) => {
                    const clip = WASHER_CLIPS[part.id];
                    if (!clip) return null;
                    const url = `url("${WASHER_IMAGE.src}")`;
                    const clipPath = `path('${clip.d}')`;
                    return (
                      <div
                        key={part.id}
                        ref={(el) => {
                          layerRefs.current[part.id] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute bg-no-repeat transition-opacity duration-500"
                        style={{
                          left: clip.x,
                          top: clip.y,
                          width: clip.w,
                          height: clip.h,
                          zIndex: part.z,
                          backgroundImage: url,
                          backgroundSize: `${SRC_W}px ${SRC_H}px`,
                          backgroundPosition: `${-clip.x}px ${-clip.y}px`,
                          clipPath,
                          WebkitClipPath: clipPath,
                          transform: `translate(${part.assembled.dx}px, ${part.assembled.dy}px) rotate(${part.assembled.rot ?? 0}deg) scale(${part.assembled.scale ?? 1})`,
                          transformOrigin: '50% 50%',
                          opacity: ready ? 1 : 0,
                        }}
                      />
                    );
                  })}

                  {/* Dashed assembly guide lines from the source drawing */}
                  {(() => {
                    const guide = WASHER_CLIPS.guides;
                    return (
                      <div
                        ref={guidesRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute"
                        style={{
                          left: guide.x,
                          top: guide.y,
                          width: guide.w,
                          height: guide.h,
                          zIndex: 6,
                          backgroundImage: `url("${WASHER_IMAGE.src}")`,
                          backgroundSize: `${SRC_W}px ${SRC_H}px`,
                          backgroundPosition: `${-guide.x}px ${-guide.y}px`,
                          backgroundRepeat: 'no-repeat',
                          clipPath: `path('${guide.d}')`,
                          WebkitClipPath: `path('${guide.d}')`,
                          opacity: 0,
                        }}
                      />
                    );
                  })()}
                </div>
              </div>

              {/* Numbered inspection pins, anchored to parts in the exploded view */}
              {ANATOMY_PINS.map((pin, index) => (
                <div
                  key={pin.label}
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20"
                  style={{
                    left: fit.ox + pin.x * fit.k,
                    top: fit.oy + pin.y * fit.k,
                  }}
                >
                  <div
                    ref={(el) => {
                      pinRefs.current[index] = el;
                    }}
                    style={{ opacity: 0 }}
                    className="absolute -top-3 -left-3 grid size-6 place-items-center rounded-full bg-[#0b57d0] text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(11,87,208,0.35)] ring-2 ring-white sm:-top-3.5 sm:-left-3.5 sm:size-7 sm:text-xs"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </div>
                </div>
              ))}

              {!ready ? (
                <div className="absolute inset-0 z-40 grid place-items-center">
                  <div className="flex flex-col items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="block h-1.5 w-36 rounded-full bg-[linear-gradient(90deg,#d2e3fc_0%,#ffffff_45%,#d2e3fc_100%)] bg-[length:200%_100%] motion-safe:animate-[anatomy-shimmer_1.4s_linear_infinite]"
                    />
                    <p className="text-sm text-[#3c4043]">{t('Preparing the diagram…')}</p>
                  </div>
                </div>
              ) : null}

              <p className="pointer-events-none absolute bottom-3 start-3 z-30 hidden max-w-[60%] text-xs leading-snug text-[#3c4043] sm:bottom-4 sm:start-5 sm:block short-landscape:hidden!">
                {t('Dashed lines show how the parts fit together.')}
              </p>

              {/* Mobile step position + title, readable over the stage */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-3 split:hidden">
                <p className="flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[13px] font-medium text-[#174ea6] shadow-[0_4px_14px_rgba(32,33,36,0.12)]">
                  <span className="font-semibold text-[#0b57d0]">{chapter.step}</span>
                  <span aria-hidden="true" className="h-3.5 w-px bg-[#dadce0]" />
                  {t(chapter.title)}
                </p>
              </div>
            </div>
          </div>

          {/* ── Mobile chapter rail ──────────────────────────────────── */}
          <nav
            aria-label={t('Teardown steps')}
            className="pe-24 pb-3 ps-4 sm:px-0 split:hidden rtl:pe-4 rtl:ps-24"
          >
            <div className="relative pt-3">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 rounded-full bg-[#e8eaed]"
              />
              <span
                ref={railFillMobileRef}
                aria-hidden="true"
                style={{ transform: 'scaleX(0)' }}
                className="absolute inset-x-0 top-0 h-1 origin-left rounded-full bg-[#0b57d0]"
              />
              <ol className="flex items-center justify-between gap-1">
                {ANATOMY_CHAPTERS.map((item, index) => {
                  const active = index === chapterIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goToChapter(index)}
                        aria-current={active ? 'step' : undefined}
                        aria-label={t('Step {step}: {title}', { step: item.step, title: t(item.title) })}
                        className={`grid size-8 place-items-center rounded-full text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b57d0] ${
                          active
                            ? 'bg-[#d3e3fd] font-semibold text-[#041e49]'
                            : 'font-medium text-[#3c4043]'
                        }`}
                      >
                        {item.step}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </nav>

          <p role="status" className="sr-only">
            {t('Step {step} of {total}: {title}', {
              step: chapter.step,
              total: LAST_CHAPTER,
              title: t(chapter.title),
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
