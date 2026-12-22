import React, { useEffect, useState } from 'react';
import {
  Clock,
  CreditCard,
  Info,
  Loader2,
  Phone,
  Send,
} from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import type { PaymentMethodId } from '../types/hotel';
import { PaymentOptionsModal } from './PaymentOptions';
import { WhatsAppIcon } from './WhatsAppIcon';
import { Reveal } from './Reveal';

interface BookingSectionProps {
  preselectedRoom: string;
}

interface FormValues {
  guestName: string;
  phone: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  roomCategory: string;
  specialRequests: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

function getTodayIso(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}

export const BookingSection: React.FC<BookingSectionProps> = ({ preselectedRoom }) => {
  const { config, addBooking, updateBookingPayment } = useHotel();
  const c = config.siteContent;
  const rooms = config.rooms;
  const phoneHref = `tel:${c.phoneDisplay.replace(/[^\d+]/g, '')}`;
  const today = getTodayIso();

  const [preferredPayment, setPreferredPayment] = useState<PaymentMethodId>('upi');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const [values, setValues] = useState<FormValues>({
    guestName: '',
    phone: '',
    email: '',
    checkIn: '',
    checkOut: '',
    guests: '2',
    roomCategory: preselectedRoom || 'Silver AC Room',
    specialRequests: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<{
    refId: string;
    snapshot: FormValues;
    paymentMethod?: string;
    utrRef?: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedRoom) {
      setValues((prev) => ({ ...prev, roomCategory: preselectedRoom }));
      setSubmittedRef(null);
    }
  }, [preselectedRoom]);

  const computeStayEstimate = (data: FormValues) => {
    const matchedRoom = rooms.find((r) => r.name === data.roomCategory);
    const rate = matchedRoom?.nightlyRate ?? (matchedRoom ? config.roomRates[matchedRoom.id]?.nightlyRate : null) ?? null;
    let nights = 0;
    if (data.checkIn && data.checkOut && data.checkOut > data.checkIn) {
      const start = new Date(`${data.checkIn}T00:00:00`);
      const end = new Date(`${data.checkOut}T00:00:00`);
      nights = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
    }
    const estimatedAmount = rate && rate > 0 && nights > 0 ? rate * nights : null;
    const summaryParts = [data.roomCategory];
    if (nights > 0) summaryParts.push(`${nights} night${nights > 1 ? 's' : ''}`);
    summaryParts.push(`${data.guests} guest${Number(data.guests) > 1 ? 's' : ''}`);
    return { estimatedAmount, nights, summaryLabel: summaryParts.join(' · ') };
  };

  const currentEstimate = computeStayEstimate(submittedRef ? submittedRef.snapshot : values);

  const validate = (data: FormValues): FormErrors => {
    const next: FormErrors = {};
    if (!data.guestName.trim() || data.guestName.trim().length < 2) {
      next.guestName = 'Please enter the guest’s full name.';
    }
    const cleanPhone = data.phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 10) {
      next.phone = 'Please enter a valid contact phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!data.checkIn) {
      next.checkIn = 'Please select a check-in date.';
    } else if (data.checkIn < today) {
      next.checkIn = 'Check-in date cannot be in the past.';
    }
    if (!data.checkOut) {
      next.checkOut = 'Please select a check-out date.';
    } else if (data.checkIn && data.checkOut <= data.checkIn) {
      next.checkOut = 'Check-out date must be after check-in.';
    }
    const guestCount = Number(data.guests);
    if (!guestCount || guestCount < 1 || guestCount > 12) {
      next.guests = 'Please enter between 1 and 12 guests.';
    }
    return next;
  };

  const buildWhatsAppUrl = (
    data: FormValues,
    refId?: string,
    paymentMethod?: string,
    utrRef?: string
  ) => {
    const lines = [
      `Hello Rudra Royale Hotel,`,
      refId ? `I would like to send a Booking Request (Ref: ${refId}):` : `I would like to enquire about a stay:`,
      `• Guest Name: ${data.guestName || 'Not provided'}`,
      `• Phone: ${data.phone || 'Not provided'}`,
      `• Email: ${data.email || 'Not provided'}`,
      `• Check-in: ${data.checkIn || 'Flexible'}`,
      `• Check-out: ${data.checkOut || 'Flexible'}`,
      `• Guests: ${data.guests}`,
      `• Room Category: ${data.roomCategory}`,
    ];
    if (utrRef) {
      lines.push(`• Payment: ${paymentMethod || 'UPI'} (UTR: ${utrRef}) — Verification Pending`);
    } else if (refId) {
      lines.push(`• Status: Payment Pending (Not Yet Confirmed)`);
    }
    if (data.specialRequests.trim()) {
      lines.push(`• Special Requests: ${data.specialRequests.trim()}`);
    }
    lines.push('Kindly verify and confirm availability. Thank you.');
    return `https://wa.me/${c.whatsappNumber || HOTEL_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormValues]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const refId = `RR-${String(Date.now()).slice(-6)}`;
      addBooking({
        refId,
        guestName: values.guestName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        guests: values.guests,
        roomCategory: values.roomCategory,
        specialRequests: values.specialRequests.trim(),
      });
      setSubmittedRef({ refId, snapshot: { ...values } });
      setSubmitting(false);
      // Open Payment Options modal ONLY after user completes the room booking form
      setIsPaymentModalOpen(true);
    }, 550);
  };

  const inputBaseClass = (hasError?: string) =>
    `w-full border bg-ivory/45 px-4 py-3 text-[14px] text-charcoal placeholder:text-charcoal/40 focus:outline-none focus:bg-white transition-colors ${
      hasError
        ? 'border-red-600/70 focus:border-red-600'
        : 'border-beige-deep focus:border-gold'
    }`;

  return (
    <section
      id="booking"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-t border-beige-deep/70"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Concierge & Enquiry Disclaimer */}
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-5">
              <span className="h-[1px] w-9 bg-gold" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                Booking Enquiry
              </span>
            </div>

            <h2 className="font-serif text-[2.25rem] sm:text-[2.9rem] lg:text-[3.25rem] font-normal leading-[1.12] text-charcoal">
              Plan Your Stay <span className="italic">With Us</span>
            </h2>

            <p className="mt-6 text-[15.5px] font-light leading-[1.8] text-charcoal/76">
              Share your preferred dates and room category. Our front desk team at Ashram Road
              will respond with current availability, applicable tariff, and confirmation details.
            </p>

            {/* Clear Enquiry Notice */}
            <div className="mt-8 border border-gold/45 bg-ivory p-5 flex items-start gap-3.5">
              <Info className="h-4 w-4 text-gold-deep shrink-0 mt-0.5" />
              <p className="text-[13px] leading-[1.68] text-charcoal/80">
                <strong className="font-semibold text-charcoal">Please note:</strong> This form
                submits a <strong>booking enquiry</strong> — not an instant confirmed reservation.
                Final availability, tariff, and booking confirmation will be provided directly by
                Rudra Royale Hotel staff.
              </p>
            </div>

            {/* Direct Channels */}
            <div className="mt-9 space-y-4">
              <a
                href={phoneHref}
                className="group flex items-center justify-between border border-beige-deep p-5 transition-colors hover:border-gold hover:bg-ivory/60"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center bg-charcoal text-gold transition-colors group-hover:bg-gold group-hover:text-charcoal">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal/55">
                      Click to Call Reception
                    </span>
                    <span className="font-serif text-xl text-charcoal">
                      {c.phoneDisplay}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">
                  Call →
                </span>
              </a>

              <a
                href={buildWhatsAppUrl(values)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border border-beige-deep p-5 transition-colors hover:border-[#25D366] hover:bg-ivory/60"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center border border-[#25D366]/35 bg-[#F2FDF6]">
                    <WhatsAppIcon className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal/55">
                      WhatsApp Booking Desk
                    </span>
                    <span className="font-serif text-xl text-charcoal">
                      {c.phoneDisplay}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#128C7E] font-semibold">
                  Chat →
                </span>
              </a>
            </div>
          </Reveal>

          {/* Right Column: Editorial Enquiry Form */}
          <Reveal delayMs={120} className="lg:col-span-7">
            <div className="border border-beige-deep bg-ivory p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(23,23,23,0.04)]">
              {submittedRef ? (
                <div className="py-6 animate-fade-in">
                  <div className="flex h-12 w-12 items-center justify-center border border-amber-500/50 bg-amber-50 text-amber-700 mb-6">
                    <Clock className="h-6 w-6 stroke-[1.6]" />
                  </div>

                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-amber-800">
                    {submittedRef.utrRef
                      ? `Verification Pending · Ref ${submittedRef.refId}`
                      : `Payment Pending · Not Confirmed · Ref ${submittedRef.refId}`}
                  </span>
                  <h3 className="mt-2 font-serif text-3xl text-charcoal">
                    {submittedRef.utrRef
                      ? 'Payment Reference Received'
                      : 'Complete Payment to Confirm'}
                  </h3>
                  <p className="mt-3 text-[14.5px] font-light leading-[1.75] text-charcoal/76 max-w-xl">
                    {submittedRef.utrRef ? (
                      <>
                        Thank you, <strong>{submittedRef.snapshot.guestName}</strong>. We recorded
                        your {submittedRef.paymentMethod} reference (
                        <code className="font-mono text-[13px] font-semibold text-charcoal">
                          {submittedRef.utrRef}
                        </code>
                        ). Your room is <strong>not confirmed yet</strong> — confirmation is issued
                        only after our hotel verifies receipt of payment.
                      </>
                    ) : (
                      <>
                        Your room request for{' '}
                        <strong>{submittedRef.snapshot.guestName}</strong> is{' '}
                        <strong>not confirmed</strong> without payment. Please open Payment
                        Options to pay via Google Pay, PhonePe, or UPI QR and submit your
                        transaction UTR ID.
                      </>
                    )}
                  </p>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-beige-deep py-5 text-[13.5px]">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Room Category
                      </span>
                      <span className="font-medium text-charcoal">
                        {submittedRef.snapshot.roomCategory}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Guests
                      </span>
                      <span className="font-medium text-charcoal">
                        {submittedRef.snapshot.guests} Guest(s)
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Check-in
                      </span>
                      <span className="font-medium text-charcoal">
                        {submittedRef.snapshot.checkIn}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal/50">
                        Check-out
                      </span>
                      <span className="font-medium text-charcoal">
                        {submittedRef.snapshot.checkOut}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                    <button
                      type="button"
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="inline-flex flex-1 items-center justify-center gap-2.5 bg-gold px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-gold-light"
                    >
                      <CreditCard className="h-4 w-4" />
                      Open Payment Options &amp; QR
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        submittedRef.snapshot,
                        submittedRef.refId,
                        submittedRef.paymentMethod,
                        submittedRef.utrRef
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2.5 bg-charcoal px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-[#1E2A22]"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      Send on WhatsApp
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="mt-6 text-[11px] uppercase tracking-[0.18em] text-charcoal/58 underline underline-offset-4 hover:text-charcoal"
                  >
                    Edit Enquiry Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="border-b border-beige-deep pb-4 mb-2">
                    <h3 className="font-serif text-2xl text-charcoal">Enquiry Details</h3>
                    <p className="mt-1 text-[12.5px] text-charcoal/58">
                      Fields marked * are required for an availability response.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Guest Name */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="guestName"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Guest Name *
                      </label>
                      <input
                        id="guestName"
                        name="guestName"
                        type="text"
                        value={values.guestName}
                        onChange={handleChange}
                        placeholder="Full name of primary guest"
                        className={inputBaseClass(errors.guestName)}
                      />
                      {errors.guestName && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.guestName}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="phone"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={values.phone}
                        onChange={handleChange}
                        placeholder="+91 98XXX XXXXX"
                        className={inputBaseClass(errors.phone)}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.phone}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Email Address *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className={inputBaseClass(errors.email)}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.email}</p>
                      )}
                    </div>

                    {/* Check-in */}
                    <div>
                      <label
                        htmlFor="checkIn"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Check-in Date *
                      </label>
                      <input
                        id="checkIn"
                        name="checkIn"
                        type="date"
                        min={today}
                        value={values.checkIn}
                        onChange={handleChange}
                        className={inputBaseClass(errors.checkIn)}
                      />
                      {errors.checkIn && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.checkIn}</p>
                      )}
                    </div>

                    {/* Check-out */}
                    <div>
                      <label
                        htmlFor="checkOut"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Check-out Date *
                      </label>
                      <input
                        id="checkOut"
                        name="checkOut"
                        type="date"
                        min={values.checkIn || today}
                        value={values.checkOut}
                        onChange={handleChange}
                        className={inputBaseClass(errors.checkOut)}
                      />
                      {errors.checkOut && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.checkOut}</p>
                      )}
                    </div>

                    {/* Guests */}
                    <div>
                      <label
                        htmlFor="guests"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Number of Guests *
                      </label>
                      <select
                        id="guests"
                        name="guests"
                        value={values.guests}
                        onChange={handleChange}
                        className={inputBaseClass(errors.guests)}
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={String(n)}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                        <option value="8">7–8 Guests (Multiple Rooms)</option>
                        <option value="10">9–12 Guests (Group Enquiry)</option>
                      </select>
                      {errors.guests && (
                        <p className="mt-1.5 text-[12px] text-red-700">{errors.guests}</p>
                      )}
                    </div>

                    {/* Room Category */}
                    <div>
                      <label
                        htmlFor="roomCategory"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Room Category *
                      </label>
                      <select
                        id="roomCategory"
                        name="roomCategory"
                        value={values.roomCategory}
                        onChange={handleChange}
                        className={inputBaseClass()}
                      >
                        {rooms.map((room) => (
                          <option key={room.id} value={room.name}>
                            {room.name} ({room.size})
                          </option>
                        ))}
                        <option value="Undecided — Please Recommend">
                          Undecided — Please Recommend
                        </option>
                      </select>
                    </div>

                    {/* Special Requests */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="specialRequests"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/78"
                      >
                        Special Requests (Optional)
                      </label>
                      <textarea
                        id="specialRequests"
                        name="specialRequests"
                        rows={3}
                        value={values.specialRequests}
                        onChange={handleChange}
                        placeholder="E.g., Jain meal preference, expected arrival time, luggage assistance, parking requirement..."
                        className={inputBaseClass()}
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 bg-charcoal px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-70"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Opening Payment Options...
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          Book Room &amp; View Payment Options
                        </>
                      )}
                    </button>

                    <span className="text-[11.5px] text-charcoal/55">
                      Payment options open right after submitting.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Payment Options & QR Code Modal — opens ONLY after clicking Book Room */}
      <PaymentOptionsModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSubmitPaymentReference={(methodLabel, utrRef) => {
          if (submittedRef?.refId) {
            updateBookingPayment(submittedRef.refId, methodLabel, utrRef);
          }
          setSubmittedRef((prev) =>
            prev ? { ...prev, paymentMethod: methodLabel, utrRef } : prev
          );
          setIsPaymentModalOpen(false);
        }}
        selectedMethod={preferredPayment}
        onSelectMethod={setPreferredPayment}
        bookingRef={submittedRef?.refId ?? ''}
        estimatedAmount={currentEstimate.estimatedAmount}
        bookingSummaryLabel={currentEstimate.summaryLabel}
      />
    </section>
  );
};
