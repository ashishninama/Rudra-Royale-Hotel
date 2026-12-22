import React from 'react';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { CORE_PHOTOS, HOTEL_INFO, NEARBY_LANDMARKS } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { HotelPhoto } from './HotelPhoto';
import { Reveal } from './Reveal';

export const Location: React.FC = () => {
  const { config } = useHotel();
  const c = config.siteContent;
  const addressLines = c.addressText.split('\n').filter((l) => l.trim().length > 0);
  const phoneHref = `tel:${c.phoneDisplay.replace(/[^\d+]/g, '')}`;
  return (
    <section
      id="contact"
      className="relative bg-ivory py-20 sm:py-28 lg:py-36 border-t border-beige-deep/70"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Address + Verified Distances Ledger */}
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Location &amp; Connectivity
              </span>
            </div>

            <h2 className="font-serif text-[2.2rem] sm:text-[2.85rem] lg:text-[3.15rem] font-normal leading-[1.14] text-charcoal">
              {c.locationHeading}
            </h2>

            {/* Address Block */}
            <div className="mt-8 border-l-2 border-gold pl-5 py-1">
              <p className="font-serif text-[19px] text-charcoal mb-2">{c.name}</p>
              <address className="not-italic text-[14.5px] font-light leading-[1.75] text-charcoal/78">
                {addressLines.map((line, i) => (
                  <span key={`${line}-${i}`} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-3.5">
              <a
                href={c.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
              >
                <Navigation className="h-3.5 w-3.5" />
                Get Directions
              </a>

              <a
                href={phoneHref}
                className="inline-flex items-center justify-center gap-2.5 border border-charcoal/30 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:text-gold-deep"
              >
                <Phone className="h-3.5 w-3.5" />
                Call Hotel
              </a>
            </div>

            {/* Verified Exterior Facade Thumbnail for Easy Arrival */}
            <div className="mt-9 border border-beige-deep bg-white p-2">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <HotelPhoto
                  slot={CORE_PHOTOS.exterior}
                  variant="light"
                  className="h-full w-full"
                />
              </div>
              <p className="px-2 pt-2.5 pb-1 text-[11.5px] text-charcoal/65">
                Building frontage — look for the <strong className="text-charcoal">RUDRA ROYALÉ HOTEL</strong> signage directly above Sharma Hyundai Showroom.
              </p>
            </div>

            {/* Nearby Landmarks & Verified Approximate Distances */}
            <div className="mt-12">
              <div className="flex items-center justify-between border-b border-charcoal/20 pb-3 mb-2">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-charcoal">
                  <MapPin className="h-3.5 w-3.5 text-gold-deep" />
                  Nearby Landmarks
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] text-charcoal/50">
                  Approx. Distance
                </span>
              </div>

              <ul className="divide-y divide-beige-deep/80">
                {NEARBY_LANDMARKS.map((landmark) => (
                  <li
                    key={landmark.name}
                    className="flex items-baseline justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-medium text-charcoal">{landmark.name}</p>
                      <p className="text-[11.5px] text-charcoal/55">{landmark.category}</p>
                    </div>
                    <span className="whitespace-nowrap font-serif text-[15px] text-gold-deep">
                      {landmark.distance}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-[11px] text-charcoal/50 leading-relaxed">
                Distances are approximate road estimates from Ashram Road, Navrangpura (380009)
                and may vary depending on route and city traffic.
              </p>
            </div>
          </Reveal>

          {/* Right Column: Embedded Google Map */}
          <Reveal delayMs={120} className="lg:col-span-7 lg:sticky lg:top-28">
            <div className="border border-beige-deep bg-white p-2.5 shadow-[0_24px_60px_rgba(23,23,23,0.06)]">
              <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] bg-beige/40 overflow-hidden">
                <iframe
                  title="Rudra Royale Hotel location map on Ashram Road, Navrangpura, Ahmedabad"
                  src={HOTEL_INFO.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 grayscale-[20%] contrast-[1.03]"
                  allowFullScreen
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 border-t border-beige-deep/70 bg-ivory/60">
                <div className="text-[12.5px] text-charcoal/75">
                  <span className="font-medium text-charcoal">Landmark:</span> Above Sharma
                  Hyundai Showroom, Ashram Road
                </div>
                <a
                  href={HOTEL_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep hover:text-charcoal transition-colors"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
