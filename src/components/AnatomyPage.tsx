import { useEffect } from 'react';
import { usePrefersReducedMotion } from '../hooks/useHashRoute';
import {
  ANATOMY_CHAPTERS,
  ANATOMY_IMAGE_ALT,
  ANATOMY_PINS,
  ANATOMY_SYSTEMS,
  WASHPART_COUNT,
} from '../data/washerAnatomy';
import { WASHER_IMAGE } from '../data/washerClips';
import {
  CONTAINER_CLASS,
  PHONE_DISPLAY,
  PHONE_HREF,
  PRIMARY_BUTTON_CLASS,
  TEXT_LINK_CLASS,
  WHATSAPP_HREF,
} from '../data/siteData';
import { useI18n } from '../i18n';
import { Icon } from './Icon';
import { WasherStage } from './WasherStage';

const PAGE_TITLE = 'Inside a front-load washing machine | Fazal A/C Shop';
const PAGE_DESCRIPTION =
  'Scroll through an exploded-view teardown of a front-load washing machine — lid, panels, door seal, drum, motor, pump and frame — and see how our Sharjah workshop checks each part.';

export function AnatomyPage() {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const meta = document.head.querySelector('meta[name="description"]');
    const previousTitle = document.title;
    const previousDescription = meta?.getAttribute('content') ?? '';
    document.title = PAGE_TITLE;
    meta?.setAttribute('content', PAGE_DESCRIPTION);
    return () => {
      document.title = previousTitle;
      if (meta) meta.setAttribute('content', previousDescription);
    };
  }, []);

  return (
    <>
      <header className={`${CONTAINER_CLASS} pt-7 pb-5 sm:pt-12 sm:pb-7 md:pb-9`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-[58rem]">
            <p className="eyebrow flex items-center gap-2.5 text-[11px] font-medium text-[var(--anatomy-blue)]">
              <span>{t('Field manual')}</span>
              <span aria-hidden="true" className="h-px w-6 bg-[var(--anatomy-line)]" />
              <span className="text-[var(--anatomy-muted)]">{t('Front-load washer')}</span>
            </p>
            <h1 className="mt-3.5 text-balance text-[34px] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--anatomy-ink)] sm:text-[52px] lg:text-[66px]">
              {t('Inside a front-load washer')}
            </h1>
            <p className="mt-4 max-w-[64ch] text-pretty text-[15px] leading-relaxed text-[var(--anatomy-muted)] sm:mt-5 sm:text-lg">
              {t(
                'Around two dozen assemblies fit inside one white cabinet. Scroll down to take a front-load washer apart the way our technicians do — then scroll back up and watch every part find its seat again.'
              )}
            </p>
          </div>

          <dl className="hidden shrink-0 grid-cols-3 gap-x-9 border-t border-[var(--anatomy-line)] pt-5 lg:grid">
            <div>
              <dt className="eyebrow text-[10px] font-medium text-[var(--anatomy-muted)]">{t('Parts')}</dt>
              <dd className="mt-1.5 text-[28px] leading-none font-semibold tracking-tight text-[var(--anatomy-ink)] tabular-nums">
                {WASHPART_COUNT}
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-[10px] font-medium text-[var(--anatomy-muted)]">{t('Teardown steps')}</dt>
              <dd className="mt-1.5 text-[28px] leading-none font-semibold tracking-tight text-[var(--anatomy-ink)] tabular-nums">
                07
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-[10px] font-medium text-[var(--anatomy-muted)]">{t('View')}</dt>
              <dd className="mt-1.5 text-[20px] leading-[1.4] font-medium text-[var(--anatomy-ink)]">
                {t('Isometric')}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      {reduced ? <StaticAnatomy /> : <WasherStage />}

      <SystemsSection />
      <RepairCta />
    </>
  );
}

function StaticAnatomy() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="anatomy-static-title" className={`${CONTAINER_CLASS} pb-10 md:pb-16`}>
      <h2 id="anatomy-static-title" className="sr-only">
        {t('Exploded view of a front-load washing machine')}
      </h2>
      <figure className="rounded-[24px] border border-[var(--anatomy-line)] bg-[linear-gradient(180deg,#fcfdfe_0%,#eef3f9_100%)] p-4 sm:p-8">
        <img
          src={WASHER_IMAGE.src}
          alt={t(ANATOMY_IMAGE_ALT)}
          width={WASHER_IMAGE.width}
          height={WASHER_IMAGE.height}
          referrerPolicy="no-referrer"
          decoding="async"
          className="mx-auto block h-auto w-full max-w-[900px]"
        />
        <figcaption className="eyebrow mt-4 text-center text-[10.5px] text-[var(--anatomy-muted)]">
          {t('Exploded isometric view · assembly guides shown dashed')}
        </figcaption>
      </figure>

      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ANATOMY_CHAPTERS.slice(1).map((chapter) => (
          <li key={chapter.id} className="rounded-[20px] border border-[var(--anatomy-line)] bg-white p-5">
            <p className="eyebrow text-[10.5px] font-medium text-[var(--anatomy-blue)]">
              {t('Step {step}', { step: chapter.step })}
            </p>
            <h3 className="mt-2 text-xl leading-snug font-medium text-[var(--anatomy-ink)]">{t(chapter.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--anatomy-muted)]">{t(chapter.body)}</p>
          </li>
        ))}
      </ol>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ANATOMY_PINS.map((pin, index) => (
          <li key={pin.label} className="flex items-start gap-3 rounded-[16px] bg-[var(--anatomy-mist)] p-4">
            <span className="eyebrow mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--anatomy-blue-soft)] text-[10.5px] font-medium text-[var(--anatomy-blue)]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>
              <span className="block text-[15px] leading-snug font-medium text-[var(--anatomy-ink)]">{t(pin.label)}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-[var(--anatomy-muted)]">{t(pin.note)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SystemsSection() {
  const { t } = useI18n();
  return (
    <section
      id="systems"
      aria-labelledby="systems-title"
      className="scroll-mt-28 border-t border-[var(--anatomy-line)] bg-[var(--anatomy-mist)] py-12 sm:scroll-mt-32 md:py-20"
    >
      <div className={CONTAINER_CLASS}>
        <div className="max-w-[46rem]">
          <p className="eyebrow text-[11px] font-medium text-[var(--anatomy-blue)]">{t('What we check')}</p>
          <h2
            id="systems-title"
            className="mt-3 text-balance text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--anatomy-ink)] sm:text-[38px] md:text-[46px]"
          >
            {t('Six systems, one machine')}
          </h2>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-[var(--anatomy-muted)] sm:text-base">
            {t(
              'Every fault we see in Sharjah traces back to one of these groups of parts. Pick the one that matches the symptom and see the repair it points to.'
            )}
          </p>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-5">
          {ANATOMY_SYSTEMS.map((system) => (
            <li
              key={system.title}
              className="flex flex-col rounded-[22px] border border-[var(--anatomy-line)] bg-white p-5 sm:p-6"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[var(--anatomy-blue-soft)] text-[var(--anatomy-blue)]">
                <Icon name={system.icon} size={20} />
              </span>
              <h3 className="mt-4 text-[21px] leading-snug font-medium text-[var(--anatomy-ink)]">
                {t(system.title)}
              </h3>
              <p className="eyebrow mt-1.5 text-[10px] leading-[1.7] text-[var(--anatomy-muted)]">
                {t(system.parts)}
              </p>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--anatomy-muted)]">{t(system.body)}</p>
              <a href={system.href} className={`${TEXT_LINK_CLASS} mt-auto pt-4 text-sm`}>
                {t(system.linkLabel)} <Icon name="arrow" size={18} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RepairCta() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="anatomy-cta-title" className={`${CONTAINER_CLASS} py-12 md:py-20`}>
      <div className="grid items-center gap-5 rounded-[24px] border border-[var(--anatomy-line)] bg-white p-5 sm:rounded-[28px] sm:p-8 md:grid-cols-[1.3fr_1fr] md:gap-10 md:p-12">
        <div>
          <p className="eyebrow text-[11px] font-medium text-[var(--anatomy-blue)]">{t('Sharjah workshop')}</p>
          <h2
            id="anatomy-cta-title"
            className="mt-3 text-balance text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--anatomy-ink)] sm:text-[34px] md:text-[40px]"
          >
            {t('Something does not sound right inside your washer?')}
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-[var(--anatomy-muted)] sm:text-base">
            {t(
              'Tell us what you notice — a leak, a noise at spin, or water left in the drum. We pick up your washer in Sharjah, inspect it, and quote before any repair starts.'
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col md:items-stretch">
          <a href={PHONE_HREF} className={`${PRIMARY_BUTTON_CLASS} min-h-12 gap-2 px-6 text-sm`}>
            <Icon name="phone" size={18} />
            <span>{t('Call to book')}</span>
            <bdi dir="ltr" className="font-normal opacity-90">
              {PHONE_DISPLAY}
            </bdi>
          </a>
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--anatomy-line)] bg-white px-6 text-sm font-medium text-[var(--anatomy-ink)] transition-colors hover:bg-[var(--anatomy-mist)]"
          >
            <Icon name="whatsapp" size={18} /> {t('WhatsApp')}
          </a>
          <a href="#services" className={`${TEXT_LINK_CLASS} min-h-11 justify-center text-sm md:mt-1`}>
            {t('Back to repair services')} <Icon name="arrow" size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
