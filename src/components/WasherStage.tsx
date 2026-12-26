import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { WASHER_CLIPS, WASHER_IMAGE } from '../data/washerClips';
import { ANATOMY_CHAPTERS, ANATOMY_PINS, WASHER_PARTS } from '../data/washerAnatomy';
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

interface DiagramLayersProps {
  ready: boolean;
  registerLayer: (id: string, el: HTMLDivElement | null) => void;
  guidesRef: RefObject<HTMLDivElement | null>;
  shadowRef: RefObject<HTMLDivElement | null>;
}

/**
 * Memoised so chapter/state updates during scrolling never re-render the 29
 * clipped layers that GSAP is animating.
 */
const DiagramLayers = memo(function DiagramLayers({
  ready,
  registerLayer,
  guidesRef,
  shadowRef,
}: DiagramLayersProps) {
  const guide = WASHER_CLIPS.guides;
  const url = `url("${WASHER_IMAGE.src}")`;

  return (
    <>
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
          willChange: 'transform, opacity',
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(60,64,67,0.34) 0%, rgba(60,64,67,0.16) 38%, rgba(60,64,67,0) 70%)',
        }}
      />

      {WASHER_PARTS.map((part) => {
        const clip = WASHER_CLIPS[part.id];
        if (!clip) return null;
        const clipPath = `path('${clip.d}')`;
        return (
          <div
            key={part.id}
            ref={(el) => registerLayer(part.id, el)}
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
              willChange: 'transform',
              opacity: ready ? 1 : 0,
            }}
          />
        );
      })}

      {/* Dashed assembly guide lines from the source drawing */}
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
          backgroundImage: url,
          backgroundSize: `${SRC_W}px ${SRC_H}px`,
          backgroundPosition: `${-guide.x}px ${-guide.y}px`,
          backgroundRepeat: 'no-repeat',
          clipPath: `path('${guide.d}')`,
          WebkitClipPath: `path('${guide.d}')`,
          opacity: 0,
        }}
      />
    </>
  );
});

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
  const railFillRef = useRef<HTMLSpanElement>(null);

  const [fit, setFit] = useState<Fit>({ k: 0, ox: 0, oy: 0 });
  const [ready, setReady] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);

  const chapter = ANATOMY_CHAPTERS[chapterIndex];

  const registerLayer = useCallback((id: string, el: HTMLDivElement | null) => {
    layerRefs.current[id] = el;
  }, []);

  // ── Fit the 1152×864 canvas inside the diagram card ───────────────────
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      const rect = viewport.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      // Keep a strip at the bottom of the card clear for the caption.
      const captionPad = rect.width >= 640 ? 30 : 0;
      const usableH = rect.height - captionPad;
      const k = Math.min(rect.width / SRC_W, usableH / SRC_H);
      const next: Fit = {
        k,
        ox: (rect.width - SRC_W * k) / 2,
        oy: (usableH - SRC_H * k) / 2,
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
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const mm = gsap.matchMedia();

    const buildScene = (isCompact: boolean) =>
      gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: isCompact ? 0.35 : 0.8,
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
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: end - start,
              ease: part.ease ?? 'power2.inOut',
            },
            start
          );
        }

        // Camera eases back from the assembled machine to the full exploded layout.
        if (cameraRef.current) {
          tl.fromTo(
            cameraRef.current,
            { scale: isCompact ? 1.85 : 1.55 },
            { scale: 1, duration: isCompact ? 0.12 : 0.11, ease: 'power2.inOut' },
            0.02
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

    mm.add('(prefers-reduced-motion: no-preference) and (max-width: 767px)', () => buildScene(true));
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => buildScene(false));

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
    const top = section.offsetTop + scrollable * progress;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo({ top });
      window.requestAnimationFrame(() => {
        root.style.scrollBehavior = previous;
      });
      return;
    }
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const isFinalChapter = chapter.chips.length === 0;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="anatomy-scene-title"
      className="relative h-[620svh] bg-white"
    >
      <h2 id="anatomy-scene-title" className="sr-only">
        {t('Scroll-driven teardown of a front-load washing machine')}
      </h2>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="mx-auto flex h-full w-full max-w-[1360px] flex-col px-4 pt-[calc(var(--header-h,64px)+6px)] sm:px-8 sm:pt-[calc(var(--header-h,64px)+10px)] lg:pt-[calc(var(--header-h,64px)+14px)] short-landscape:pt-[calc(var(--header-h,64px)+4px)]">
          {/* ── Centred chapter narrative ─────────────────────────────── */}
          <div className="shrink-0">
            <div
              key={chapter.id}
              className="mx-auto flex h-[196px] max-w-[1060px] flex-col items-center justify-center text-center motion-safe:animate-[anatomy-chapter-in_0.45s_cubic-bezier(0.16,1,0.3,1)_both] sm:h-[140px] lg:h-[208px] lg:[@media(max-height:839px)]:h-[152px] short-landscape:h-[104px]"
            >
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
                <p className="text-sm font-medium text-[#0b57d0]">
                  {t('Step {step} of {total}', { step: chapter.step, total: LAST_CHAPTER })}
                </p>

                {chapter.chips.length > 0 ? (
                  <ul
                    className="hidden flex-wrap items-center justify-center gap-1.5 lg:flex short-landscape:hidden!"
                    aria-label={t('Parts in this step')}
                  >
                    {chapter.chips.map((chip) => (
                      <li
                        key={chip}
                        className="rounded-full bg-[#f1f3f4] px-3 py-1 text-[13px] leading-none text-[#3c4043]"
                      >
                        {t(chip)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul
                    className="hidden flex-wrap items-center justify-center gap-1.5 lg:flex short-landscape:hidden!"
                    aria-label={t('Inspection points')}
                  >
                    {ANATOMY_PINS.map((pin, index) => (
                      <li
                        key={pin.label}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f3f4] px-3 py-1 text-[13px] leading-none text-[#3c4043]"
                      >
                        <span className="font-semibold text-[#0b57d0]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {t(pin.label)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <h3 className="mt-2 text-balance text-[24px] leading-[1.15] font-semibold tracking-[-0.01em] text-[#202124] sm:mt-2.5 sm:text-[32px] lg:text-[38px] short-landscape:mt-1 short-landscape:text-[20px]!">
                {t(chapter.title)}
              </h3>

              <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#3c4043] sm:mt-2.5 sm:text-[15px] lg:text-base short-landscape:hidden!">
                {t(chapter.body)}
              </p>

              {isFinalChapter ? (
                <ul
                  className="mt-3 hidden max-w-[1040px] grid-cols-2 gap-x-6 gap-y-1 text-start lg:grid xl:grid-cols-4 [@media(max-height:839px)]:hidden! short-landscape:hidden!"
                  aria-label={t('Inspection notes')}
                >
                  {ANATOMY_PINS.map((pin, index) => (
                    <li key={pin.label} className="text-[12.5px] leading-[1.45] text-[#3c4043]">
                      <span className="font-semibold text-[#0b57d0]">
                        {String(index + 1).padStart(2, '0')}
                      </span>{' '}
                      {t(pin.note)}
                    </li>
                  ))}
                </ul>
              ) : null}

              {chapterIndex === 0 ? (
                <p className="mt-2.5 hidden items-center gap-1.5 text-sm font-medium text-[#0b57d0] lg:inline-flex short-landscape:hidden!">
                  <span className="motion-safe:animate-[anatomy-scroll-cue_1.8s_ease-in-out_infinite]">
                    <Icon name="down" size={18} />
                  </span>
                  {t('Scroll to disassemble')}
                </p>
              ) : null}
            </div>
          </div>

          {/* ── Centred diagram card ──────────────────────────────────── */}
          <div
            ref={viewportRef}
            className="relative mt-1 mb-1 min-h-0 w-full flex-1 overflow-hidden rounded-[22px] bg-[#e8f0fe] sm:mt-2 sm:mb-2 sm:rounded-[28px]"
          >
            <div
              ref={cameraRef}
              className="absolute inset-0"
              style={{ transformOrigin: '50% 50%', willChange: 'transform' }}
            >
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
                <DiagramLayers
                  ready={ready}
                  registerLayer={registerLayer}
                  guidesRef={guidesRef}
                  shadowRef={shadowRef}
                />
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

            <p className="pointer-events-none absolute inset-x-4 bottom-3 z-30 hidden text-center text-xs leading-snug text-[#3c4043] sm:bottom-4 sm:block short-landscape:hidden!">
              {t('Dashed lines show how the parts fit together.')}
            </p>
          </div>

          {/* ── Centred step rail ─────────────────────────────────────── */}
          <nav
            aria-label={t('Teardown steps')}
            className="mx-auto w-full max-w-[720px] shrink-0 px-12 pb-3 sm:px-16 sm:pb-4 xl:max-w-[880px] xl:px-0 short-landscape:hidden!"
          >
            <div className="relative mb-2 h-1 overflow-hidden rounded-full bg-[#dadce0]">
              <span
                ref={railFillRef}
                aria-hidden="true"
                style={{ transform: 'scaleX(0)' }}
                className="absolute inset-0 origin-left rounded-full bg-[#0b57d0] will-change-transform"
              />
            </div>
            <ol className="grid grid-cols-8 gap-0.5 sm:gap-2">
              {ANATOMY_CHAPTERS.map((item, index) => {
                const active = index === chapterIndex;
                return (
                  <li key={item.id} className="flex">
                    <button
                      type="button"
                      onClick={() => goToChapter(index)}
                      aria-current={active ? 'step' : undefined}
                      aria-label={t('Step {step}: {title}', { step: item.step, title: t(item.title) })}
                      className="group flex min-h-10 w-full flex-col items-center gap-1 rounded-xl px-0.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b57d0] sm:min-h-11"
                    >
                      <span
                        className={`grid size-7 place-items-center rounded-full text-xs tabular-nums transition-colors ${
                          active
                            ? 'bg-[#d3e3fd] font-semibold text-[#041e49]'
                            : 'font-medium text-[#3c4043] group-hover:bg-[#f1f3f4]'
                        }`}
                      >
                        {item.step}
                      </span>
                      <span
                        className={`hidden text-center text-[12px] leading-[1.25] sm:block ${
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
