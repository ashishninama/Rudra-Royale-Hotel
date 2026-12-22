import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import type { PaymentMethodId } from '../types/hotel';
import {
  AmexLogo,
  BhimUpiLogo,
  GooglePayLogo,
  MasterCardLogo,
  PaytmLogo,
  PhonePeLogo,
  RuPayLogo,
  UpiMarkLogo,
  VisaLogo,
} from './PaymentBrandLogos';

type UpiAppId = 'gpay' | 'phonepe' | 'paytm' | 'upi';

interface PaymentOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPaymentReference: (methodLabel: string, utrRef: string) => void;
  selectedMethod: PaymentMethodId;
  onSelectMethod: (method: PaymentMethodId) => void;
  bookingRef?: string;
  estimatedAmount?: number | null;
  bookingSummaryLabel?: string;
}

const UPI_APPS: Array<{
  id: UpiAppId;
  name: string;
  logo: React.ReactNode;
}> = [
  { id: 'gpay', name: 'Google Pay', logo: <GooglePayLogo /> },
  { id: 'phonepe', name: 'PhonePe', logo: <PhonePeLogo /> },
  { id: 'paytm', name: 'Paytm', logo: <PaytmLogo /> },
  { id: 'upi', name: 'Any UPI App', logo: <BhimUpiLogo /> },
];

export const PaymentOptionsModal: React.FC<PaymentOptionsModalProps> = ({
  isOpen,
  onClose,
  onSubmitPaymentReference,
  selectedMethod,
  onSelectMethod,
  bookingRef = '',
  estimatedAmount = null,
  bookingSummaryLabel = '',
}) => {
  const { config } = useHotel();
  const { upiId, payeeName, qrImageUrl, enabledMethods } = config.paymentSettings;
  const visibleUpiApps = UPI_APPS.filter((a) => {
    if (a.id === 'gpay') return enabledMethods.gpay;
    if (a.id === 'phonepe') return enabledMethods.phonepe;
    if (a.id === 'paytm') return enabledMethods.paytm;
    return enabledMethods.anyUpi;
  });
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiAppId>('gpay');
  const [panelView, setPanelView] = useState<'qr' | 'app'>('qr');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [utrError, setUtrError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasVerifiedUpi = upiId.trim().length > 0 && upiId.includes('@');
  const hasQrImage = qrImageUrl.trim().length > 0;

  const buildUpiUrl = (appId: UpiAppId) => {
    if (!hasVerifiedUpi) return null;
    const params = new URLSearchParams({
      pa: upiId.trim(),
      pn: payeeName.trim() || HOTEL_INFO.name,
      cu: 'INR',
    });
    if (estimatedAmount && estimatedAmount > 0) {
      params.set('am', String(estimatedAmount));
    }
    params.set('tn', bookingRef ? `Rudra Royale Booking ${bookingRef}` : 'Rudra Royale Booking');
    const query = params.toString();

    if (appId === 'gpay') return `tez://upi/pay?${query}`;
    if (appId === 'phonepe') return `phonepe://pay?${query}`;
    if (appId === 'paytm') return `paytmmp://pay?${query}`;
    return `upi://pay?${query}`;
  };

  const universalUpiUri = buildUpiUrl('upi');
  const activeAppObj = UPI_APPS.find((a) => a.id === selectedUpiApp) ?? UPI_APPS[0];
  const activeAppUri = buildUpiUrl(selectedUpiApp);

  const safeQrFallbackValue = `${HOTEL_INFO.phoneHref}`;

  const handleUpiAppClick = (appId: UpiAppId) => {
    onSelectMethod('upi');
    setSelectedUpiApp(appId);
    const url = buildUpiUrl(appId);
    if (url) {
      window.location.href = url;
    } else {
      setPanelView('qr');
    }
  };

  const handleCopyUpi = async () => {
    if (!hasVerifiedUpi) return;
    try {
      await navigator.clipboard.writeText(upiId.trim());
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const chosenLabel =
    selectedMethod === 'upi' ? `UPI (${activeAppObj.name})` : 'Credit / Debit Card';

  const handleVerifyPaymentSubmit = () => {
    const cleaned = utrInput.replace(/\s+/g, '');
    if (selectedMethod === 'cards') {
      setUtrError(
        'Online card payment requires a live payment gateway (e.g., Razorpay). Please pay via UPI or contact reception.'
      );
      return;
    }
    if (!/^[A-Za-z0-9]{10,22}$/.test(cleaned)) {
      setUtrError('Please enter your valid UPI Transaction / UTR ID (12 digits) after paying.');
      return;
    }
    setUtrError('');
    onSubmitPaymentReference(chosenLabel, cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-charcoal/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-gold/35 bg-ivory shadow-[0_32px_90px_rgba(0,0,0,0.45)] animate-fade-in">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-ivory/10 bg-charcoal px-5 sm:px-8 py-5 text-ivory shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                Payment Options
              </span>
              {bookingRef && (
                <span className="rounded-[3px] border border-gold/40 bg-gold/15 px-2 py-0.5 font-mono text-[10.5px] text-gold-light">
                  Ref {bookingRef}
                </span>
              )}
            </div>
            <h2
              id="payment-modal-title"
              className="mt-1.5 font-serif text-2xl sm:text-3xl font-normal text-ivory"
            >
              Payment Required to Confirm Booking
            </h2>
            {(bookingSummaryLabel || estimatedAmount) && (
              <p className="mt-1 text-[13px] text-ivory/70">
                {bookingSummaryLabel}
                {estimatedAmount && estimatedAmount > 0 && (
                  <>
                    {' · '}
                    <span className="font-semibold text-gold-light">
                      Total: ₹{estimatedAmount.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold"
            aria-label="Close payment options"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-charcoal/75">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Direct Payment · UPI &amp; Cards
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left: Admin-controlled Payment Methods */}
            <div className="lg:col-span-7 overflow-hidden rounded-[6px] border border-beige-deep bg-white shadow-sm divide-y divide-beige-deep/85">
              {/* 1. UPI OPTIONS */}
              {enabledMethods.upi && visibleUpiApps.length > 0 && (
              <div
                className={`p-5 sm:p-6 transition-colors duration-200 ${
                  selectedMethod === 'upi'
                    ? 'bg-[#FCF9F2] ring-1 ring-inset ring-gold/60'
                    : 'bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectMethod('upi')}
                  className="w-full text-left flex items-center gap-3"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      selectedMethod === 'upi'
                        ? 'border-gold bg-gold text-charcoal'
                        : 'border-charcoal/25 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <div>
                    <h3 className="font-sans text-[15.5px] font-semibold text-charcoal leading-tight">
                      UPI Options
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-charcoal/62">
                      Pay directly from your Bank Account
                    </p>
                  </div>
                </button>

                <div className="mt-4 pl-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {visibleUpiApps.map((app) => {
                    const isAppSelected =
                      selectedMethod === 'upi' && selectedUpiApp === app.id;
                    return (
                      <div
                        key={app.id}
                        className={`flex items-center justify-between gap-2 rounded-[6px] border p-2 transition-all ${
                          isAppSelected
                            ? 'border-gold bg-white shadow-[0_4px_14px_rgba(197,161,90,0.18)]'
                            : 'border-beige-deep bg-ivory/40 hover:border-gold/60 hover:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleUpiAppClick(app.id)}
                          className="flex flex-1 items-center gap-2 text-left min-w-0"
                        >
                          {app.logo}
                          <span className="truncate text-[12px] font-semibold text-charcoal">
                            Pay
                          </span>
                          <ExternalLink className="h-3 w-3 text-charcoal/45 shrink-0 ml-auto" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onSelectMethod('upi');
                            setSelectedUpiApp(app.id);
                            setPanelView('qr');
                          }}
                          className="shrink-0 inline-flex items-center gap-1 rounded-[4px] border border-beige-deep bg-ivory px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-charcoal/75 hover:border-gold hover:text-charcoal"
                        >
                          <QrCode className="h-3 w-3" />
                          QR
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {/* 2. Credit & Debit Cards */}
              {enabledMethods.cards && (
              <button
                type="button"
                onClick={() => onSelectMethod('cards')}
                aria-pressed={selectedMethod === 'cards'}
                className={`w-full text-left p-5 sm:p-6 transition-colors duration-200 ${
                  selectedMethod === 'cards'
                    ? 'bg-[#FCF9F2] ring-1 ring-inset ring-gold/60'
                    : 'bg-white hover:bg-ivory/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      selectedMethod === 'cards'
                        ? 'border-gold bg-gold text-charcoal'
                        : 'border-charcoal/25 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-sans text-[15.5px] font-semibold text-charcoal leading-tight">
                      Credit &amp; Debit Cards
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-charcoal/62">
                      Visa, MasterCard, Amex, RuPay and more
                    </p>
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <VisaLogo />
                      <MasterCardLogo />
                      <AmexLogo />
                      <RuPayLogo />
                    </div>
                  </div>
                </div>
              </button>
              )}
            </div>

            {/* Right: Clean QR Code / Open App Card */}
            <div className="lg:col-span-5 overflow-hidden rounded-[8px] border border-beige-deep bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-center gap-2 border-b border-beige-deep/75 bg-ivory/70 px-4 py-3">
                <GooglePayLogo />
                <PhonePeLogo />
                <PaytmLogo />
                <UpiMarkLogo />
              </div>

              <div className="grid grid-cols-2 border-b border-beige-deep/75 bg-ivory/40 text-[11px] font-semibold uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => setPanelView('qr')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 transition-colors ${
                    panelView === 'qr'
                      ? 'bg-white text-charcoal border-b-2 border-gold'
                      : 'text-charcoal/55 hover:text-charcoal'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Code
                </button>
                <button
                  type="button"
                  onClick={() => setPanelView('app')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 transition-colors ${
                    panelView === 'app'
                      ? 'bg-white text-charcoal border-b-2 border-gold'
                      : 'text-charcoal/55 hover:text-charcoal'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Open App
                </button>
              </div>

              <div className="flex flex-col items-center px-5 py-6">
                {panelView === 'qr' ? (
                  <>
                    <div className="rounded-[6px] border-2 border-charcoal/12 bg-white p-3.5 shadow-sm">
                      {hasQrImage ? (
                        <img
                          src={qrImageUrl}
                          alt={`Payment QR code for ${payeeName || HOTEL_INFO.name}`}
                          className="h-[190px] w-[190px] object-contain"
                        />
                      ) : hasVerifiedUpi && universalUpiUri ? (
                        <QRCodeSVG
                          value={universalUpiUri}
                          size={190}
                          level="M"
                          includeMargin={false}
                          fgColor="#171717"
                          bgColor="#FFFFFF"
                        />
                      ) : (
                        <QRCodeSVG
                          value={safeQrFallbackValue}
                          size={190}
                          level="M"
                          includeMargin={false}
                          fgColor="#171717"
                          bgColor="#FFFFFF"
                        />
                      )}
                    </div>

                    {hasVerifiedUpi ? (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-[4px] border border-beige-deep bg-ivory px-3 py-1 font-mono text-[12px] text-charcoal">
                        <span>{upiId}</span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="text-charcoal/55 hover:text-gold-deep"
                          aria-label="Copy UPI ID"
                        >
                          {copiedUpi ? (
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 text-center text-[12px] text-charcoal/65">
                        {payeeName || HOTEL_INFO.name}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="w-full space-y-2.5">
                    {UPI_APPS.map((app) => {
                      const href = buildUpiUrl(app.id);
                      if (href) {
                        return (
                          <a
                            key={app.id}
                            href={href}
                            className="flex w-full items-center justify-between rounded-[6px] border border-beige-deep bg-ivory/40 px-3.5 py-2.5 hover:border-gold hover:bg-white transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              {app.logo}
                              <span className="text-[13px] font-semibold text-charcoal">
                                Open {app.name}
                              </span>
                            </div>
                            <ExternalLink className="h-3.5 w-3.5 text-gold-deep" />
                          </a>
                        );
                      }
                      return (
                        <div
                          key={app.id}
                          className="flex w-full items-center justify-between rounded-[6px] border border-beige-deep bg-ivory/40 px-3.5 py-2.5 opacity-75"
                        >
                          <div className="flex items-center gap-2.5">
                            {app.logo}
                            <span className="text-[12.5px] font-medium text-charcoal/80">
                              {app.name}
                            </span>
                          </div>
                          <span className="text-[10px] uppercase tracking-[0.12em] text-charcoal/50">
                            Unavailable
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Payment Verification Input (Prevents confirming without payment) */}
                <div className="mt-5 w-full space-y-3 border-t border-beige-deep/75 pt-4">
                  <div className="flex items-start gap-2 rounded-[4px] border border-amber-500/35 bg-amber-50 px-3 py-2 text-[11.5px] leading-snug text-amber-900">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700" />
                    <span>
                      Booking is <strong>not confirmed</strong> until payment is completed and
                      verified.
                    </span>
                  </div>

                  {hasVerifiedUpi && activeAppUri && selectedMethod === 'upi' && (
                    <a
                      href={activeAppUri}
                      className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-gold px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-gold-light"
                    >
                      <Smartphone className="h-4 w-4" />
                      Open {activeAppObj.name} Now
                    </a>
                  )}

                  {selectedMethod === 'upi' && (
                    <div>
                      <label
                        htmlFor="utrInput"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal/70"
                      >
                        Enter UPI Transaction / UTR ID After Payment
                      </label>
                      <input
                        id="utrInput"
                        type="text"
                        value={utrInput}
                        onChange={(e) => {
                          setUtrInput(e.target.value);
                          if (utrError) setUtrError('');
                        }}
                        placeholder="e.g., 412345678901"
                        className="w-full rounded-[4px] border border-beige-deep bg-ivory/40 px-3 py-2.5 text-[13px] font-mono text-charcoal placeholder:font-sans placeholder:text-charcoal/40 focus:border-gold focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  {utrError && (
                    <p className="text-[11.5px] leading-snug text-red-700">{utrError}</p>
                  )}

                  <button
                    type="button"
                    onClick={handleVerifyPaymentSubmit}
                    className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-charcoal px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                  >
                    Submit Payment For Verification
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
