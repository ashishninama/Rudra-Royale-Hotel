import React, { useState } from 'react';
import { ArrowRight, BedDouble, Maximize2, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { RoomCategory } from '../types/hotel';
import { HotelPhoto } from './HotelPhoto';
import { Reveal } from './Reveal';

interface RoomsProps {
  onSelectRoomForBooking: (roomName: string) => void;
}

export const Rooms: React.FC<RoomsProps> = ({ onSelectRoomForBooking }) => {
  const { config } = useHotel();
  const rooms = config.rooms;
  const [activeRoom, setActiveRoom] = useState<RoomCategory | null>(null);

  const getRoomPrice = (room: RoomCategory) => {
    const fromRoom = room.nightlyRate;
    const fromRates = config.roomRates[room.id]?.nightlyRate;
    const val = fromRoom !== null && fromRoom !== undefined ? fromRoom : fromRates;
    return typeof val === 'number' && val > 0 ? val : null;
  };

  return (
    <section
      id="rooms"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-t border-beige-deep/60"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-14 lg:pb-20 border-b border-beige-deep">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Rooms &amp; Suites
              </span>
            </div>
            <h2 className="font-serif text-[2.25rem] sm:text-[2.95rem] lg:text-[3.4rem] font-normal leading-[1.12] text-charcoal">
              Restful Accommodation,
              <br />
              <span className="italic">Thoughtfully Categorised</span>
            </h2>
          </div>

          <div className="max-w-sm">
            <p className="text-[14.5px] font-light leading-[1.75] text-charcoal/70">
              Choose from three air-conditioned room categories designed for restful business and
              leisure stays in the heart of Ahmedabad.
            </p>
          </div>
        </Reveal>

        {/* Alternating Editorial Room Showcases (Not repetitive card grids) */}
        <div className="divide-y divide-beige-deep/85">
          {rooms.map((room, index) => {
            const isReversed = index % 2 === 1;
            const nightlyPrice = getRoomPrice(room);

            return (
              <Reveal key={room.id} className="py-16 lg:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                  {/* Large Editorial Photography */}
                  <div
                    className={`lg:col-span-7 ${
                      isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="group relative aspect-[4/3] w-full overflow-hidden border border-beige-deep/75 bg-ivory p-2.5">
                      <HotelPhoto
                        slot={room.image}
                        variant={index === 1 ? 'beige' : 'light'}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 ease-luxury group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  {/* Room Dossier Copy */}
                  <div
                    className={`lg:col-span-5 ${
                      isReversed ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4 border-b border-beige-deep pb-4 mb-6">
                      <span className="font-serif text-[2.75rem] leading-none text-gold/55 font-normal">
                        {room.number}
                      </span>
                      <div className="text-right">
                        {nightlyPrice ? (
                          <>
                            <span className="block font-serif text-[1.85rem] leading-none text-charcoal">
                              ₹{nightlyPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-gold-deep">
                              Per Night
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="block font-serif text-lg leading-none text-charcoal/70">
                              ₹ — / night
                            </span>
                            <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-charcoal/45">
                              Price on Request
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <h3 className="font-serif text-[2rem] sm:text-[2.45rem] font-normal leading-[1.15] text-charcoal">
                      {room.name}
                    </h3>

                    <p className="mt-2 font-serif italic text-[16px] text-charcoal/65">
                      {room.tagline}
                    </p>

                    {/* Size & Bed Specs */}
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-beige-deep/75 py-4 text-[13px] text-charcoal/85">
                      <span className="inline-flex items-center gap-2">
                        <Maximize2 className="h-3.5 w-3.5 text-gold-deep stroke-[1.6]" />
                        {room.size}
                      </span>
                      <span className="hidden sm:inline text-beige-deep">|</span>
                      <span className="inline-flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-gold-deep stroke-[1.6]" />
                        {room.bed}
                      </span>
                    </div>

                    <p className="mt-5 text-[14.5px] font-light leading-[1.8] text-charcoal/76">
                      {room.description}
                    </p>

                    {/* Amenities list */}
                    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-[13px] text-charcoal/82">
                      {room.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2.5">
                          <span className="h-1 w-1 rounded-full bg-gold shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Actions */}
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectRoomForBooking(room.name)}
                        className="group inline-flex items-center justify-center gap-2.5 bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-colors duration-300 hover:bg-gold hover:text-charcoal"
                      >
                        Book Now
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveRoom(room)}
                        className="inline-flex items-center justify-center border border-charcoal/30 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-gold hover:text-gold-deep"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Room Dossier Modal */}
      {activeRoom && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-modal-title"
        >
          <div
            className="absolute inset-0 bg-charcoal/78 backdrop-blur-sm animate-fade-in"
            onClick={() => setActiveRoom(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-ivory border border-gold/30 shadow-2xl animate-fade-in">
            <button
              type="button"
              onClick={() => setActiveRoom(null)}
              className="sticky top-4 float-right mr-4 z-20 flex h-10 w-10 items-center justify-center bg-charcoal/90 text-ivory transition-colors hover:bg-gold hover:text-charcoal"
              aria-label="Close room details"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-6 p-6 sm:p-8 space-y-4">
                <div className="aspect-[4/3] w-full border border-beige-deep bg-white p-2">
                  <HotelPhoto
                    slot={activeRoom.image}
                    variant="light"
                    className="h-full w-full"
                  />
                </div>
                {activeRoom.secondaryImages.map((img) => (
                  <div key={img.id} className="aspect-[3/2] w-full border border-beige-deep bg-white p-2">
                    <HotelPhoto slot={img} variant="beige" minimal className="h-full w-full" />
                  </div>
                ))}
              </div>

              <div className="md:col-span-6 p-6 sm:p-8 md:pl-2 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                    Room Category {activeRoom.number}
                  </span>
                  <h3
                    id="room-modal-title"
                    className="mt-2 font-serif text-3xl text-charcoal"
                  >
                    {activeRoom.name}
                  </h3>
                  <p className="mt-2 font-serif italic text-charcoal/65">
                    {activeRoom.tagline}
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-3 border-y border-beige-deep py-4 text-[13px]">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Room Area
                      </span>
                      <span className="font-medium text-charcoal">{activeRoom.size}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Bed Category
                      </span>
                      <span className="font-medium text-charcoal">{activeRoom.bed}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Price
                      </span>
                      <span className="font-semibold text-gold-deep">
                        {getRoomPrice(activeRoom)
                          ? `₹${getRoomPrice(activeRoom)!.toLocaleString('en-IN')} / night`
                          : '₹ — / night'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-[14.5px] font-light leading-[1.8] text-charcoal/80">
                    {activeRoom.description}
                  </p>

                  <div className="mt-6">
                    <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal/55 mb-3">
                      Key Features
                    </h4>
                    <ul className="space-y-2 text-[13.5px] text-charcoal/85">
                      {activeRoom.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const chosenName = activeRoom.name;
                      setActiveRoom(null);
                      onSelectRoomForBooking(chosenName);
                    }}
                    className="flex-1 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                  >
                    Enquire For This Room
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveRoom(null)}
                    className="border border-charcoal/25 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal hover:border-charcoal"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
