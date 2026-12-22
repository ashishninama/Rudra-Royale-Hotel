import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  PenLine,
  Star,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { Reveal } from './Reveal';

export const Reviews: React.FC = () => {
  const { config, addTestimonial } = useHotel();
  const ratingSources = config.ratingSources;
  const allTestimonials = config.testimonials;

  const [starFilter, setStarFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState(6);

  // Guest review submission state
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestRating, setGuestRating] = useState<number>(5);
  const [guestTripType, setGuestTripType] = useState('Holiday · Family');
  const [guestQuote, setGuestQuote] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const platforms = useMemo(() => {
    const set = new Set<string>(allTestimonials.map((t) => t.source));
    return ['All', ...Array.from(set)];
  }, [allTestimonials]);

  const starCounts = useMemo(() => {
    const map: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allTestimonials.forEach((t) => {
      const r = t.rating;
      if (r === 1 || r === 2 || r === 3 || r === 4 || r === 5) {
        map[r] += 1;
      }
    });
    return map;
  }, [allTestimonials]);

  const filtered = useMemo(() => {
    return allTestimonials.filter((t) => {
      if (platformFilter !== 'All' && t.source !== platformFilter) return false;
      if (starFilter !== 'all' && t.rating !== starFilter) return false;
      return true;
    });
  }, [allTestimonials, platformFilter, starFilter]);

  const displayed = filtered.slice(0, visibleCount);
  const totalWithRating = Object.values(starCounts).reduce((a, b) => a + b, 0) || 1;

  const handleGuestReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (guestQuote.trim().length < 10) {
      setFormError('Please write at least a short sentence about your stay.');
      return;
    }
    setFormError('');

    const formattedDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    addTestimonial({
      guestName: guestName.trim(),
      quote: guestQuote.trim(),
      rating: guestRating,
      source: 'Website Guest',
      stayLabel: formattedDate,
      tripType: guestTripType,
    });

    setGuestName('');
    setGuestRating(5);
    setGuestQuote('');
    setPlatformFilter('All');
    setStarFilter('all');
    setShowWriteForm(false);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <section
      id="reviews"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-t border-beige-deep/70"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Heading + Public Guest "Write a Review" Action */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-beige-deep">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Guest Reviews &amp; Ratings
              </span>
            </div>
            <h2 className="font-serif text-[2.25rem] sm:text-[2.95rem] lg:text-[3.35rem] font-normal leading-[1.12] text-charcoal">
              Review <span className="italic">Summary</span>
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-3 max-w-sm">
            <p className="text-[14px] font-light leading-[1.75] text-charcoal/70 sm:text-right">
              Platform ratings are shown separately as supplied reference data — never merged into
              one combined score.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowWriteForm((v) => !v);
                setSubmittedNotice(false);
              }}
              className="inline-flex items-center justify-center gap-2 bg-charcoal px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
            >
              {showWriteForm ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  Close Review Form
                </>
              ) : (
                <>
                  <PenLine className="h-3.5 w-3.5" />
                  Write a Review
                </>
              )}
            </button>
          </div>
        </Reveal>

        {/* Success Message After Guest Submits Review */}
        {submittedNotice && (
          <div className="mt-8 flex items-center gap-3 border border-emerald-400/50 bg-emerald-50 px-5 py-4 text-[13.5px] text-emerald-900 animate-fade-in">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
            <span>
              Thank you for sharing your experience! Your review has been published below.
            </span>
          </div>
        )}

        {/* Public Guest Review Submission Form */}
        {showWriteForm && (
          <form
            onSubmit={handleGuestReviewSubmit}
            className="mt-8 border border-gold/55 bg-ivory p-6 sm:p-8 space-y-5 shadow-[0_18px_45px_rgba(23,23,23,0.06)] animate-fade-in"
          >
            <div className="border-b border-beige-deep pb-4">
              <h3 className="font-serif text-2xl text-charcoal">Share Your Stay Experience</h3>
              <p className="mt-1 text-[13px] text-charcoal/62">
                Your honest feedback helps future guests at Rudra Royale Hotel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="guestReviewName"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/75"
                >
                  Your Name *
                </label>
                <input
                  id="guestReviewName"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border border-beige-deep bg-white px-4 py-3 text-[14px] focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="guestTripType"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/75"
                >
                  Trip Type
                </label>
                <select
                  id="guestTripType"
                  value={guestTripType}
                  onChange={(e) => setGuestTripType(e.target.value)}
                  className="w-full border border-beige-deep bg-white px-4 py-3 text-[14px] focus:border-gold focus:outline-none"
                >
                  <option value="Holiday · Family">Holiday · Family</option>
                  <option value="Business · Solo">Business · Solo</option>
                  <option value="Business · Friends">Business · Friends</option>
                  <option value="Holiday · Couple">Holiday · Couple</option>
                  <option value="Holiday · Solo">Holiday · Solo</option>
                </select>
              </div>
            </div>

            {/* Interactive 1-5 Star Selector */}
            <div>
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/75">
                Your Rating *
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setGuestRating(star)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= guestRating
                          ? 'fill-gold text-gold'
                          : 'text-charcoal/25 hover:text-gold/60'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-[13.5px] font-semibold text-charcoal">
                  {guestRating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="guestReviewText"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/75"
              >
                Your Review *
              </label>
              <textarea
                id="guestReviewText"
                rows={4}
                required
                value={guestQuote}
                onChange={(e) => setGuestQuote(e.target.value)}
                placeholder="Share details about rooms, location, cleanliness, dining, and service..."
                className="w-full border border-beige-deep bg-white px-4 py-3 text-[14px] focus:border-gold focus:outline-none"
              />
            </div>

            {formError && <p className="text-[12.5px] text-red-700">{formError}</p>}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
              >
                Post Review
              </button>
              <button
                type="button"
                onClick={() => setShowWriteForm(false)}
                className="border border-charcoal/25 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Distinct Platform Rating Cards */}
        <Reveal className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {ratingSources.map((source) => {
            const configuredUrl =
              config.ratingLinks[source.id]?.trim() || source.platformUrl;

            return (
              <div
                key={source.id}
                className="flex flex-col justify-between border border-beige-deep bg-ivory p-7"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-beige-deep/80 pb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      {source.sourceName}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-serif text-[3.1rem] leading-none font-normal text-charcoal">
                      {source.score}
                    </span>
                    <span className="font-serif text-xl text-charcoal/50">{source.outOf}</span>
                  </div>

                  <p className="mt-2.5 text-[14px] font-medium text-charcoal/85">
                    {source.statsLine}
                  </p>
                  <p className="mt-1.5 text-[12px] font-light leading-relaxed text-charcoal/60">
                    {source.note}
                  </p>
                </div>

                {configuredUrl && (
                  <div className="mt-5 pt-4 border-t border-beige-deep/70">
                    <a
                      href={configuredUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal hover:text-gold-deep transition-colors"
                    >
                      {source.platformLabel}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </Reveal>

        {/* Star Distribution Filter + Platform Filter */}
        <Reveal delayMs={80} className="mt-12 border border-beige-deep bg-ivory/60 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-2">
                Review Breakdown
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-4xl text-charcoal">3.7</span>
                <span className="text-[13px] text-charcoal/60">
                  /5 · Google summary (964 reviews)
                </span>
              </div>
              <p className="mt-2 text-[12px] font-light leading-relaxed text-charcoal/60">
                Bar counts reflect the {allTestimonials.length} displayed reviews below — click
                any star row to filter.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {platforms.map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => {
                      setPlatformFilter(plat);
                      setVisibleCount(6);
                    }}
                    className={`border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                      platformFilter === plat
                        ? 'border-charcoal bg-charcoal text-ivory'
                        : 'border-beige-deep bg-white text-charcoal/70 hover:border-gold'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              {([5, 4, 3, 2, 1] as const).map((stars) => {
                const count = starCounts[stars];
                const pct = Math.round((count / totalWithRating) * 100);
                const active = starFilter === stars;
                return (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => {
                      setStarFilter(active ? 'all' : stars);
                      setVisibleCount(6);
                    }}
                    className={`w-full flex items-center gap-3 text-left px-2 py-1 rounded-[3px] transition-colors ${
                      active ? 'bg-gold/20' : 'hover:bg-white/70'
                    }`}
                  >
                    <span className="w-14 shrink-0 text-[12.5px] font-medium text-charcoal">
                      {stars} star
                    </span>
                    <div className="h-2.5 flex-1 bg-beige/70 overflow-hidden rounded-full">
                      <div
                        className="h-full bg-gold transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[12px] text-charcoal/65">
                      {count}
                    </span>
                  </button>
                );
              })}

              {starFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStarFilter('all')}
                  className="mt-1 text-[11px] uppercase tracking-[0.16em] text-gold-deep underline underline-offset-4 hover:text-charcoal"
                >
                  Clear {starFilter}-star filter
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Authentic Guest Review Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between border border-beige-deep bg-white p-6 shadow-[0_8px_24px_rgba(23,23,23,0.03)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-beige-deep/75 pb-3.5">
                  <div className="min-w-0">
                    <h3 className="font-serif text-[17px] text-charcoal truncate">
                      {review.guestName}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] text-charcoal/55">
                      {review.stayLabel}
                      {review.source ? ` on ${review.source}` : ''}
                    </p>
                  </div>

                  {typeof review.rating === 'number' && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-gold/45 bg-ivory px-2 py-0.5 text-[11.5px] font-semibold text-charcoal">
                      <Star className="h-3 w-3 fill-gold text-gold" />
                      {review.rating}/5
                    </span>
                  )}
                </div>

                {review.tripType && (
                  <p className="mt-3 text-[10.5px] uppercase tracking-[0.16em] text-gold-deep">
                    {review.tripType}
                  </p>
                )}

                <p className="mt-3 text-[13.5px] font-light leading-[1.75] text-charcoal/82">
                  “{review.quote}”
                </p>

                {review.subRatings && (
                  <p className="mt-4 text-[11px] font-medium text-charcoal/55">
                    {review.subRatings}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-beige-deep/70 flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.16em] text-charcoal/45">
                  {review.source}
                </span>
                {review.sourceUrl && (
                  <a
                    href={review.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em] text-gold-deep hover:text-charcoal"
                  >
                    Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Pagination Controls */}
        {filtered.length > 6 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            {visibleCount < filtered.length ? (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
              >
                Show More Reviews ({filtered.length - visibleCount} remaining)
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setVisibleCount(6)}
                className="inline-flex items-center gap-2 border border-charcoal/30 px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:border-gold hover:text-gold-deep transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Show Fewer Reviews
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
