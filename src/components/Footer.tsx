import React from 'react';
import { ExternalLink, MapPin, Phone, SlidersHorizontal } from 'lucide-react';
import { HOTEL_INFO, SOCIAL_LINKS } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { BrandMark } from './BrandMark';

const FOOTER_NAV = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Rooms & Suites', href: '#rooms' },
  { label: 'Dining', href: '#dining' },
  { label: 'Amenities', href: '#amenities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Guest Reviews', href: '#reviews' },
  { label: 'Contact & Location', href: '#contact' },
];

export const Footer: React.FC = () => {
  const { config, openAdminPage } = useHotel();
  const c = config.siteContent;
  const addressLines = c.addressText.split('\n').filter((l) => l.trim().length > 0);
  const phoneHref = `tel:${c.phoneDisplay.replace(/[^\d+]/g, '')}`;
  const verifiedSocials = SOCIAL_LINKS.filter((s) => s.verified && s.url.trim().length > 0);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-ivory border-t border-gold/25">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-ivory/12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <a href="#home" className="inline-flex items-center gap-3.5">
              <BrandMark className="h-10 w-10" />
              <div className="flex flex-col leading-none">
                <span className="font-serif text-[18px] tracking-[0.22em] text-ivory">
                  {c.shortName || HOTEL_INFO.shortName}
                </span>
                <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.38em] text-gold">
                  {c.subName || HOTEL_INFO.subName}
                </span>
              </div>
            </a>

            <p className="mt-6 max-w-sm text-[14px] font-light leading-[1.82] text-ivory/65">
              {c.footerDescription}
            </p>

            <p className="mt-6 font-serif italic text-[17px] text-gold-light">
              “{c.tagline}”
            </p>

            {verifiedSocials.length > 0 && (
              <div className="mt-6 flex items-center gap-4">
                {verifiedSocials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-ivory/20 px-3.5 py-1.5 text-[10.5px] uppercase tracking-[0.18em] text-ivory/75 hover:border-gold hover:text-gold transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.26em] text-gold mb-6">
              Explore
            </h3>
            <ul className="space-y-3">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[13.5px] font-light text-ivory/70 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.26em] text-gold mb-6">
              Contact &amp; Address
            </h3>

            <div className="space-y-5 text-[13.5px] font-light text-ivory/72">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-1 stroke-[1.5]" />
                <address className="not-italic leading-[1.75]">
                  {addressLines.map((line, i) => (
                    <span key={`${line}-${i}`} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold shrink-0 stroke-[1.5]" />
                <a
                  href={phoneHref}
                  className="text-ivory/90 hover:text-gold transition-colors"
                >
                  {c.phoneDisplay}
                </a>
              </div>

              <div className="pt-2">
                <a
                  href={c.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-b border-gold/55 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:text-gold-light"
                >
                  Google Maps Directions
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Admin Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 text-[12px] text-ivory/48">
          <p>
            © {currentYear} {HOTEL_INFO.name}. All rights reserved.
          </p>

          <a
            href="#/admin"
            onClick={(e) => {
              e.preventDefault();
              openAdminPage();
            }}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-ivory/50 transition-colors hover:text-gold"
          >
            <SlidersHorizontal className="h-3 w-3" />
            Admin Dashboard
          </a>
        </div>
      </div>
    </footer>
  );
};
