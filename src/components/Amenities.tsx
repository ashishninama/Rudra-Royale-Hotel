import React from 'react';
import {
  Briefcase,
  Car,
  Clock,
  ConciergeBell,
  Cross,
  Flame,
  Laptop,
  ShieldAlert,
  Shirt,
  Snowflake,
  Stethoscope,
  Utensils,
  Wifi,
} from 'lucide-react';
import { AMENITIES } from '../data/hotelData';
import type { AmenityItem } from '../types/hotel';
import { Reveal } from './Reveal';

const iconMap: Record<AmenityItem['iconKey'], React.ComponentType<{ className?: string }>> = {
  wifi: Wifi,
  ac: Snowflake,
  parking: Car,
  desk24: Clock,
  roomService: Utensils,
  laundry: Shirt,
  butler: ConciergeBell,
  luggage: Briefcase,
  doctor: Stethoscope,
  geyser: Flame,
  workDesk: Laptop,
  smoke: ShieldAlert,
  firstAid: Cross,
};

export const Amenities: React.FC = () => {
  return (
    <section
      id="amenities"
      className="relative bg-charcoal text-ivory py-20 sm:py-28 lg:py-36 overflow-hidden"
    >
      {/* Subtle vertical architectural hairline accents */}
      <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-[8%] w-[1px] bg-ivory/[0.04]" />
      <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-[8%] w-[1px] bg-ivory/[0.04]" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-14 lg:pb-16 border-b border-ivory/12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold">
                Hotel Amenities
              </span>
            </div>
            <h2 className="font-serif text-[2.25rem] sm:text-[2.95rem] lg:text-[3.35rem] font-normal leading-[1.12] text-ivory">
              Essential Comforts for a
              <br />
              <span className="italic text-ivory/92">Seamless Stay</span>
            </h2>
          </div>

          <p className="max-w-sm text-[14.5px] font-light leading-[1.78] text-ivory/65">
            Every listed facility supports a practical, comfortable, and well-assisted stay for
            business and leisure travellers in Ahmedabad.
          </p>
        </Reveal>

        {/* Open Hairline Matrix (Editorial style, not bulky cards) */}
        <Reveal delayMs={100}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-l border-ivory/10">
            {AMENITIES.map((amenity) => {
              const Icon = iconMap[amenity.iconKey];
              return (
                <div
                  key={amenity.id}
                  className="group relative border-r border-b border-ivory/10 px-7 py-9 transition-colors duration-300 hover:bg-charcoal-soft/70"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <Icon className="h-5 w-5 text-gold stroke-[1.4] transition-transform duration-300 group-hover:scale-110" />
                    <span className="h-[1px] w-6 bg-gold/25 transition-all duration-300 group-hover:w-10 group-hover:bg-gold" />
                  </div>
                  <h3 className="font-serif text-[1.28rem] font-normal text-ivory transition-colors duration-300 group-hover:text-gold-light">
                    {amenity.name}
                  </h3>
                  <p className="mt-2 text-[13px] font-light leading-relaxed text-ivory/55">
                    {amenity.note}
                  </p>
                </div>
              );
            })}

            {/* Balanced editorial closing cell on wide grids */}
            <div className="hidden xl:flex flex-col justify-between border-r border-b border-ivory/10 px-7 py-9 bg-gold/[0.045]">
              <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold">
                Front Desk Support
              </span>
              <div>
                <p className="font-serif italic text-[1.15rem] leading-relaxed text-ivory/88">
                  “Have a specific requirement before arrival? Speak directly with our reception.”
                </p>
                <a
                  href="#booking"
                  className="mt-4 inline-block border-b border-gold/60 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-gold hover:text-gold-light transition-colors"
                >
                  Send an Enquiry
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
