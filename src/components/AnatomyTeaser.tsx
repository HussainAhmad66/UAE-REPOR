import { ANATOMY_HASH } from '../hooks/useHashRoute';
import { WASHER_IMAGE } from '../data/washerClips';
import { CONTAINER_CLASS, TEXT_LINK_CLASS } from '../data/siteData';
import { useI18n } from '../i18n';
import { Icon } from './Icon';

export function AnatomyTeaser() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="anatomy-teaser-title" className={`${CONTAINER_CLASS} py-6 md:py-10`}>
      <div className="grid items-center gap-5 rounded-[22px] bg-[#e8f0fe] p-4 sm:gap-6 sm:rounded-[28px] sm:p-6 md:grid-cols-2 md:gap-10 md:p-10">
        <div>
          <p className="text-sm font-medium text-[#174ea6]">{t('Anatomy')}</p>
          <h2
            id="anatomy-teaser-title"
            className="mt-2 text-balance text-[22px] leading-[1.2] font-semibold text-[#202124] sm:text-[30px] md:text-[36px] md:leading-tight"
          >
            {t("What's inside a front-load washing machine?")}
          </h2>
          <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-[#3c4043] sm:mt-3 sm:text-base">
            {t(
              'Scroll through a teardown of all 29 parts — from the lid and panels down to the drum, motor and drain pump.'
            )}
          </p>
          <a href={ANATOMY_HASH} className={`${TEXT_LINK_CLASS} mt-2 text-sm sm:mt-3 sm:text-base`}>
            {t('Explore the exploded view')} <Icon name="arrow" size={19} />
          </a>
        </div>

        <div className="grid place-items-center rounded-[16px] bg-white p-3 sm:rounded-[20px] sm:p-5">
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
