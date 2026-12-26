import { ANATOMY_HASH } from '../hooks/useHashRoute';
import { WASHER_IMAGE } from '../data/washerClips';
import { CONTAINER_CLASS, TEXT_LINK_CLASS } from '../data/siteData';
import { useI18n } from '../i18n';
import { Icon } from './Icon';

export function AnatomyTeaser() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="anatomy-teaser-title" className={`${CONTAINER_CLASS} py-6 md:py-10`}>
      <div className="grid items-center gap-6 overflow-hidden rounded-[24px] border border-[#dadce0] bg-[#f8f9fa] p-4 sm:rounded-[28px] sm:p-7 md:grid-cols-[1.05fr_1fr] md:gap-10 md:p-10">
        <div className="order-2 md:order-1">
          <p className="eyebrow text-[11px] font-medium text-[#0b57d0]">{t('Anatomy')}</p>
          <h2
            id="anatomy-teaser-title"
            className="mt-2.5 text-balance text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-[#14213a] sm:text-[34px] md:text-[40px]"
          >
            {t("What's inside a front-load washing machine?")}
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-[#3c4043] sm:text-base">
            {t(
              'Scroll through a teardown of all 29 parts — from the lid and panels down to the drum, motor and drain pump.'
            )}
          </p>
          <a href={ANATOMY_HASH} className={`${TEXT_LINK_CLASS} mt-3 text-sm sm:mt-4 sm:text-base`}>
            {t('Explore the exploded view')} <Icon name="arrow" size={19} />
          </a>
        </div>

        <div className="order-1 grid place-items-center overflow-hidden rounded-[18px] border border-[#e3eaf3] bg-white p-3 sm:rounded-[22px] sm:p-5 md:order-2">
          <img
            src={WASHER_IMAGE.src}
            alt=""
            aria-hidden="true"
            width={WASHER_IMAGE.width}
            height={WASHER_IMAGE.height}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="block h-auto w-full max-w-[520px]"
          />
        </div>
      </div>
    </section>
  );
}
