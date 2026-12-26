import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WASHER_CLIPS, WASHER_IMAGE } from '../data/washerClips';
import {
  ANATOMY_CHAPTERS,
  ANATOMY_PINS,
  WASHER_PARTS,
  WASHPART_COUNT,
} from '../data/washerAnatomy';
import { useI18n } from '../i18n';
import { Icon } from './Icon';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const SRC_W = WASHER_IMAGE.width;
const SRC_H = WASHER_IMAGE.height;
const LAST_CHAPTER = ANATOMY_CHAPTERS.length - 1;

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

  const chapter = ANATOMY_CHAPTERS[chapterIndex];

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

    mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1023px)', () => buildScene(true));
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => buildScene(false));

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
    window.scrollTo({
      top: section.offsetTop + scrollable * progress,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="anatomy-scene-title"
      className="relative h-[620svh] bg-[var(--anatomy-paper)] lg:h-[560svh]"
    >
      <h2 id="anatomy-scene-title" className="sr-only">
        {t('Scroll-driven teardown of a front-load washing machine')}
      </h2>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="mx-auto grid h-full w-full max-w-[1680px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] pt-[calc(var(--header-h,64px)+10px)] lg:grid-cols-[400px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:pt-0 xl:grid-cols-[470px_minmax(0,1fr)]">
          {/* ── Narrative column ─────────────────────────────────────── */}
          <div className="flex flex-col px-4 sm:px-7 lg:col-start-1 lg:row-start-1 lg:h-full lg:justify-between lg:gap-5 lg:px-10 lg:pb-6 lg:pt-[calc(var(--header-h,64px)+20px)] xl:px-14">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="eyebrow text-[11px] font-medium text-[var(--anatomy-blue)]">
                  {t('Field manual · Front-load washer')}
                </p>
                <span aria-hidden="true" className="hidden h-px w-6 bg-[var(--anatomy-line)] sm:block" />
                <p className="eyebrow hidden text-[11px] text-[var(--anatomy-muted)] sm:block">
                  {t('29 parts')}
                </p>
              </div>

              <div key={chapter.id} className="mt-3 min-h-[9.75rem] sm:min-h-[10.5rem] motion-safe:animate-[anatomy-chapter-in_0.45s_cubic-bezier(0.16,1,0.3,1)_both] lg:mt-5 lg:min-h-[15.5rem]">
                <p className="eyebrow flex items-center gap-2 text-[11px] font-medium text-[var(--anatomy-muted)]">
                  <span>{t('Step {step} of {total}', { step: chapter.step, total: LAST_CHAPTER })}</span>
                  <span aria-hidden="true" className="h-px w-5 bg-[var(--anatomy-line)]" />
                </p>
                <h3 className="mt-2 text-balance text-[26px] leading-[1.12] font-semibold tracking-[-0.02em] text-[var(--anatomy-ink)] sm:text-[32px] lg:mt-3 lg:text-[40px] lg:leading-[1.08] xl:text-[46px]">
                  {t(chapter.title)}
                </h3>
                <p className="mt-2.5 max-w-[46ch] text-[14px] leading-[1.55] text-[var(--anatomy-muted)] sm:text-[15px] lg:mt-4 lg:text-[17px] lg:leading-[1.6]">
                  {t(chapter.body)}
                </p>

                {chapter.chips.length > 0 ? (
                  <ul className="mt-4 hidden flex-wrap gap-1.5 lg:flex" aria-label={t('Parts in this step')}>
                    {chapter.chips.map((chip) => (
                      <li
                        key={chip}
                        className="eyebrow rounded-full border border-[var(--anatomy-line)] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[var(--anatomy-muted)]"
                      >
                        {t(chip)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-5 hidden gap-2 lg:grid" aria-label={t('Inspection points')}>
                    {ANATOMY_PINS.map((pin, index) => (
                      <li key={pin.label} className="flex items-start gap-3">
                        <span className="eyebrow mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--anatomy-blue-soft)] text-[10.5px] font-medium text-[var(--anatomy-blue)]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[15px] leading-snug font-medium text-[var(--anatomy-ink)]">
                            {t(pin.label)}
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-[1.45] text-[var(--anatomy-muted)] [@media(max-height:840px)]:hidden">
                            {t(pin.note)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {chapterIndex === 0 ? (
                <p className="mt-3 hidden items-center gap-2 text-[13px] font-medium text-[var(--anatomy-ink)] lg:inline-flex">
                  <span className="motion-safe:animate-[anatomy-scroll-cue_1.8s_ease-in-out_infinite] text-[var(--anatomy-blue)]">
                    <Icon name="down" size={18} />
                  </span>
                  {t('Scroll to disassemble')}
                </p>
              ) : null}
            </div>

            {/* Desktop chapter rail */}
            <nav aria-label={t('Teardown steps')} className="hidden lg:block rtl:lg:mb-16">
              <ol className="relative flex flex-col">
                <span
                  aria-hidden="true"
                  className="absolute start-[7px] top-3 bottom-3 w-px bg-[var(--anatomy-line)]"
                />
                <span
                  ref={railFillDesktopRef}
                  aria-hidden="true"
                  style={{ transform: 'scaleY(0)' }}
                  className="absolute start-[7px] top-3 bottom-3 w-px origin-top bg-[var(--anatomy-blue)]"
                />
                {ANATOMY_CHAPTERS.map((item, index) => {
                  const active = index === chapterIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goToChapter(index)}
                        aria-current={active ? 'step' : undefined}
                        className="group flex min-h-8 w-full items-center gap-3 rounded-lg py-0.5 pe-2 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--anatomy-blue)] [@media(max-height:840px)]:min-h-7"
                      >
                        <span
                          aria-hidden="true"
                          className={`relative z-10 ms-1 size-[7px] shrink-0 rounded-full border transition-colors ${
                            active
                              ? 'border-[var(--anatomy-blue)] bg-[var(--anatomy-blue)]'
                              : 'border-[var(--anatomy-line)] bg-white group-hover:border-[var(--anatomy-muted)]'
                          }`}
                        />
                        <span
                          className={`eyebrow w-5 shrink-0 text-[10.5px] tabular-nums ${
                            active ? 'text-[var(--anatomy-blue)]' : 'text-[var(--anatomy-muted)]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span
                          className={`truncate text-[14.5px] transition-colors ${
                            active
                              ? 'font-medium text-[var(--anatomy-ink)]'
                              : 'text-[var(--anatomy-muted)] group-hover:text-[var(--anatomy-ink)]'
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
          <div className="relative min-h-0 px-3 pb-2 sm:px-5 lg:col-start-2 lg:row-start-1 lg:py-4 lg:pe-4 lg:ps-0 xl:py-5 xl:pe-5">
            <div
              ref={viewportRef}
              className="relative h-full w-full overflow-hidden rounded-[20px] border border-[var(--anatomy-line)] bg-[linear-gradient(180deg,#fcfdfe_0%,#eef3f9_100%)] lg:rounded-[28px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_1px_1px,rgba(20,33,58,0.10)_1px,transparent_0)] [background-size:26px_26px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_48%,rgba(20,33,58,0.07)_100%)]"
              />

              <p className="eyebrow pointer-events-none absolute start-3 top-3 z-30 text-[10px] font-medium text-[var(--anatomy-muted)] sm:start-5 sm:top-4 sm:text-[10.5px]">
                {t('Fig. 01')}
              </p>
              <p className="eyebrow pointer-events-none absolute end-3 top-3 z-30 hidden text-[10px] text-[var(--anatomy-muted)] sm:end-5 sm:top-4 sm:block sm:text-[10.5px]">
                {t('Isometric · 1 of 1')}
              </p>
              <p className="eyebrow pointer-events-none absolute bottom-3 start-3 z-30 hidden items-center gap-2 text-[10px] text-[var(--anatomy-muted)] sm:bottom-4 sm:start-5 sm:flex sm:text-[10.5px]">
                <span aria-hidden="true" className="inline-flex w-6 items-center justify-between">
                  <i className="h-px w-1.5 bg-[var(--anatomy-muted)]" />
                  <i className="h-px w-1.5 bg-[var(--anatomy-muted)]" />
                  <i className="h-px w-1.5 bg-[var(--anatomy-muted)]" />
                </span>
                {t('Dashed lines mark assembly guides')}
              </p>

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
                      'radial-gradient(ellipse at 50% 50%, rgba(20,33,58,0.34) 0%, rgba(20,33,58,0.16) 38%, rgba(20,33,58,0) 70%)',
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
                      className="absolute -top-3 -left-3 grid size-6 place-items-center rounded-full bg-[var(--anatomy-blue)] text-white shadow-[0_6px_18px_rgba(11,87,208,0.35)] ring-2 ring-white sm:-top-3.5 sm:-left-3.5 sm:size-7"
                    >
                      <span className="font-mono text-[10px] font-medium sm:text-[11px]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                ))}

              {!ready ? (
                <div className="absolute inset-0 z-40 grid place-items-center">
                  <div className="flex flex-col items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="block h-1.5 w-36 rounded-full bg-[linear-gradient(90deg,#e6edf7_0%,#ffffff_45%,#e6edf7_100%)] bg-[length:200%_100%] motion-safe:animate-[anatomy-shimmer_1.4s_linear_infinite]"
                    />
                    <p className="eyebrow text-[10.5px] text-[var(--anatomy-muted)]">
                      {t('Preparing the diagram…')}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Mobile step position + title, readable over the stage */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-3 lg:hidden">
                <p className="eyebrow flex items-center gap-2 rounded-full border border-[var(--anatomy-line)] bg-white/90 px-3 py-1.5 text-[10.5px] font-medium text-[var(--anatomy-muted)] backdrop-blur-sm">
                  <span className="text-[var(--anatomy-blue)]">{chapter.step}</span>
                  <span aria-hidden="true" className="h-3 w-px bg-[var(--anatomy-line)]" />
                  {t(chapter.title)}
                </p>
              </div>
            </div>
          </div>

          {/* ── Mobile chapter rail ──────────────────────────────────── */}
          <nav
            aria-label={t('Teardown steps')}
            className="pe-24 pb-3 ps-4 sm:px-7 lg:hidden rtl:pe-4 rtl:ps-24"
          >
            <div className="relative pt-3">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-[var(--anatomy-line)]"
              />
              <span
                ref={railFillMobileRef}
                aria-hidden="true"
                style={{ transform: 'scaleX(0)' }}
                className="absolute inset-x-0 top-0 h-[3px] origin-left rounded-full bg-[var(--anatomy-blue)]"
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
                        className={`eyebrow grid size-8 place-items-center rounded-full text-[10.5px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--anatomy-blue)] ${
                          active
                            ? 'bg-[var(--anatomy-blue-soft)] font-medium text-[var(--anatomy-blue)]'
                            : 'text-[var(--anatomy-muted)]'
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

export { WASHPART_COUNT };
