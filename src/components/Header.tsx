import React, { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Rooms & Suites', href: '#rooms' },
  { label: 'Dining', href: '#dining' },
  { label: 'Amenities', href: '#amenities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
  { label: 'Admin', href: '#/admin' },
];

export const Header: React.FC = () => {
  const { config, openAdminPage } = useHotel();
  const c = config.siteContent;
  const phoneHref = `tel:${c.phoneDisplay.replace(/[^\d+]/g, '')}`;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);

      const sections = NAV_ITEMS.filter((item) => item.href.startsWith('#') && !item.href.startsWith('#/')).map((item) =>
        item.href.replace('#', '')
      );
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            setActiveId(sections[i]);
            break;
          }
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-luxury ${
          scrolled
            ? 'bg-charcoal/96 backdrop-blur-md border-b border-gold/20 py-3.5 shadow-[0_10px_40px_rgba(0,0,0,0.22)]'
            : 'bg-gradient-to-b from-charcoal/80 via-charcoal/40 to-transparent py-5 lg:py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Left Wordmark */}
          <a
            href="#home"
            className="group flex items-center gap-3 shrink-0 focus:outline-none"
            aria-label="Rudra Royale Hotel — Home"
          >
            <BrandMark className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-[15px] sm:text-[17px] tracking-[0.2em] text-ivory font-medium">
                {c.shortName || HOTEL_INFO.shortName}
              </span>
              <span className="mt-1 text-[9px] font-sans uppercase tracking-[0.38em] text-gold">
                {c.subName || HOTEL_INFO.subName}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isAdmin = item.href === '#/admin';
              const id = item.href.replace('#', '');
              const isActive = !isAdmin && activeId === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={
                    isAdmin
                      ? (e) => {
                          e.preventDefault();
                          openAdminPage();
                        }
                      : undefined
                  }
                  className={`relative whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.17em] transition-colors duration-300 ${
                    isActive
                      ? 'text-gold'
                      : isAdmin
                        ? 'text-gold/85 hover:text-gold-light'
                        : 'text-ivory/82 hover:text-gold'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-1.5 left-0 h-[1px] bg-gold transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="#booking"
              className="hidden sm:inline-flex items-center justify-center whitespace-nowrap border border-gold bg-gold/95 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-all duration-300 hover:bg-transparent hover:text-gold"
            >
              Book Your Stay
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex xl:hidden items-center justify-center border border-ivory/25 p-2 text-ivory transition-colors hover:border-gold hover:text-gold"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5 stroke-[1.6]" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-[60] xl:hidden transition-opacity duration-300 ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-charcoal/75 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={`absolute top-0 right-0 flex h-full w-full max-w-[360px] flex-col justify-between bg-charcoal border-l border-gold/20 p-7 text-ivory transition-transform duration-500 ease-luxury ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between border-b border-ivory/10 pb-6">
              <div className="flex items-center gap-3">
                <BrandMark className="h-8 w-8" />
                <div className="flex flex-col leading-none">
                  <span className="font-serif text-[14px] tracking-[0.2em] text-ivory">
                    {HOTEL_INFO.shortName}
                  </span>
                  <span className="mt-1 text-[9px] uppercase tracking-[0.34em] text-gold">
                    {HOTEL_INFO.subName}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-ivory/75 hover:text-gold transition-colors"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5 stroke-[1.5]" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-8 flex flex-col">
              {NAV_ITEMS.map((item, idx) => {
                const isAdmin = item.href === '#/admin';
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      setMobileOpen(false);
                      if (isAdmin) {
                        e.preventDefault();
                        openAdminPage();
                      }
                    }}
                    className={`group flex items-baseline justify-between border-b border-ivory/10 py-4 transition-colors hover:text-gold ${
                      isAdmin ? 'text-gold' : 'text-ivory/85'
                    }`}
                  >
                    <span className="font-serif text-xl">{item.label}</span>
                    <span className="text-[10px] tracking-[0.22em] text-gold/70">
                      0{idx + 1}
                    </span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4 pt-6">
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center bg-gold px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-gold-light"
            >
              Book Your Stay
            </a>
            <a
              href={phoneHref}
              className="flex w-full items-center justify-center gap-2 border border-ivory/20 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory/90 hover:border-gold hover:text-gold transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              {c.phoneDisplay}
            </a>
            <p className="text-[11px] leading-relaxed text-ivory/50 text-center">
              Ashram Road, Navrangpura, Ahmedabad – 380009
            </p>
          </div>
        </aside>
      </div>
    </>
  );
};
