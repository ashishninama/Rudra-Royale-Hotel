import React from 'react';
import { Clock, UtensilsCrossed } from 'lucide-react';
import { DINING_HIGHLIGHTS, DINING_PHOTOS } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { HotelPhoto } from './HotelPhoto';
import { Reveal } from './Reveal';

export const Dining: React.FC = () => {
  const { config } = useHotel();
  const c = config.siteContent;
  const mealTimings = config.mealTimings;
  return (
    <section
      id="dining"
      className="relative bg-ivory py-20 sm:py-28 lg:py-36 border-t border-beige-deep/70"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Column: Intro + Typographic Menu-Style Meal Ledger */}
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Dining Experience
              </span>
            </div>

            <h2 className="font-serif text-[2.25rem] sm:text-[2.9rem] lg:text-[3.25rem] font-normal leading-[1.12] text-charcoal">
              {c.diningHeading}
            </h2>

            <p className="mt-6 text-[15.5px] font-light leading-[1.82] text-charcoal/78">
              {c.diningDescription}
            </p>

            {/* Dining Attributes */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 border-t border-beige-deep pt-7">
              {DINING_HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <p className="font-serif text-[17px] text-charcoal">{item.label}</p>
                  <p className="mt-1 text-[12.5px] font-light text-charcoal/62">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Editorial Meal Timings Card */}
            <div className="mt-10 bg-white border border-beige-deep p-7 sm:p-8 shadow-[0_18px_50px_rgba(23,23,23,0.04)]">
              <div className="flex items-center justify-between border-b border-beige-deep pb-4 mb-6">
                <div className="flex items-center gap-2.5">
                  <UtensilsCrossed className="h-4 w-4 text-gold-deep stroke-[1.5]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal">
                    Meal Timings
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-gold-deep">
                  Pure Veg · Jain
                </span>
              </div>

              <div className="divide-y divide-beige-deep/75">
                {mealTimings.map((meal) => (
                  <div key={meal.name} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-[21px] text-charcoal">{meal.name}</h3>
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium tracking-[0.04em] text-gold-deep">
                        <Clock className="h-3.5 w-3.5 stroke-[1.7]" />
                        {meal.hours}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] font-light leading-relaxed text-charcoal/68">
                      {meal.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Right Column: Curated Real Food Photography Mosaic (Compact Editorial Framing for Sharp Rendering) */}
          <Reveal delayMs={140} className="lg:col-span-7">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {/* Veg Paratha & Curry (slight crop hides bottom camera watermark cleanly) */}
              <div className="group">
                <div className="aspect-[3/4] w-full overflow-hidden border border-beige-deep bg-white p-1.5">
                  <HotelPhoto
                    slot={DINING_PHOTOS[0]}
                    variant="beige"
                    className="h-full w-full"
                    imgClassName="object-[center_36%] scale-[1.08] transition-transform duration-500 group-hover:scale-[1.12]"
                  />
                </div>
                <p className="mt-2 font-serif text-[14px] text-charcoal">
                  Paratha &amp; Veg Curry
                </p>
              </div>

              {/* Full Gujarati/Indian Thali */}
              <div className="group">
                <div className="aspect-[3/4] w-full overflow-hidden border border-beige-deep bg-white p-1.5">
                  <HotelPhoto
                    slot={DINING_PHOTOS[3]}
                    variant="light"
                    minimal
                    className="h-full w-full"
                    imgClassName="object-center transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-2 font-serif text-[14px] text-charcoal">
                  Vegetarian Thali Spread
                </p>
              </div>

              {/* Puri & Morning Breakfast */}
              <div className="group col-span-2 sm:col-span-1">
                <div className="aspect-[3/4] w-full overflow-hidden border border-beige-deep bg-white p-1.5 max-w-[260px] mx-auto sm:max-w-none">
                  <HotelPhoto
                    slot={DINING_PHOTOS[5]}
                    variant="beige"
                    minimal
                    className="h-full w-full"
                    imgClassName="object-center transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-2 font-serif text-[14px] text-charcoal text-center sm:text-left">
                  Puri &amp; Morning Breakfast
                </p>
              </div>

              {/* In-Room Dining Tray */}
              <div className="group">
                <div className="aspect-[16/10] w-full overflow-hidden border border-beige-deep bg-white p-1.5">
                  <HotelPhoto
                    slot={DINING_PHOTOS[2]}
                    variant="light"
                    minimal
                    className="h-full w-full"
                    imgClassName="object-[center_45%] transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-2 font-serif text-[13.5px] text-charcoal">
                  In-Room Tea &amp; Snacks
                </p>
              </div>

              {/* Curry & Fresh Salad */}
              <div className="group">
                <div className="aspect-[16/10] w-full overflow-hidden border border-beige-deep bg-white p-1.5">
                  <HotelPhoto
                    slot={DINING_PHOTOS[1]}
                    variant="light"
                    minimal
                    className="h-full w-full"
                    imgClassName="object-center transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-2 font-serif text-[13.5px] text-charcoal">
                  Curry &amp; Fresh Salad
                </p>
              </div>

              {/* Breakfast Paratha & Sandwiches */}
              <div className="group col-span-2 sm:col-span-1">
                <div className="aspect-[16/10] w-full overflow-hidden border border-beige-deep bg-white p-1.5 max-w-[260px] mx-auto sm:max-w-none">
                  <HotelPhoto
                    slot={DINING_PHOTOS[4]}
                    variant="beige"
                    minimal
                    className="h-full w-full"
                    imgClassName="object-center transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-2 font-serif text-[13.5px] text-charcoal text-center sm:text-left">
                  Sandwiches &amp; Paratha
                </p>
              </div>
            </div>

            <p className="mt-6 text-[12px] leading-relaxed text-charcoal/55 italic">
              Real guest meal photographs from Rudra Royale Hotel. Jain meal preferences can be
              noted in your booking enquiry or informed to the front desk upon arrival.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
