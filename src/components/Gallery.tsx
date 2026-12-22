import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GALLERY_CATEGORIES } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import type { GalleryCategory } from '../types/hotel';
import { HotelPhoto } from './HotelPhoto';
import { Reveal } from './Reveal';

export const Gallery: React.FC = () => {
  const { config } = useHotel();
  const galleryItems = config.galleryItems;
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    selectedCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    setLightboxIndex(null);
  }, [selectedCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section
      id="gallery"
      className="relative bg-ivory py-20 sm:py-28 lg:py-36 border-t border-beige-deep/70"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Heading */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-beige-deep">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Property Gallery
              </span>
            </div>
            <h2 className="font-serif text-[2.25rem] sm:text-[2.95rem] lg:text-[3.35rem] font-normal leading-[1.12] text-charcoal">
              Inside <span className="italic">Rudra Royale</span>
            </h2>
          </div>

          <p className="max-w-sm text-[13.5px] font-light leading-[1.75] text-charcoal/68">
            Browse authentic photographs of Rudra Royale Hotel — covering guest rooms, reception
            desk, exterior facade, bathrooms, corridors, and pure vegetarian dining.
          </p>
        </Reveal>

        {/* Underline Category Filter Tabs */}
        <div className="mt-8 mb-12 flex items-center gap-6 overflow-x-auto pb-2 border-b border-beige-deep/60">
          {GALLERY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative whitespace-nowrap pb-3 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${
                  active ? 'text-charcoal' : 'text-charcoal/52 hover:text-charcoal'
                }`}
              >
                {category}
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] bg-gold transition-all duration-300 ${
                    active ? 'w-full' : 'w-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
          {filteredItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className={`group relative overflow-hidden border border-beige-deep bg-white p-2 text-left focus:outline-none focus:ring-1 focus:ring-gold ${
                selectedCategory === 'All' ? item.aspectClass : 'md:col-span-6 aspect-[4/3]'
              }`}
              aria-label={`Open ${item.title} in gallery lightbox`}
            >
              <HotelPhoto
                slot={item.image}
                variant={idx % 3 === 1 ? 'beige' : 'light'}
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
              />

              {/* Subtle Editorial Caption Bar on Hover */}
              <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between bg-gradient-to-t from-charcoal/85 via-charcoal/45 to-transparent p-4 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div>
                  <span className="block text-[9.5px] uppercase tracking-[0.24em] text-gold">
                    {item.category}
                  </span>
                  <span className="block font-serif text-lg text-ivory">{item.title}</span>
                </div>
                <span className="flex h-8 w-8 items-center justify-center border border-ivory/35 text-ivory">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-charcoal/96 p-5 sm:p-8 text-ivory animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery Lightbox"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-ivory/10 pb-4">
            <div className="flex items-baseline gap-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                {activeLightboxItem.category}
              </span>
              <span className="text-[12px] text-ivory/55">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredItems.length).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold"
              aria-label="Close lightbox"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Main Frame */}
          <div className="relative flex flex-1 items-center justify-center py-6 min-h-0">
            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                  )
                }
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold mr-6"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="relative h-full w-full max-w-5xl max-h-[68vh] border border-gold/25 bg-charcoal-soft">
              <HotelPhoto
                slot={activeLightboxItem.image}
                variant="dark"
                className="h-full w-full"
                imgClassName="!object-contain"
              />
            </div>

            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                }
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold ml-6"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Mobile Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-ivory/10 pt-4">
            <div>
              <h3 className="font-serif text-xl text-ivory">{activeLightboxItem.title}</h3>
              <p className="text-[13px] text-ivory/60">{activeLightboxItem.caption}</p>
            </div>

            {filteredItems.length > 1 && (
              <div className="flex sm:hidden items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                    )
                  }
                  className="flex h-10 flex-1 items-center justify-center border border-ivory/20 text-ivory"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                  }
                  className="flex h-10 flex-1 items-center justify-center border border-ivory/20 text-ivory"
                  aria-label="Next image"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
