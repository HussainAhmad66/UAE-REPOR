import {
  CONTAINER_CLASS,
  MAP_EMBED_URL,
  MAP_SEARCH_URL,
  NAV_GROUPS,
  PHONE_DISPLAY,
  PHONE_HREF,
  PRIMARY_BUTTON_CLASS,
  TEXT_LINK_CLASS,
} from '../data/siteData';
import { BrandMark, Icon } from './Icon';

export function Footer() {
  return (
    <footer className="bg-[#f8f9fa]">
      <div className={`${CONTAINER_CLASS} py-9`}>
        <section
          aria-labelledby="contact-title"
          className="mb-8 grid gap-5 overflow-hidden rounded-[22px] border border-[#d3e3fd] bg-[#e8f0fe] p-4 sm:gap-6 sm:rounded-[28px] sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-center"
        >
          <div>
            <h2
              id="contact-title"
              className="text-[24px] leading-tight font-semibold text-[#152c46] sm:text-[36px]"
            >
              Washing machine repair in Sharjah
            </h2>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#3c4043] sm:mt-3 sm:text-base">
              Call Fazal A/C Shop to tell us what’s wrong and arrange pickup or return in Sharjah.
            </p>
            <div className="mt-4 flex flex-col items-start gap-y-2 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
              <a href={PHONE_HREF} className={`${PRIMARY_BUTTON_CLASS} w-full gap-2 sm:w-auto`}>
                <Icon name="phone" size={19} />
                <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
              </a>
              <a
                href={MAP_SEARCH_URL}
                className={`${TEXT_LINK_CLASS} w-fit text-sm`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="pin" size={18} /> View Sharjah on Google Maps
              </a>
            </div>
          </div>

          <figure className="overflow-hidden rounded-[16px] border border-[#ccd9e9] bg-white sm:rounded-[20px]">
            <iframe
              title="Google Maps showing the Sharjah service area"
              src={MAP_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[220px] w-full border-0 sm:h-[280px]"
            />
            <figcaption className="px-3.5 py-2 text-xs text-[#3c4043] sm:px-4 sm:py-2.5 sm:text-sm">
              Service area: Sharjah, United Arab Emirates
            </figcaption>
          </figure>
        </section>

        <div className="grid grid-cols-1 gap-6 border-y border-[#dadce0] py-7 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.name}>
              <h2 className="mb-2 font-medium">{group.name}</h2>
              {group.links.map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  className="flex min-h-11 w-fit items-center text-sm text-[#3c4043] hover:underline"
                >
                  {label}
                </a>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5">
          <a href="#top" className="flex min-h-11 items-center">
            <BrandMark />
          </a>
          <p className="flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-[#3c4043]">
            Washing machine repair in Sharjah, UAE
          </p>
        </div>
      </div>
    </footer>
  );
}
