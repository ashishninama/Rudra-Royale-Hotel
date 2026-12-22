import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ImagePlus,
  Link2,
  MessageSquarePlus,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  CORE_PHOTOS,
  DINING_PHOTOS,
  GALLERY_ITEMS,
  RATING_SOURCES,
  ROOM_CATEGORIES,
} from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import type { HotelImageSlot } from '../types/hotel';

const UNIQUE_SLOTS: HotelImageSlot[] = (() => {
  const map = new Map<string, HotelImageSlot>();
  [
    CORE_PHOTOS.hero,
    CORE_PHOTOS.aboutMain,
    CORE_PHOTOS.aboutInset,
    ...ROOM_CATEGORIES.map((r) => r.image),
    ...DINING_PHOTOS,
    ...GALLERY_ITEMS.map((g) => g.image),
  ].forEach((slot) => {
    if (!map.has(slot.id)) map.set(slot.id, slot);
  });
  return Array.from(map.values());
})();

export const AdminDrawer: React.FC = () => {
  const {
    isAdminOpen,
    closeAdmin,
    adminInitialTab,
    config,
    updateRoomRate,
    updatePaymentSettings,
    addTestimonial,
    removeTestimonial,
    setPhotoOverride,
    setRatingLink,
    resetConfig,
  } = useHotel();

  const [tab, setTab] = useState<'rates' | 'payments' | 'reviews' | 'photos' | 'links'>(
    adminInitialTab
  );
  const [copied, setCopied] = useState(false);

  const [newQuote, setNewQuote] = useState('');
  const [newGuestName, setNewGuestName] = useState('');
  const [newSource, setNewSource] = useState('MakeMyTrip Verified Guest');
  const [newStayLabel, setNewStayLabel] = useState('');

  useEffect(() => {
    setTab(adminInitialTab);
  }, [adminInitialTab, isAdminOpen]);

  useEffect(() => {
    if (!isAdminOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdmin();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAdminOpen, closeAdmin]);

  if (!isAdminOpen) return null;

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.trim() || !newGuestName.trim()) return;
    addTestimonial({
      quote: newQuote.trim(),
      guestName: newGuestName.trim(),
      source: newSource.trim() || 'Verified Guest',
      stayLabel: newStayLabel.trim(),
    });
    setNewQuote('');
    setNewGuestName('');
    setNewStayLabel('');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const tabs: Array<{
    id: 'rates' | 'payments' | 'reviews' | 'photos' | 'links';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'rates', label: 'Room Tariffs', icon: SlidersHorizontal },
    { id: 'payments', label: 'Payments & QR', icon: QrCode },
    { id: 'reviews', label: 'Testimonials', icon: MessageSquarePlus },
    { id: 'photos', label: 'Photo URLs', icon: ImagePlus },
    { id: 'links', label: 'Review Links', icon: Link2 },
  ];

  return (
    <div className="fixed inset-0 z-[90] flex justify-end" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm animate-fade-in"
        onClick={closeAdmin}
      />

      <aside className="relative z-10 flex h-full w-full max-w-[540px] flex-col bg-ivory text-charcoal shadow-2xl border-l border-gold/30">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-beige-deep bg-charcoal px-6 py-5 text-ivory">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold">
              Hotel Administrator
            </span>
            <h2 className="mt-1 font-serif text-2xl font-normal">Configuration Panel</h2>
            <p className="mt-1 text-[12px] text-ivory/55">
              Changes save locally in this browser for instant preview.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAdmin}
            className="flex h-9 w-9 items-center justify-center border border-ivory/20 text-ivory hover:border-gold hover:text-gold"
            aria-label="Close administrator panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-beige-deep bg-white px-4">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'border-gold text-charcoal'
                    : 'border-transparent text-charcoal/52 hover:text-charcoal'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'rates' && (
            <div className="space-y-5">
              <p className="text-[13px] leading-relaxed text-charcoal/70">
                Leave the nightly rate blank to display <strong>“Tariff on Enquiry”</strong>. No
                default prices are invented.
              </p>

              {ROOM_CATEGORIES.map((room) => {
                const state = config.roomRates[room.id];
                return (
                  <div
                    key={room.id}
                    className="border border-beige-deep bg-white p-5 space-y-3.5"
                  >
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-serif text-xl text-charcoal">{room.name}</h3>
                      <span className="text-[11px] text-charcoal/50">{room.size}</span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                        Nightly Tariff (INR ₹) — Optional
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="Leave blank for Tariff on Enquiry"
                        value={state.nightlyRate ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          updateRoomRate(
                            room.id,
                            raw === '' ? null : Number(raw),
                            state.rateNote
                          );
                        }}
                        className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[14px] focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                        Tariff / Availability Note
                      </label>
                      <input
                        type="text"
                        value={state.rateNote}
                        onChange={(e) =>
                          updateRoomRate(room.id, state.nightlyRate, e.target.value)
                        }
                        className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-5">
              <p className="text-[13px] leading-relaxed text-charcoal/70">
                Enter your official verified merchant UPI ID or official bank QR image URL to
                activate instant Scan &amp; Pay on the website. Leave blank until verified so no
                placeholder account can misdirect guest payments.
              </p>

              <div className="border border-beige-deep bg-white p-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                    Verified Merchant UPI ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., rudraroyale@okaxis (only your verified ID)"
                    value={config.paymentSettings.upiId}
                    onChange={(e) => updatePaymentSettings({ upiId: e.target.value })}
                    className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13.5px] font-mono focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                    Payee Display Name
                  </label>
                  <input
                    type="text"
                    value={config.paymentSettings.payeeName}
                    onChange={(e) => updatePaymentSettings({ payeeName: e.target.value })}
                    className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13.5px] focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                    Optional Official QR Image URL (or /images/payment-qr.jpg)
                  </label>
                  <input
                    type="text"
                    placeholder="/images/payment-qr.jpg or https://..."
                    value={config.paymentSettings.qrImageUrl}
                    onChange={(e) => updatePaymentSettings({ qrImageUrl: e.target.value })}
                    className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/60 mb-1.5">
                    Confirmation Note
                  </label>
                  <textarea
                    rows={3}
                    value={config.paymentSettings.paymentNote}
                    onChange={(e) => updatePaymentSettings({ paymentNote: e.target.value })}
                    className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-6">
              <p className="text-[13px] leading-relaxed text-charcoal/70">
                Add only verified, authentic guest reviews published with permission. They appear
                immediately in the Guest Reviews carousel.
              </p>

              <form
                onSubmit={handleAddReview}
                className="border border-beige-deep bg-white p-5 space-y-4"
              >
                <h3 className="font-serif text-lg text-charcoal">Add Verified Quote</h3>
                <textarea
                  rows={3}
                  required
                  placeholder="Exact verified guest review quotation..."
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13.5px] focus:border-gold focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Verified guest name"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    className="border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Platform (e.g., MakeMyTrip)"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Optional stay label (e.g., Business Stay · Nov 2026)"
                  value={newStayLabel}
                  onChange={(e) => setNewStayLabel(e.target.value)}
                  className="w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full bg-charcoal py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
                >
                  Add Testimonial to Carousel
                </button>
              </form>

              <div className="space-y-3">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-charcoal/55">
                  Saved Testimonials ({config.testimonials.length})
                </h4>
                {config.testimonials.length === 0 ? (
                  <p className="text-[13px] italic text-charcoal/55">
                    No testimonials added yet.
                  </p>
                ) : (
                  config.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-start justify-between gap-4 border border-beige-deep bg-white p-4"
                    >
                      <div>
                        <p className="font-serif italic text-[15px] text-charcoal">
                          “{t.quote}”
                        </p>
                        <p className="mt-2 text-[11.5px] text-charcoal/60">
                          {t.guestName} · {t.source}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTestimonial(t.id)}
                        className="p-2 text-charcoal/45 hover:text-red-700"
                        aria-label="Delete testimonial"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'photos' && (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-charcoal/70">
                Drop real hotel photos inside <code className="font-mono text-[12px]">public/images/</code>{' '}
                using the filenames shown below, or paste an authentic hosted image URL to preview
                immediately.
              </p>

              {UNIQUE_SLOTS.map((slot) => (
                <div key={slot.id} className="border border-beige-deep bg-white p-4">
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <span className="font-serif text-[16px] text-charcoal">{slot.label}</span>
                    <span className="text-[10px] font-mono text-charcoal/45">{slot.src}</span>
                  </div>
                  <input
                    type="url"
                    placeholder="Optional override URL for real hotel photo..."
                    value={config.photoOverrides[slot.id] ?? ''}
                    onChange={(e) => setPhotoOverride(slot.id, e.target.value)}
                    className="w-full border border-beige-deep bg-ivory/40 px-3 py-2 text-[12.5px] focus:border-gold focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'links' && (
            <div className="space-y-5">
              <p className="text-[13px] leading-relaxed text-charcoal/70">
                Add verified listing URLs for the supplied rating reference cards so guests can
                visit the actual review platforms directly.
              </p>

              {RATING_SOURCES.map((source) => (
                <div key={source.id} className="border border-beige-deep bg-white p-4">
                  <label className="block font-serif text-[17px] text-charcoal mb-1">
                    {source.sourceName}
                  </label>
                  <p className="text-[11.5px] text-charcoal/55 mb-3">
                    {source.score}
                    {source.outOf} · {source.statsLine}
                  </p>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={config.ratingLinks[source.id] ?? ''}
                    onChange={(e) => setRatingLink(source.id, e.target.value)}
                    className="w-full border border-beige-deep bg-ivory/40 px-3 py-2.5 text-[13px] focus:border-gold focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige-deep bg-white px-6 py-4">
          <button
            type="button"
            onClick={resetConfig}
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-charcoal/55 hover:text-red-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'JSON Copied' : 'Export Config JSON'}
          </button>
        </div>
      </aside>
    </div>
  );
};
