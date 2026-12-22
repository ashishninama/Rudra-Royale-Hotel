import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { CORE_PHOTOS } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { HotelPhoto } from './HotelPhoto';

export const Hero: React.FC = () => {
  const { config } = useHotel();
  const c = config.siteContent;
  const phoneHref = `tel:${c.phoneDisplay.replace(/[^\d+]/g, '')}`;
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-charcoal text-ivory"
    >
      {/* Background photograph slot (renders real /images/hero.jpg once added) */}
      <div className="absolute inset-0">
        <HotelPhoto
          slot={CORE_PHOTOS.hero}
          variant="dark"
          priority
          hideCaptionWhenPlaceholder
          className="h-full w-full"
          imgClassName="animate-gentle-zoom"
        />

        {/* Editorial dark gradient overlays for reliable readability while showcasing the real room */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-charcoal/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/88 via-charcoal/50 to-charcoal/10" />

        {/* Subtle architectural brass hairline framing */}
        <div className="pointer-events-none hidden lg:block absolute inset-x-10 top-28 bottom-10 border border-gold/10" />
      </div>

      {/* Top spacer matching sticky header height */}
      <div className="h-24 shrink-0" />

      {/* Center / Left Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
        <div className="max-w-3xl">
          <div className="animate-hero-reveal flex items-center gap-4 mb-7">
            <span className="h-[1px] w-10 bg-gold" />
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
              {c.category} · Navrangpura, Ahmedabad
            </span>
          </div>

          <h1 className="animate-hero-reveal-delay-1 font-serif text-[2.65rem] sm:text-[3.65rem] lg:text-[4.6rem] xl:text-[5.1rem] font-normal leading-[1.08] tracking-[-0.015em] text-ivory">
            {c.heroTitleLine1}
            <br />
            <span className="italic text-ivory/95">{c.heroTitleLine2}</span>
          </h1>

          <p className="animate-hero-reveal-delay-2 mt-7 max-w-xl text-[15px] sm:text-[17px] font-light leading-[1.75] text-ivory/80">
            {c.heroSubtitle}
          </p>

          <div className="animate-hero-reveal-delay-2 mt-10 flex flex-col sm:flex-row sm:items-center gap-4">
            <a
              href="#rooms"
              className="group inline-flex items-center justify-center gap-3 bg-gold px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal transition-all duration-300 hover:bg-gold-light"
            >
              Explore Our Rooms
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <a
              href="#booking"
              className="inline-flex items-center justify-center border border-ivory/40 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-all duration-300 hover:border-gold hover:text-gold"
            >
              Book Your Stay
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Quiet Editorial Metadata Strip */}
      <div className="relative z-10 border-t border-ivory/10">
        <div className="mx-auto flex max-w-[1380px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-5 text-[11px] tracking-[0.16em] uppercase text-ivory/60">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Ashram Road · Ahmedabad 380009</span>
            <span className="hidden sm:inline text-gold/50">•</span>
            <a
              href={phoneHref}
              className="text-ivory/80 transition-colors hover:text-gold"
            >
              {c.phoneDisplay}
            </a>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#about"
              className="group inline-flex items-center gap-2 text-gold hover:text-gold-light transition-colors"
            >
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
