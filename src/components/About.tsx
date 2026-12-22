import React from 'react';
import { Check } from 'lucide-react';
import { CORE_PHOTOS, HOTEL_INFO } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { HotelPhoto } from './HotelPhoto';
import { Reveal } from './Reveal';

export const About: React.FC = () => {
  const { config } = useHotel();
  const c = config.siteContent;
  return (
    <section id="about" className="relative bg-ivory py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Asymmetric Left Image Composition */}
          <Reveal className="lg:col-span-6">
            <div className="relative pb-16 sm:pb-24 pr-5 sm:pr-10">
              <div className="relative aspect-[4/3] w-full border border-beige-deep/70 bg-white p-2.5 shadow-[0_24px_60px_rgba(23,23,23,0.06)]">
                <HotelPhoto
                  slot={CORE_PHOTOS.aboutMain}
                  variant="light"
                  className="h-full w-full"
                />
              </div>

              {/* Offset Secondary Inset Frame */}
              <div className="absolute right-0 bottom-0 w-[56%] sm:w-[48%] max-w-[300px] aspect-[3/2] border border-beige-deep bg-white p-2 shadow-[0_20px_50px_rgba(23,23,23,0.12)]">
                <HotelPhoto
                  slot={CORE_PHOTOS.aboutInset}
                  variant="beige"
                  minimal
                  className="h-full w-full"
                />
              </div>

              {/* Vertical Caption Note */}
              <div className="hidden sm:flex items-center gap-3 absolute -left-3 bottom-24 -rotate-90 origin-left">
                <span className="h-[1px] w-8 bg-gold" />
                <span className="text-[10px] uppercase tracking-[0.26em] text-charcoal/55 whitespace-nowrap">
                  Ashram Road · Navrangpura
                </span>
              </div>
            </div>
          </Reveal>

          {/* Editorial Right Copy */}
          <Reveal delayMs={120} className="lg:col-span-6 lg:pl-4">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                About The Hotel
              </span>
            </div>

            <h2 className="font-serif text-[2.25rem] sm:text-[2.95rem] lg:text-[3.35rem] font-normal leading-[1.14] text-charcoal">
              {c.aboutHeading}
            </h2>

            <p className="mt-7 text-[15.5px] sm:text-[16.5px] font-light leading-[1.85] text-charcoal/78 max-w-xl">
              {c.aboutParagraph}
            </p>

            {/* Hairline Editorial Highlights List */}
            <div className="mt-10 border-t border-beige-deep pt-8">
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-charcoal/55">
                Property Highlights
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {HOTEL_INFO.aboutHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 border-b border-beige-deep/70 pb-3.5 text-[14px] text-charcoal/88"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-gold/55 text-gold-deep">
                      <Check className="h-3 w-3 stroke-[2]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quiet Location Fact Line */}
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 text-[13px] text-charcoal/70">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-gold-deep">
                  Classification
                </span>
                <span className="font-serif text-lg text-charcoal">{c.category}</span>
              </div>
              <span className="hidden sm:block h-8 w-[1px] bg-beige-deep" />
              <div>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-gold-deep">
                  Location
                </span>
                <span className="font-serif text-lg text-charcoal">
                  Navrangpura, Ahmedabad
                </span>
              </div>
              <span className="hidden sm:block h-8 w-[1px] bg-beige-deep" />
              <div>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-gold-deep">
                  Front Desk
                </span>
                <span className="font-serif text-lg text-charcoal">24-Hour Assistance</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
