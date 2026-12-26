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
  SECTION_TITLE_CLASS,
  TEXT_LINK_CLASS,
  WHATSAPP_HREF,
} from '../data/siteData';
import { useI18n } from '../i18n';
import { Icon } from './Icon';
import { WasherStage } from './WasherStage';

const PAGE_TITLE = 'Inside a front-load washing machine | Fazal A/C Shop';
const PAGE_DESCRIPTION =
  'Scroll through an exploded-view teardown of a front-load washing machine — lid, panels, door seal, drum, motor, pump and frame — and see how our Sharjah workshop checks each part.';

/* Tints borrowed from the existing fault cards so the page shares the site palette. */
const SYSTEM_TINTS = ['bg-[#fce8e6]', 'bg-[#fef7e0]', 'bg-[#e6f4ea]', 'bg-[#e8f0fe]'];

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
            <p className="inline-flex items-center gap-2 rounded-full border border-[#b8cbed] bg-[#e8f0fe] px-3 py-1 text-sm font-semibold text-[#174ea6]">
              <Icon name="tools" size={16} />
              <span>{t('Anatomy')}</span>
            </p>
            <h1 className="mt-4 text-balance text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-[#152c46] sm:text-[50px] lg:text-[62px]">
              {t('Inside a front-load washer')}
            </h1>
            <p className="mt-4 max-w-[64ch] text-pretty text-[15px] leading-relaxed text-[#3c4043] sm:mt-5 sm:text-lg">
              {t(
                'Around two dozen assemblies fit inside one white cabinet. Scroll down to take a front-load washer apart the way our technicians do — then scroll back up and watch every part find its seat again.'
              )}
            </p>
          </div>

          <dl className="hidden shrink-0 grid-cols-3 gap-x-9 border-t border-[#dadce0] pt-5 lg:grid">
            <div>
              <dt className="text-sm text-[#3c4043]">{t('Parts')}</dt>
              <dd className="mt-1 text-[38px] leading-tight font-semibold text-[#0b57d0] tabular-nums">
                {WASHPART_COUNT}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[#3c4043]">{t('Teardown steps')}</dt>
              <dd className="mt-1 text-[38px] leading-tight font-semibold text-[#0b57d0] tabular-nums">
                07
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[#3c4043]">{t('View')}</dt>
              <dd className="mt-1 text-[24px] leading-[1.6] font-medium text-[#202124]">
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
      <figure className="rounded-[22px] bg-[#e8f0fe] p-4 sm:rounded-[28px] sm:p-8">
        <img
          src={WASHER_IMAGE.src}
          alt={t(ANATOMY_IMAGE_ALT)}
          width={WASHER_IMAGE.width}
          height={WASHER_IMAGE.height}
          referrerPolicy="no-referrer"
          decoding="async"
          className="mx-auto block h-auto w-full max-w-[900px]"
        />
        <figcaption className="mt-4 text-center text-sm text-[#3c4043]">
          {t('Dashed lines show how the parts fit together.')}
        </figcaption>
      </figure>

      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ANATOMY_CHAPTERS.slice(1).map((chapter) => (
          <li key={chapter.id} className="rounded-[22px] bg-[#f8f9fa] p-5 sm:p-6">
            <p className="text-sm font-semibold text-[#174ea6]">
              {t('Step {step}', { step: chapter.step })}
            </p>
            <h3 className="mt-1.5 text-xl leading-snug font-semibold text-[#202124]">{t(chapter.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3c4043]">{t(chapter.body)}</p>
          </li>
        ))}
      </ol>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ANATOMY_PINS.map((pin, index) => (
          <li key={pin.label} className="flex items-start gap-3 rounded-2xl bg-[#f8f9fa] p-4">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-xs font-semibold text-[#174ea6]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>
              <span className="block text-[15px] leading-snug font-medium text-[#202124]">{t(pin.label)}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-[#3c4043]">{t(pin.note)}</span>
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
    <section id="systems" aria-labelledby="systems-title" className={`${CONTAINER_CLASS} scroll-mt-28 py-10 sm:scroll-mt-32 sm:py-14 md:py-20`}>
      <div className="max-w-[46rem]">
        <p className="text-sm font-medium text-[#0b57d0]">{t('What we check')}</p>
        <h2
          id="systems-title"
          className={`${SECTION_TITLE_CLASS} mt-2 text-[#152c46] font-bold`}
        >
          {t('Six systems, one machine')}
        </h2>
        <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-[#3c4043] sm:text-base">
          {t(
            'Every fault we see in Sharjah traces back to one of these groups of parts. Pick the one that matches the symptom and see the repair it points to.'
          )}
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-6">
        {ANATOMY_SYSTEMS.map((system, index) => (
          <li
            key={system.title}
            className={`flex flex-col rounded-[22px] p-5 sm:rounded-[28px] sm:p-6 ${SYSTEM_TINTS[index % SYSTEM_TINTS.length]}`}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-white/70 text-[#202124]">
              <Icon name={system.icon} size={20} />
            </span>
            <h3 className="mt-4 text-[22px] leading-snug font-semibold text-[#202124] sm:text-2xl">
              {t(system.title)}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3c4043] sm:text-[13px]">{t(system.parts)}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#202124] sm:text-[15px]">{t(system.body)}</p>
            <a href={system.href} className={`${TEXT_LINK_CLASS} mt-auto pt-4 text-sm sm:text-base`}>
              {t(system.linkLabel)} <Icon name="arrow" size={19} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RepairCta() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="anatomy-cta-title" className={`${CONTAINER_CLASS} pb-12 md:pb-24`}>
      <div className="grid items-center gap-6 rounded-[22px] bg-[#e8f0fe] p-5 sm:rounded-[28px] sm:p-6 md:grid-cols-2 md:gap-10 md:p-10">
        <div>
          <h2
            id="anatomy-cta-title"
            className="text-balance text-[26px] leading-[1.2] font-semibold text-[#202124] sm:text-[34px] md:text-[40px]"
          >
            {t('Something does not sound right inside your washer?')}
          </h2>
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#3c4043] sm:text-base">
            {t(
              'Tell us what you notice — a leak, a noise at spin, or water left in the drum. We pick up your washer in Sharjah, inspect it, and quote before any repair starts.'
            )}
          </p>
          <p className="mt-4 text-sm font-medium text-[#174ea6]">{t('50+ years of repair experience')}</p>
        </div>

        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:flex-wrap md:flex-col md:items-start xl:flex-row xl:items-center">
          <a href={PHONE_HREF} className={`${PRIMARY_BUTTON_CLASS} min-h-11 gap-2 px-5 text-sm whitespace-nowrap sm:min-h-12 sm:px-6`}>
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
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#16a34a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#15803d] sm:min-h-12 sm:px-6"
          >
            <Icon name="whatsapp" size={18} /> {t('WhatsApp')}
          </a>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1">
        <a href="#machine-types" className={`${TEXT_LINK_CLASS} text-sm sm:text-base`}>
          {t('Washer types we repair')} <Icon name="arrow" size={19} />
        </a>
        <a href="#services" className={`${TEXT_LINK_CLASS} text-sm sm:text-base`}>
          {t('Back to repair services')} <Icon name="arrow" size={19} />
        </a>
      </div>
    </section>
  );
}
