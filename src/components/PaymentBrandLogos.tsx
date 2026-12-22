import React from 'react';

const tileClass =
  'inline-flex h-8 items-center justify-center rounded-[4px] border border-charcoal/12 bg-white px-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0';

export const PhonePeLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className={`${tileClass} gap-1.5`} title="PhonePe">
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 h-[18px] w-[18px]" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#5F259F" />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        पे
      </text>
    </svg>
    {!compact && (
      <span className="text-[11.5px] font-bold tracking-tight text-[#5F259F]">PhonePe</span>
    )}
  </span>
);

export const GooglePayLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className={`${tileClass} gap-1`} title="Google Pay">
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.82-.07-1.64-.22-2.43H12v4.61h6.45a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.93l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.29a12 12 0 0 0 0 10.74l3.99-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.43-3.43A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.63l3.99 3.1C6.23 6.89 8.88 4.78 12 4.78Z"
      />
    </svg>
    {!compact && (
      <span className="text-[11.5px] font-semibold tracking-tight text-[#3C4043]">Pay</span>
    )}
  </span>
);

export const PaytmLogo: React.FC = () => (
  <span className={tileClass} title="Paytm">
    <span className="text-[12px] font-extrabold tracking-tight leading-none">
      <span className="text-[#002970]">Pay</span>
      <span className="text-[#00BAF2]">tm</span>
    </span>
  </span>
);

export const BhimUpiLogo: React.FC = () => (
  <span className={`${tileClass} gap-1`} title="BHIM UPI">
    <span className="text-[11.5px] font-extrabold tracking-tight text-[#1E293B]">BHIM</span>
    <svg viewBox="0 0 18 16" className="h-3.5 w-4" aria-hidden="true">
      <path d="M2 14L7 2H10.5L5.5 14H2Z" fill="#097939" />
      <path d="M7.5 14L12.5 2H16L11 14H7.5Z" fill="#F37021" />
    </svg>
    <span className="text-[10px] font-bold tracking-wider text-[#475569]">UPI</span>
  </span>
);

export const UpiMarkLogo: React.FC = () => (
  <span className={`${tileClass} gap-1`} title="UPI">
    <span className="text-[11.5px] font-extrabold italic tracking-tight text-[#4A4A4A]">UPI</span>
    <svg viewBox="0 0 16 14" className="h-3 w-3.5" aria-hidden="true">
      <path d="M1 13L5.5 1H8.8L4.3 13H1Z" fill="#097939" />
      <path d="M6.5 13L11 1H14.3L9.8 13H6.5Z" fill="#F37021" />
    </svg>
  </span>
);

export const VisaLogo: React.FC = () => (
  <span className={tileClass} title="Visa">
    <span className="text-[12.5px] font-black italic tracking-[-0.04em] text-[#1A1F71]">
      VISA
    </span>
  </span>
);

export const MasterCardLogo: React.FC = () => (
  <span className={`${tileClass} gap-1.5`} title="MasterCard">
    <svg viewBox="0 0 32 20" className="h-4 w-6" aria-hidden="true">
      <circle cx="12" cy="10" r="8.5" fill="#EB001B" />
      <circle cx="20" cy="10" r="8.5" fill="#F79E1B" fillOpacity="0.92" />
    </svg>
    <span className="text-[10.5px] font-semibold tracking-tight text-[#171717]">Mastercard</span>
  </span>
);

export const AmexLogo: React.FC = () => (
  <span
    className="inline-flex h-8 items-center justify-center rounded-[4px] bg-[#006FCF] px-2.5 shrink-0"
    title="American Express"
  >
    <span className="text-[10.5px] font-extrabold tracking-[0.06em] text-white">AMEX</span>
  </span>
);

export const RuPayLogo: React.FC = () => (
  <span className={`${tileClass} gap-1`} title="RuPay">
    <span className="text-[11.5px] font-extrabold italic tracking-tight text-[#1E3A8A]">
      RuPay
    </span>
    <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
      <path d="M1 11L5.5 1H8L3.5 11H1Z" fill="#F37021" />
      <path d="M4.5 11L9 1H11.5L7 11H4.5Z" fill="#097939" />
    </svg>
  </span>
);

export const BankChip: React.FC<{ name: string; color: string }> = ({ name, color }) => (
  <span className={`${tileClass} gap-1.5`}>
    <span
      className="h-2.5 w-2.5 rounded-full shrink-0"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
    <span className="text-[11px] font-bold tracking-tight text-charcoal/85">{name}</span>
  </span>
);

export const LazyPayLogo: React.FC = () => (
  <span
    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[4px] border border-[#E52D6A]/25 bg-[#FFF1F5] px-2.5 shrink-0"
    title="LazyPay"
  >
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <rect width="20" height="20" rx="5" fill="#E52D6A" />
      <path d="M6.5 5.5v8.5h7" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
    <span className="text-[11.5px] font-extrabold tracking-tight text-[#C2185B]">LazyPay</span>
  </span>
);
