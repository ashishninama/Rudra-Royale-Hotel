import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Menu,
  Pencil,
  Phone,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { CORE_PHOTOS, GALLERY_CATEGORIES } from '../data/hotelData';
import { useHotel } from '../context/HotelContext';
import type {
  BookingRecord,
  BookingStatus,
  EnabledPaymentMethods,
  GalleryCategory,
  GalleryItem,
  GuestTestimonial,
  RatingSource,
  RoomCategory,
} from '../types/hotel';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

type DashboardSection =
  | 'overview'
  | 'bookings'
  | 'content'
  | 'rooms'
  | 'photos'
  | 'payments'
  | 'reviews'
  | 'settings';

const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  payment_pending: {
    label: 'Payment Pending',
    badgeClass: 'border-charcoal/20 bg-ivory text-charcoal/75',
    icon: Clock,
  },
  verification_pending: {
    label: 'Verify Payment',
    badgeClass: 'border-amber-400/60 bg-amber-50 text-amber-900',
    icon: AlertCircle,
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'border-emerald-500/45 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'border-red-400/45 bg-red-50 text-red-800',
    icon: XCircle,
  },
};

function sanitizeWhatsAppPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

function readImageFileAsDataUrl(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onDone(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

const inputCls =
  'w-full border border-beige-deep bg-ivory/40 px-3.5 py-2.5 text-[13.5px] text-charcoal focus:border-gold focus:bg-white focus:outline-none';
const labelCls =
  'block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-charcoal/62 mb-1.5';

export const AdminDashboard: React.FC = () => {
  const {
    config,
    getPhotoSrc,
    updateSiteContent,
    updateMealTimings,
    saveRoom,
    deleteRoom,
    saveGalleryItem,
    deleteGalleryItem,
    saveRatingSource,
    deleteRatingSource,
    updateBookingStatus,
    deleteBooking,
    updatePaymentSettings,
    updateEnabledMethods,
    addTestimonial,
    updateTestimonial,
    removeTestimonial,
    setPhotoOverride,
    clearPhotoOverride,
    resetConfig,
    hasAdminAccount,
    isAdminAuthenticated,
    adminUsername,
    adminRecoveryQuestion,
    setupAdminAccount,
    loginAdmin,
    updateAdminCredentials,
    recoverAdminAccount,
    resetAdminLockOnly,
    logoutAdmin,
  } = useHotel();

  const [authUser, setAuthUser] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authConfirmPass, setAuthConfirmPass] = useState('');
  const [authRecoveryQ, setAuthRecoveryQ] = useState('What is your hotel city?');
  const [authRecoveryA, setAuthRecoveryA] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotAnswer, setForgotAnswer] = useState('');
  const [forgotNewUser, setForgotNewUser] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');

  // Change username / password inside dashboard
  const [acctCurrentPass, setAcctCurrentPass] = useState('');
  const [acctNewUser, setAcctNewUser] = useState('');
  const [acctNewPass, setAcctNewPass] = useState('');
  const [acctConfirmPass, setAcctConfirmPass] = useState('');
  const [acctRecQ, setAcctRecQ] = useState('');
  const [acctRecA, setAcctRecA] = useState('');
  const [acctMsg, setAcctMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [section, setSection] = useState<DashboardSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Bookings
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Room editor
  const [editingRoom, setEditingRoom] = useState<RoomCategory | null>(null);
  const [roomHighlightsText, setRoomHighlightsText] = useState('');

  // Gallery photo editor
  const [editingPhoto, setEditingPhoto] = useState<GalleryItem | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'All' | GalleryCategory>('All');

  // Testimonial editor
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [tQuote, setTQuote] = useState('');
  const [tGuestName, setTGuestName] = useState('');
  const [tSource, setTSource] = useState('MakeMyTrip Verified Guest');
  const [tStayLabel, setTStayLabel] = useState('');

  // Rating source editor
  const [editingSource, setEditingSource] = useState<RatingSource | null>(null);

  // Meal timing add
  const [mealName, setMealName] = useState('');
  const [mealHours, setMealHours] = useState('');
  const [mealDesc, setMealDesc] = useState('');

  // Copy feedback
  const [copiedJson, setCopiedJson] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const counts = useMemo(() => {
    const all = config.bookings.length;
    const verification = config.bookings.filter((b) => b.status === 'verification_pending').length;
    const payment = config.bookings.filter((b) => b.status === 'payment_pending').length;
    const confirmed = config.bookings.filter((b) => b.status === 'confirmed').length;
    return { all, verification, payment, confirmed };
  }, [config.bookings]);

  const roomBreakdown = useMemo(() => {
    const stats = config.rooms.map((room) => ({
      name: room.name,
      count: config.bookings.filter((b) => b.roomCategory === room.name).length,
    }));
    const max = Math.max(1, ...stats.map((s) => s.count));
    return { stats, max };
  }, [config.bookings, config.rooms]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return config.bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.refId.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.roomCategory.toLowerCase().includes(q) ||
        (b.utrRef ?? '').toLowerCase().includes(q)
      );
    });
  }, [config.bookings, statusFilter, searchQuery]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return config.galleryItems;
    return config.galleryItems.filter((g) => g.category === galleryFilter);
  }, [config.galleryItems, galleryFilter]);

  const handleBackToSite = () => {
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExportCsv = () => {
    const header = [
      'Ref ID',
      'Status',
      'Guest Name',
      'Phone',
      'Email',
      'Room Category',
      'Check-in',
      'Check-out',
      'Guests',
      'Payment Method',
      'UTR Ref',
      'Special Requests',
      'Created At',
    ];
    const rows = config.bookings.map((b) => [
      b.refId,
      b.status,
      b.guestName,
      b.phone,
      b.email,
      b.roomCategory,
      b.checkIn,
      b.checkOut,
      b.guests,
      b.paymentMethod ?? '',
      b.utrRef ?? '',
      (b.specialRequests ?? '').replace(/"/g, '""'),
      b.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rudra-royale-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildGuestWhatsAppHref = (b: BookingRecord) => {
    const target = sanitizeWhatsAppPhone(b.phone);
    const message =
      b.status === 'confirmed'
        ? `Hello ${b.guestName}, your stay at ${config.siteContent.name} (Ref: ${b.refId}) for ${b.roomCategory} (${b.checkIn} to ${b.checkOut}) is CONFIRMED.`
        : `Hello ${b.guestName}, regarding your booking request at ${config.siteContent.name} (Ref: ${b.refId}) for ${b.roomCategory} (${b.checkIn} to ${b.checkOut}).`;
    return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
  };

  const openNewRoom = () => {
    const nextNum = String(config.rooms.length + 1).padStart(2, '0');
    setEditingRoom({
      id: `room-${Date.now()}`,
      number: nextNum,
      name: '',
      tagline: '',
      size: 'Approx. 120 sq. ft.',
      bed: 'Double Bed',
      highlights: ['Attached Bathroom', 'Air Conditioning', 'Room Service'],
      description: '',
      image: {
        id: `room-img-${Date.now()}`,
        src: '/images/room-gold.jpg',
        alt: 'Guest room at Rudra Royale Hotel',
        label: 'New Room',
        recommendedRatio: '4:3',
      },
      secondaryImages: [],
      nightlyRate: null,
      rateNote: '',
    });
    setRoomHighlightsText('Attached Bathroom, Air Conditioning, Room Service');
  };

  const openEditRoom = (room: RoomCategory) => {
    setEditingRoom({ ...room, image: { ...room.image } });
    setRoomHighlightsText(room.highlights.join(', '));
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || !editingRoom.name.trim()) return;
    const highlights = roomHighlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    saveRoom({
      ...editingRoom,
      name: editingRoom.name.trim(),
      highlights,
      image: {
        ...editingRoom.image,
        alt: editingRoom.image.alt || `${editingRoom.name} at Rudra Royale Hotel`,
        label: editingRoom.name.trim(),
      },
    });
    setEditingRoom(null);
    showToast('Room saved to live website');
  };

  const openNewPhoto = () => {
    const id = `gal-${Date.now()}`;
    setEditingPhoto({
      id,
      category: 'Rooms',
      title: '',
      caption: '',
      image: {
        id: `img-${Date.now()}`,
        src: '',
        alt: 'Rudra Royale Hotel photograph',
        label: 'Hotel Photo',
        recommendedRatio: '4:3',
      },
      aspectClass: 'md:col-span-4 aspect-[4/3]',
    });
  };

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto || !editingPhoto.title.trim() || !editingPhoto.image.src.trim()) return;
    saveGalleryItem({
      ...editingPhoto,
      title: editingPhoto.title.trim(),
      image: {
        ...editingPhoto.image,
        alt: editingPhoto.image.alt || editingPhoto.title.trim(),
        label: editingPhoto.title.trim(),
      },
    });
    setEditingPhoto(null);
    showToast('Photo saved to gallery');
  };

  const handleSaveTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tQuote.trim() || !tGuestName.trim()) return;
    if (editingTestimonialId) {
      updateTestimonial({
        id: editingTestimonialId,
        quote: tQuote.trim(),
        guestName: tGuestName.trim(),
        source: tSource.trim() || 'Verified Guest',
        stayLabel: tStayLabel.trim(),
      });
      setEditingTestimonialId(null);
      showToast('Testimonial updated');
    } else {
      addTestimonial({
        quote: tQuote.trim(),
        guestName: tGuestName.trim(),
        source: tSource.trim() || 'Verified Guest',
        stayLabel: tStayLabel.trim(),
      });
      showToast('Testimonial added');
    }
    setTQuote('');
    setTGuestName('');
    setTStayLabel('');
  };

  const startEditTestimonial = (t: GuestTestimonial) => {
    setEditingTestimonialId(t.id);
    setTQuote(t.quote);
    setTGuestName(t.guestName);
    setTSource(t.source);
    setTStayLabel(t.stayLabel);
  };

  const handleSaveRatingSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSource || !editingSource.sourceName.trim()) return;
    saveRatingSource(editingSource);
    setEditingSource(null);
    showToast('Rating card saved');
  };

  const handleAddMealTiming = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim() || !mealHours.trim()) return;
    updateMealTimings([
      ...config.mealTimings,
      { name: mealName.trim(), hours: mealHours.trim(), description: mealDesc.trim() },
    ]);
    setMealName('');
    setMealHours('');
    setMealDesc('');
    showToast('Meal timing added');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // ignore
    }
  };

  const hasVerifiedUpi =
    config.paymentSettings.upiId.trim().length > 0 &&
    config.paymentSettings.upiId.includes('@');

  const previewUpiUri = hasVerifiedUpi
    ? `upi://pay?${new URLSearchParams({
        pa: config.paymentSettings.upiId.trim(),
        pn: config.paymentSettings.payeeName.trim() || config.siteContent.name,
        cu: 'INR',
      }).toString()}`
    : '';

  const NAV_ITEMS: Array<{
    id: DashboardSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: CalendarCheck2,
      badge: counts.verification > 0 ? counts.verification : undefined,
    },
    { id: 'content', label: 'Text & Content', icon: FileText },
    { id: 'rooms', label: 'Rooms', icon: BedDouble },
    { id: 'photos', label: 'Photos & Gallery', icon: ImageIcon },
    { id: 'payments', label: 'Payments & QR', icon: QrCode },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'settings', label: 'Account & Backup', icon: Link2 },
  ];

  const c = config.siteContent;
  const em = config.paymentSettings.enabledMethods;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    if (!hasAdminAccount) {
      if (authPass !== authConfirmPass) {
        setAuthError('Passwords do not match.');
        setAuthBusy(false);
        return;
      }
      const res = await setupAdminAccount(authUser, authPass, authRecoveryQ, authRecoveryA);
      if (!res.ok) setAuthError(res.error ?? 'Could not create admin account.');
    } else if (forgotMode) {
      const res = await recoverAdminAccount(forgotAnswer, forgotNewUser, forgotNewPass);
      if (!res.ok) setAuthError(res.error ?? 'Recovery failed.');
      else setForgotMode(false);
    } else {
      const res = await loginAdmin(authUser, authPass);
      if (!res.ok) setAuthError(res.error ?? 'Invalid username or password.');
    }
    setAuthBusy(false);
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setAcctMsg(null);
    if (acctNewPass && acctNewPass !== acctConfirmPass) {
      setAcctMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    const res = await updateAdminCredentials({
      currentPassword: acctCurrentPass,
      newUsername: acctNewUser || undefined,
      newPassword: acctNewPass || undefined,
      recoveryQuestion: acctRecQ || undefined,
      recoveryAnswer: acctRecA || undefined,
    });
    if (res.ok) {
      setAcctMsg({ type: 'ok', text: 'Admin username/password updated successfully.' });
      setAcctCurrentPass('');
      setAcctNewUser('');
      setAcctNewPass('');
      setAcctConfirmPass('');
      setAcctRecA('');
      showToast('Admin account updated');
    } else {
      setAcctMsg({ type: 'err', text: res.error ?? 'Update failed.' });
    }
  };

  /* ─── ADMIN-ONLY AUTH GATE ─── */
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-charcoal text-ivory flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-md border border-gold/30 bg-charcoal-soft/90 p-7 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className="flex flex-col items-center text-center mb-7">
            <BrandMark className="h-12 w-12 mb-4" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
              Restricted Staff Portal
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal text-ivory">
              {!hasAdminAccount
                ? 'Set Up Admin Access'
                : forgotMode
                  ? 'Reset Admin Login'
                  : 'Admin Sign In'}
            </h1>
            <p className="mt-2 text-[13px] font-light leading-relaxed text-ivory/65">
              {!hasAdminAccount
                ? 'Create your private admin username, password, and recovery answer.'
                : forgotMode
                  ? 'Answer your recovery question to set a new username and password.'
                  : 'Only authorized Rudra Royale Hotel administrators can access this dashboard.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {forgotMode && hasAdminAccount ? (
              <>
                {adminRecoveryQuestion ? (
                  <>
                    <div className="border border-gold/25 bg-charcoal px-4 py-3 text-[12.5px] text-gold-light">
                      <span className="block text-[9.5px] uppercase tracking-[0.2em] text-ivory/50 mb-1">
                        Recovery Question
                      </span>
                      {adminRecoveryQuestion}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        Recovery Answer
                      </label>
                      <input
                        type="text"
                        required
                        value={forgotAnswer}
                        onChange={(e) => setForgotAnswer(e.target.value)}
                        placeholder="Enter your saved answer"
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        New Admin Username (optional)
                      </label>
                      <input
                        type="text"
                        value={forgotNewUser}
                        onChange={(e) => setForgotNewUser(e.target.value)}
                        placeholder={adminUsername || 'Keep current username'}
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        New Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={forgotNewPass}
                        onChange={(e) => setForgotNewPass(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full inline-flex items-center justify-center gap-2 bg-gold py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:bg-gold-light"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Reset Login &amp; Sign In
                    </button>
                  </>
                ) : (
                  <p className="text-[12.5px] text-ivory/75 bg-charcoal border border-ivory/15 p-4 leading-relaxed">
                    No recovery question was saved for this existing login. Use the reset button
                    below to set a new admin username &amp; password (all bookings, photos, and
                    reviews remain completely safe).
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    resetAdminLockOnly();
                    setForgotMode(false);
                    setAuthError('');
                  }}
                  className="w-full border border-red-400/40 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-red-300 hover:bg-red-950/50 transition-colors"
                >
                  Reset Admin Lock Only (Keeps Site Data)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setAuthError('');
                  }}
                  className="w-full text-[11px] uppercase tracking-[0.16em] text-ivory/60 hover:text-gold"
                >
                  ← Back to Sign In
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                    Admin Username
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={authUser}
                    onChange={(e) => setAuthUser(e.target.value)}
                    placeholder="Enter username"
                    className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete={hasAdminAccount ? 'current-password' : 'new-password'}
                    value={authPass}
                    onChange={(e) => setAuthPass(e.target.value)}
                    placeholder={hasAdminAccount ? 'Enter password' : 'Minimum 6 characters'}
                    className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                  />
                </div>

                {!hasAdminAccount && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={authConfirmPass}
                        onChange={(e) => setAuthConfirmPass(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[14px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        Recovery Question (for Forgot Password)
                      </label>
                      <input
                        type="text"
                        required
                        value={authRecoveryQ}
                        onChange={(e) => setAuthRecoveryQ(e.target.value)}
                        placeholder="e.g., What is your favorite city?"
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[13.5px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                        Recovery Answer
                      </label>
                      <input
                        type="text"
                        required
                        value={authRecoveryA}
                        onChange={(e) => setAuthRecoveryA(e.target.value)}
                        placeholder="Remember this answer"
                        className="w-full border border-ivory/20 bg-charcoal px-4 py-3 text-[13.5px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {authError && (
                  <p className="text-[12.5px] text-red-400 bg-red-950/40 border border-red-500/30 px-3 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full inline-flex items-center justify-center gap-2 bg-gold py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:bg-gold-light transition-colors disabled:opacity-60"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {hasAdminAccount ? 'Sign In to Dashboard' : 'Create Admin Account'}
                </button>

                {hasAdminAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setAuthError('');
                    }}
                    className="w-full pt-1 text-[11.5px] text-gold/85 hover:text-gold-light underline underline-offset-4"
                  >
                    Forgot username or password?
                  </button>
                )}
              </>
            )}
          </form>

          <div className="mt-7 pt-5 border-t border-ivory/10 text-center space-y-3">
            <button
              type="button"
              onClick={handleBackToSite}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ivory/65 hover:text-gold transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Hotel Website
            </button>
            <p className="text-[10.5px] text-ivory/40 leading-relaxed">
              Protected locally in this browser with SHA-256 hashing.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[270px] lg:flex-col lg:fixed lg:inset-y-0 bg-charcoal text-ivory border-r border-gold/20">
        <div className="p-6 border-b border-ivory/10">
          <div className="flex items-center gap-3">
            <BrandMark className="h-9 w-9" />
            <div className="leading-none">
              <span className="block font-serif text-[15px] tracking-[0.18em] text-ivory">
                {c.shortName}
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.3em] text-gold">
                Admin CMS Portal
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-[13px] font-medium transition-colors rounded-[4px] ${
                  active
                    ? 'bg-gold text-charcoal font-semibold'
                    : 'text-ivory/75 hover:bg-charcoal-soft hover:text-ivory'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold ${
                      active ? 'bg-charcoal text-gold' : 'bg-amber-400 text-charcoal'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-ivory/10 space-y-2.5">
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full inline-flex items-center justify-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold hover:bg-gold hover:text-charcoal transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </button>
          <button
            type="button"
            onClick={handleBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 border border-ivory/25 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>
          <p className="text-[10.5px] text-ivory/42 leading-relaxed text-center">
            All edits update the live website immediately.
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-charcoal/75 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-[270px] flex-col bg-charcoal text-ivory h-full border-r border-gold/25">
            <div className="flex items-center justify-between p-5 border-b border-ivory/10">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" />
                <span className="font-serif text-sm tracking-[0.16em]">ADMIN</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-ivory/75 hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-[13px] rounded-[4px] ${
                      active ? 'bg-gold text-charcoal font-semibold' : 'text-ivory/80'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-amber-400 px-1.5 text-[10.5px] font-bold text-charcoal">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-5 border-t border-ivory/10 space-y-2.5">
              <button
                type="button"
                onClick={logoutAdmin}
                className="w-full inline-flex items-center justify-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log Out
              </button>
              <button
                type="button"
                onClick={handleBackToSite}
                className="w-full inline-flex items-center justify-center gap-2 border border-ivory/25 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-ivory"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Website
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-[270px] flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-beige-deep bg-white/95 backdrop-blur-sm px-5 sm:px-8 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden border border-beige-deep p-2 text-charcoal hover:border-gold"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                {c.name} · Admin Management
              </span>
              <h1 className="font-serif text-xl sm:text-2xl font-normal text-charcoal leading-tight">
                {NAV_ITEMS.find((n) => n.id === section)?.label}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBackToSite}
            className="inline-flex items-center gap-2 border border-charcoal/20 bg-ivory px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal hover:border-gold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Live Site</span>
          </button>
        </header>

        {/* Save Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-charcoal text-ivory border border-gold/50 px-5 py-3 text-[12.5px] shadow-xl animate-fade-in">
            <Check className="h-4 w-4 text-gold" />
            {toast}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1300px] w-full">
          {/* ─── OVERVIEW ─── */}
          {section === 'overview' && (
            <div className="space-y-7">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {[
                  { label: 'Total Requests', value: counts.all, color: 'text-charcoal' },
                  {
                    label: 'Verify Payment',
                    value: counts.verification,
                    color: 'text-amber-700',
                  },
                  { label: 'Rooms Active', value: config.rooms.length, color: 'text-charcoal' },
                  {
                    label: 'Gallery Photos',
                    value: config.galleryItems.length,
                    color: 'text-emerald-700',
                  },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-beige-deep p-5 sm:p-6">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/55">
                      {stat.label}
                    </span>
                    <span className={`mt-2 block font-serif text-4xl font-normal ${stat.color}`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-beige-deep p-6">
                  <h2 className="font-serif text-xl text-charcoal mb-4">
                    Room Request Breakdown
                  </h2>
                  <div className="space-y-4">
                    {roomBreakdown.stats.map((row) => (
                      <div key={row.name}>
                        <div className="flex justify-between text-[13px] mb-1.5">
                          <span className="font-medium">{row.name}</span>
                          <span className="font-serif text-gold-deep">{row.count}</span>
                        </div>
                        <div className="h-2 w-full bg-ivory rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gold transition-all"
                            style={{ width: `${(row.count / roomBreakdown.max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-beige-deep p-6">
                  <h2 className="font-serif text-xl text-charcoal mb-4">Quick Manage</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'content' as DashboardSection, label: 'Edit Text', icon: FileText },
                      { id: 'rooms' as DashboardSection, label: 'Manage Rooms', icon: BedDouble },
                      { id: 'photos' as DashboardSection, label: 'Edit Photos', icon: ImageIcon },
                      { id: 'payments' as DashboardSection, label: 'Payment & QR', icon: QrCode },
                      { id: 'reviews' as DashboardSection, label: 'Manage Reviews', icon: Star },
                      {
                        id: 'bookings' as DashboardSection,
                        label: `Bookings (${counts.all})`,
                        icon: CalendarCheck2,
                      },
                    ].map((tile) => {
                      const Icon = tile.icon;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => setSection(tile.id)}
                          className="flex flex-col items-start gap-2 border border-beige-deep bg-ivory/40 p-4 text-left hover:border-gold hover:bg-white transition-colors"
                        >
                          <Icon className="h-4 w-4 text-gold-deep" />
                          <span className="text-[12.5px] font-semibold text-charcoal">
                            {tile.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── BOOKINGS ─── */}
          {section === 'bookings' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="h-4 w-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Ref ID, guest, phone, room, or UTR..."
                    className="w-full border border-beige-deep bg-white pl-10 pr-4 py-2.5 text-[13.5px] focus:border-gold focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={config.bookings.length === 0}
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `All (${counts.all})` },
                    { id: 'verification_pending', label: `Verify (${counts.verification})` },
                    { id: 'payment_pending', label: `Pending (${counts.payment})` },
                    { id: 'confirmed', label: `Confirmed (${counts.confirmed})` },
                    { id: 'cancelled', label: 'Cancelled' },
                  ] as Array<{ id: 'all' | BookingStatus; label: string }>
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                      statusFilter === pill.id
                        ? 'border-charcoal bg-charcoal text-ivory'
                        : 'border-beige-deep bg-white text-charcoal/70 hover:border-gold'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {filteredBookings.length === 0 ? (
                <div className="bg-white border border-beige-deep p-12 text-center text-[13.5px] text-charcoal/55">
                  No matching bookings.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((b) => {
                    const meta = STATUS_META[b.status];
                    const StatusIcon = meta.icon;
                    return (
                      <div key={b.id} className="bg-white border border-beige-deep p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige-deep/75 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-[12px] font-semibold bg-ivory px-2 py-0.5 border border-beige-deep">
                                {b.refId}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-[3px] border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase ${meta.badgeClass}`}
                              >
                                <StatusIcon className="h-3 w-3" />
                                {meta.label}
                              </span>
                            </div>
                            <h3 className="mt-2 font-serif text-2xl">{b.guestName}</h3>
                            <p className="text-[12.5px] text-charcoal/60">
                              {b.phone} · {b.email}
                            </p>
                          </div>

                          <div className="text-left sm:text-right text-[13px]">
                            <p className="font-semibold">{b.roomCategory}</p>
                            <p className="text-charcoal/70">
                              {b.checkIn} → {b.checkOut} · {b.guests} guest(s)
                            </p>
                            {b.utrRef && (
                              <p className="mt-1 font-mono text-[12px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 inline-block">
                                {b.paymentMethod || 'UPI'} · UTR: {b.utrRef}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-2">
                            {b.status !== 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateBookingStatus(b.refId, 'confirmed');
                                  showToast(`Booking ${b.refId} confirmed`);
                                }}
                                className="inline-flex items-center gap-1.5 bg-emerald-700 px-4 py-2 text-[11px] font-semibold uppercase text-white hover:bg-emerald-800"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Confirm
                              </button>
                            )}
                            {b.status !== 'cancelled' && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateBookingStatus(b.refId, 'cancelled');
                                  showToast(`Booking ${b.refId} cancelled`);
                                }}
                                className="inline-flex items-center gap-1.5 border border-red-300 px-3.5 py-2 text-[11px] font-semibold uppercase text-red-700 hover:bg-red-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel
                              </button>
                            )}
                            <a
                              href={buildGuestWhatsAppHref(b)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 border border-[#25D366]/45 bg-[#F2FDF6] px-3.5 py-2 text-[11px] font-semibold uppercase text-[#128C7E]"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
                              WhatsApp
                            </a>
                            <a
                              href={`tel:${b.phone}`}
                              className="inline-flex items-center gap-1.5 border border-beige-deep px-3.5 py-2 text-[11px] font-semibold uppercase"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              deleteBooking(b.refId);
                              showToast('Booking deleted');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── TEXT & CONTENT CMS ─── */}
          {section === 'content' && (
            <div className="space-y-6">
              <div className="bg-white border border-beige-deep p-6 space-y-5">
                <h2 className="font-serif text-xl">Brand &amp; Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Hotel Full Name</label>
                    <input
                      className={inputCls}
                      value={c.name}
                      onChange={(e) => updateSiteContent({ name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Category Label</label>
                    <input
                      className={inputCls}
                      value={c.category}
                      onChange={(e) => updateSiteContent({ category: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Header Wordmark (Line 1)</label>
                    <input
                      className={inputCls}
                      value={c.shortName}
                      onChange={(e) => updateSiteContent({ shortName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Header Sub-label (Line 2)</label>
                    <input
                      className={inputCls}
                      value={c.subName}
                      onChange={(e) => updateSiteContent({ subName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Display Phone Number</label>
                    <input
                      className={inputCls}
                      value={c.phoneDisplay}
                      onChange={(e) => updateSiteContent({ phoneDisplay: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>WhatsApp Number (digits with country code)</label>
                    <input
                      className={inputCls}
                      value={c.whatsappNumber}
                      onChange={(e) => updateSiteContent({ whatsappNumber: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Full Address (one line per row)</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={c.addressText}
                      onChange={(e) => updateSiteContent({ addressText: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Google Maps Directions URL</label>
                    <input
                      className={inputCls}
                      value={c.directionsUrl}
                      onChange={(e) => updateSiteContent({ directionsUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-beige-deep p-6 space-y-5">
                <h2 className="font-serif text-xl">Hero, About, Dining &amp; Footer Text</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Hero Heading Line 1</label>
                    <input
                      className={inputCls}
                      value={c.heroTitleLine1}
                      onChange={(e) => updateSiteContent({ heroTitleLine1: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hero Heading Line 2</label>
                    <input
                      className={inputCls}
                      value={c.heroTitleLine2}
                      onChange={(e) => updateSiteContent({ heroTitleLine2: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Hero Supporting Text</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={c.heroSubtitle}
                      onChange={(e) => updateSiteContent({ heroSubtitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>About Heading</label>
                    <input
                      className={inputCls}
                      value={c.aboutHeading}
                      onChange={(e) => updateSiteContent({ aboutHeading: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Location Heading</label>
                    <input
                      className={inputCls}
                      value={c.locationHeading}
                      onChange={(e) => updateSiteContent({ locationHeading: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>About Description</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={c.aboutParagraph}
                      onChange={(e) => updateSiteContent({ aboutParagraph: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Dining Heading</label>
                    <input
                      className={inputCls}
                      value={c.diningHeading}
                      onChange={(e) => updateSiteContent({ diningHeading: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Footer Tagline</label>
                    <input
                      className={inputCls}
                      value={c.tagline}
                      onChange={(e) => updateSiteContent({ tagline: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Dining Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={c.diningDescription}
                      onChange={(e) => updateSiteContent({ diningDescription: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Footer Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={c.footerDescription}
                      onChange={(e) => updateSiteContent({ footerDescription: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Editable & Deletable Meal Timings */}
              <div className="bg-white border border-beige-deep p-6 space-y-4">
                <h2 className="font-serif text-xl">Dining Meal Timings</h2>
                <div className="space-y-3">
                  {config.mealTimings.map((meal, idx) => (
                    <div
                      key={`${meal.name}-${idx}`}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 border border-beige-deep p-3.5 bg-ivory/35 items-center"
                    >
                      <input
                        className={`${inputCls} md:col-span-3`}
                        value={meal.name}
                        onChange={(e) => {
                          const next = [...config.mealTimings];
                          next[idx] = { ...meal, name: e.target.value };
                          updateMealTimings(next);
                        }}
                      />
                      <input
                        className={`${inputCls} md:col-span-3`}
                        value={meal.hours}
                        onChange={(e) => {
                          const next = [...config.mealTimings];
                          next[idx] = { ...meal, hours: e.target.value };
                          updateMealTimings(next);
                        }}
                      />
                      <input
                        className={`${inputCls} md:col-span-5`}
                        value={meal.description}
                        onChange={(e) => {
                          const next = [...config.mealTimings];
                          next[idx] = { ...meal, description: e.target.value };
                          updateMealTimings(next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateMealTimings(config.mealTimings.filter((_, i) => i !== idx));
                          showToast('Meal timing deleted');
                        }}
                        className="md:col-span-1 flex items-center justify-center p-2 text-red-700 hover:bg-red-50"
                        title="Delete meal timing"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddMealTiming}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-beige-deep"
                >
                  <input
                    className={`${inputCls} md:col-span-3`}
                    placeholder="Meal name (e.g., High Tea)"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                  />
                  <input
                    className={`${inputCls} md:col-span-3`}
                    placeholder="04:30 PM – 06:00 PM"
                    value={mealHours}
                    onChange={(e) => setMealHours(e.target.value)}
                  />
                  <input
                    className={`${inputCls} md:col-span-4`}
                    placeholder="Short description..."
                    value={mealDesc}
                    onChange={(e) => setMealDesc(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="md:col-span-2 bg-charcoal text-ivory px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-gold hover:text-charcoal"
                  >
                    + Add Meal
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ─── ROOMS CRUD ─── */}
          {section === 'rooms' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-[13.5px] text-charcoal/65">
                  Add, edit, or delete rooms shown on the website and in the booking dropdown.
                </p>
                <button
                  type="button"
                  onClick={openNewRoom}
                  className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-gold hover:text-charcoal"
                >
                  <Plus className="h-4 w-4" />
                  Add Room
                </button>
              </div>

              {editingRoom && (
                <form
                  onSubmit={handleSaveRoom}
                  className="bg-white border-2 border-gold p-6 space-y-4 shadow-md"
                >
                  <div className="flex items-center justify-between border-b border-beige-deep pb-3">
                    <h2 className="font-serif text-xl">
                      {editingRoom.name ? `Edit: ${editingRoom.name}` : 'Add New Room'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingRoom(null)}
                      className="p-1.5 text-charcoal/55 hover:text-charcoal"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Room Name *</label>
                      <input
                        required
                        className={inputCls}
                        value={editingRoom.name}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Room Price (₹ / Night)</label>
                      <input
                        type="number"
                        min={0}
                        placeholder="e.g., 2500"
                        className={inputCls}
                        value={editingRoom.nightlyRate ?? ''}
                        onChange={(e) =>
                          setEditingRoom({
                            ...editingRoom,
                            nightlyRate: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Display Number (e.g., 01)</label>
                      <input
                        className={inputCls}
                        value={editingRoom.number}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, number: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Room Size</label>
                      <input
                        className={inputCls}
                        value={editingRoom.size}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, size: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Bed Category</label>
                      <input
                        className={inputCls}
                        value={editingRoom.bed}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, bed: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Tagline</label>
                      <input
                        className={inputCls}
                        value={editingRoom.tagline}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, tagline: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Description</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={editingRoom.description}
                        onChange={(e) =>
                          setEditingRoom({ ...editingRoom, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Highlights (comma-separated)</label>
                      <input
                        className={inputCls}
                        value={roomHighlightsText}
                        onChange={(e) => setRoomHighlightsText(e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Room Photo Path / URL or Upload</label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          className={inputCls}
                          value={editingRoom.image.src}
                          onChange={(e) =>
                            setEditingRoom({
                              ...editingRoom,
                              image: { ...editingRoom.image, src: e.target.value },
                            })
                          }
                        />
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-gold bg-ivory px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal hover:bg-gold shrink-0">
                          <Upload className="h-3.5 w-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                readImageFileAsDataUrl(file, (url) => {
                                  setEditingRoom((prev) =>
                                    prev
                                      ? { ...prev, image: { ...prev.image, src: url } }
                                      : null
                                  );
                                });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="bg-charcoal px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      Save Room
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRoom(null)}
                      className="border border-beige-deep px-5 py-2.5 text-[11px] uppercase tracking-[0.14em]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {config.rooms.map((room) => (
                  <div
                    key={room.id}
                    className="bg-white border border-beige-deep overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-ivory overflow-hidden">
                      <img
                        src={getPhotoSrc(room.image.id, room.image.src)}
                        alt={room.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                          Room {room.number} · {room.size}
                        </span>
                        <h3 className="mt-1 font-serif text-xl">{room.name}</h3>
                        <p className="mt-1 text-[12.5px] text-charcoal/65">{room.bed}</p>
                        <p className="mt-2 font-serif text-lg text-charcoal">
                          {room.nightlyRate && room.nightlyRate > 0
                            ? `₹${room.nightlyRate.toLocaleString('en-IN')} / night`
                            : 'Price not set yet'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditRoom(room)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 border border-beige-deep py-2 text-[11px] font-semibold uppercase hover:border-gold"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteRoom(room.id);
                            showToast(`Deleted ${room.name}`);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 border border-red-200 px-3.5 py-2 text-[11px] font-semibold uppercase text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── PHOTOS & GALLERY CRUD ─── */}
          {section === 'photos' && (
            <div className="space-y-7">
              {/* Core Site Photos (Hero, About, Exterior) */}
              <div className="bg-white border border-beige-deep p-6 space-y-4">
                <h2 className="font-serif text-xl">Hero, About &amp; Exterior Banner Photos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    CORE_PHOTOS.hero,
                    CORE_PHOTOS.aboutMain,
                    CORE_PHOTOS.aboutInset,
                    CORE_PHOTOS.exterior,
                  ].map((slot) => (
                    <div key={slot.id} className="border border-beige-deep p-3 space-y-2.5 bg-ivory/30">
                      <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                        <img
                          src={getPhotoSrc(slot.id, slot.src)}
                          alt={slot.label}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="font-serif text-[14.5px] leading-tight">{slot.label}</p>
                      <input
                        className="w-full border border-beige-deep bg-white px-2.5 py-1.5 text-[11.5px]"
                        placeholder="Paste new URL..."
                        value={config.photoOverrides[slot.id] ?? ''}
                        onChange={(e) => setPhotoOverride(slot.id, e.target.value)}
                      />
                      <div className="flex gap-2">
                        <label className="flex-1 inline-flex cursor-pointer items-center justify-center gap-1 border border-gold bg-white py-1.5 text-[10px] font-semibold uppercase hover:bg-gold">
                          <Upload className="h-3 w-3" />
                          Replace
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                readImageFileAsDataUrl(file, (url) => {
                                  setPhotoOverride(slot.id, url);
                                  showToast(`Updated ${slot.label}`);
                                });
                              }
                            }}
                          />
                        </label>
                        {config.photoOverrides[slot.id] && (
                          <button
                            type="button"
                            onClick={() => {
                              clearPhotoOverride(slot.id);
                              showToast('Restored original photo');
                            }}
                            className="border border-red-200 px-2.5 py-1.5 text-[10px] text-red-700 hover:bg-red-50"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gallery Manager */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {GALLERY_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGalleryFilter(cat)}
                        className={`border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                          galleryFilter === cat
                            ? 'border-charcoal bg-charcoal text-ivory'
                            : 'border-beige-deep bg-white text-charcoal/70'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={openNewPhoto}
                    className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-gold hover:text-charcoal"
                  >
                    <Plus className="h-4 w-4" />
                    Add Photo
                  </button>
                </div>

                {editingPhoto && (
                  <form
                    onSubmit={handleSavePhoto}
                    className="bg-white border-2 border-gold p-6 space-y-4 shadow-md"
                  >
                    <div className="flex items-center justify-between border-b border-beige-deep pb-3">
                      <h3 className="font-serif text-xl">
                        {editingPhoto.title ? `Edit: ${editingPhoto.title}` : 'Add Gallery Photo'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingPhoto(null)}
                        className="p-1.5"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Title *</label>
                        <input
                          required
                          className={inputCls}
                          value={editingPhoto.title}
                          onChange={(e) =>
                            setEditingPhoto({ ...editingPhoto, title: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Category</label>
                        <select
                          className={inputCls}
                          value={editingPhoto.category}
                          onChange={(e) =>
                            setEditingPhoto({
                              ...editingPhoto,
                              category: e.target.value as GalleryCategory,
                            })
                          }
                        >
                          {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelCls}>Caption</label>
                        <input
                          className={inputCls}
                          value={editingPhoto.caption}
                          onChange={(e) =>
                            setEditingPhoto({ ...editingPhoto, caption: e.target.value })
                          }
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelCls}>Image URL / Path or Upload *</label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            required
                            className={inputCls}
                            placeholder="/images/... or https://..."
                            value={editingPhoto.image.src}
                            onChange={(e) =>
                              setEditingPhoto({
                                ...editingPhoto,
                                image: { ...editingPhoto.image, src: e.target.value },
                              })
                            }
                          />
                          <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-gold bg-ivory px-4 py-2 text-[11px] font-semibold uppercase hover:bg-gold shrink-0">
                            <Upload className="h-3.5 w-3.5" />
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  readImageFileAsDataUrl(file, (url) => {
                                    setEditingPhoto((prev) =>
                                      prev
                                        ? { ...prev, image: { ...prev.image, src: url } }
                                        : null
                                    );
                                  });
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="bg-charcoal px-6 py-2.5 text-[11px] font-semibold uppercase text-ivory hover:bg-gold hover:text-charcoal"
                      >
                        Save Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPhoto(null)}
                        className="border border-beige-deep px-5 py-2.5 text-[11px] uppercase"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredGallery.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-beige-deep p-3 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                          <img
                            src={getPhotoSrc(item.image.id, item.image.src)}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="mt-2.5 block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                          {item.category}
                        </span>
                        <p className="font-serif text-[15px] leading-snug">{item.title}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPhoto({ ...item, image: { ...item.image } })}
                          className="flex-1 inline-flex items-center justify-center gap-1 border border-beige-deep py-1.5 text-[10.5px] font-semibold uppercase hover:border-gold"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGalleryItem(item.id);
                            showToast('Photo deleted from gallery');
                          }}
                          className="inline-flex items-center justify-center gap-1 border border-red-200 px-3 py-1.5 text-[10.5px] font-semibold uppercase text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── PAYMENTS & QR ─── */}
          {section === 'payments' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                {/* Toggle Payment Methods */}
                <div className="bg-white border border-beige-deep p-6 space-y-4">
                  <h2 className="font-serif text-xl">Enable / Disable Payment Methods</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { key: 'upi', label: 'UPI Section' },
                        { key: 'gpay', label: 'Google Pay' },
                        { key: 'phonepe', label: 'PhonePe' },
                        { key: 'paytm', label: 'Paytm' },
                        { key: 'anyUpi', label: 'Any UPI / BHIM' },
                        { key: 'cards', label: 'Credit/Debit Cards' },
                      ] as Array<{ key: keyof EnabledPaymentMethods; label: string }>
                    ).map((m) => (
                      <label
                        key={m.key}
                        className="flex items-center gap-2.5 border border-beige-deep bg-ivory/40 px-3.5 py-2.5 cursor-pointer hover:border-gold"
                      >
                        <input
                          type="checkbox"
                          checked={em[m.key]}
                          onChange={(e) => {
                            updateEnabledMethods({ [m.key]: e.target.checked });
                            showToast(`${m.label} ${e.target.checked ? 'enabled' : 'hidden'}`);
                          }}
                          className="accent-charcoal h-4 w-4"
                        />
                        <span className="text-[12.5px] font-medium">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* UPI & QR Details */}
                <div className="bg-white border border-beige-deep p-6 space-y-5">
                  <h2 className="font-serif text-xl">UPI ID &amp; QR Code Image</h2>

                  <div>
                    <label className={labelCls}>Verified Merchant UPI ID</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g., rudraroyale@okaxis"
                        value={config.paymentSettings.upiId}
                        onChange={(e) => updatePaymentSettings({ upiId: e.target.value })}
                        className={`${inputCls} font-mono`}
                      />
                      {config.paymentSettings.upiId && (
                        <button
                          type="button"
                          onClick={() => {
                            updatePaymentSettings({ upiId: '' });
                            showToast('UPI ID removed');
                          }}
                          className="border border-red-200 px-3 text-red-700 hover:bg-red-50"
                          title="Delete UPI ID"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Payee Display Name</label>
                    <input
                      type="text"
                      value={config.paymentSettings.payeeName}
                      onChange={(e) => updatePaymentSettings({ payeeName: e.target.value })}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Official QR Code Image (URL or Upload)</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="/images/payment-qr.jpg or https://..."
                        value={config.paymentSettings.qrImageUrl}
                        onChange={(e) => updatePaymentSettings({ qrImageUrl: e.target.value })}
                        className={inputCls}
                      />
                      <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-gold bg-ivory px-4 py-2 text-[11px] font-semibold uppercase hover:bg-gold shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                        Upload QR
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              readImageFileAsDataUrl(file, (url) => {
                                updatePaymentSettings({ qrImageUrl: url });
                                showToast('QR Code image uploaded');
                              });
                            }
                          }}
                        />
                      </label>
                      {config.paymentSettings.qrImageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            updatePaymentSettings({ qrImageUrl: '' });
                            showToast('QR Code image deleted');
                          }}
                          className="border border-red-200 px-3 text-red-700 hover:bg-red-50"
                          title="Delete QR Image"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live QR Preview */}
              <div className="lg:col-span-5 bg-white border border-beige-deep p-6 flex flex-col items-center text-center">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-deep mb-4">
                  Live QR Preview
                </span>
                <div className="rounded-[6px] border-2 border-charcoal/12 bg-white p-4">
                  {config.paymentSettings.qrImageUrl.trim() ? (
                    <img
                      src={config.paymentSettings.qrImageUrl.trim()}
                      alt="Configured payment QR preview"
                      className="h-[195px] w-[195px] object-contain"
                    />
                  ) : hasVerifiedUpi ? (
                    <QRCodeSVG
                      value={previewUpiUri}
                      size={195}
                      level="M"
                      fgColor="#171717"
                      bgColor="#FFFFFF"
                    />
                  ) : (
                    <div className="h-[195px] w-[195px] flex flex-col items-center justify-center text-charcoal/45 bg-ivory/60 px-4">
                      <QrCode className="h-10 w-10 mb-2 stroke-[1.3]" />
                      <span className="text-[12px]">Enter UPI ID or upload QR</span>
                    </div>
                  )}
                </div>
                <p className="mt-4 font-serif text-lg">
                  {config.paymentSettings.payeeName || c.name}
                </p>
                {hasVerifiedUpi && (
                  <p className="mt-1 font-mono text-[12px] text-charcoal/65">
                    {config.paymentSettings.upiId}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ─── REVIEWS & RATINGS ─── */}
          {section === 'reviews' && (
            <div className="space-y-8">
              {/* Platform Rating Plaques CRUD */}
              <div className="bg-white border border-beige-deep p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl">Rating Platform Cards</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSource({
                        id: `src-${Date.now()}`,
                        sourceName: '',
                        score: '4.0',
                        outOf: '/5',
                        statsLine: '',
                        note: 'Supplied platform reference data.',
                        platformUrl: '',
                        platformLabel: 'Visit Platform',
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-charcoal px-4 py-2 text-[11px] font-semibold uppercase text-ivory hover:bg-gold hover:text-charcoal"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Source
                  </button>
                </div>

                {editingSource && (
                  <form
                    onSubmit={handleSaveRatingSource}
                    className="border-2 border-gold bg-ivory/40 p-5 space-y-3"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        required
                        className={inputCls}
                        placeholder="Platform Name"
                        value={editingSource.sourceName}
                        onChange={(e) =>
                          setEditingSource({ ...editingSource, sourceName: e.target.value })
                        }
                      />
                      <input
                        className={inputCls}
                        placeholder="Score (e.g., 3.9)"
                        value={editingSource.score}
                        onChange={(e) =>
                          setEditingSource({ ...editingSource, score: e.target.value })
                        }
                      />
                      <input
                        className={inputCls}
                        placeholder="Stats (e.g., 2,872 ratings)"
                        value={editingSource.statsLine}
                        onChange={(e) =>
                          setEditingSource({ ...editingSource, statsLine: e.target.value })
                        }
                      />
                      <input
                        className={`${inputCls} md:col-span-2`}
                        placeholder="Verified platform link https://..."
                        value={editingSource.platformUrl}
                        onChange={(e) =>
                          setEditingSource({ ...editingSource, platformUrl: e.target.value })
                        }
                      />
                      <input
                        className={inputCls}
                        placeholder="Button label"
                        value={editingSource.platformLabel}
                        onChange={(e) =>
                          setEditingSource({ ...editingSource, platformLabel: e.target.value })
                        }
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-charcoal px-5 py-2 text-[11px] font-semibold uppercase text-ivory hover:bg-gold hover:text-charcoal"
                      >
                        Save Rating Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSource(null)}
                        className="border border-beige-deep px-4 py-2 text-[11px] uppercase bg-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {config.ratingSources.map((src) => (
                    <div
                      key={src.id}
                      className="border border-beige-deep bg-ivory/35 p-4 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                          {src.sourceName}
                        </p>
                        <p className="font-serif text-3xl mt-1">
                          {src.score}
                          <span className="text-lg text-charcoal/50">{src.outOf}</span>
                        </p>
                        <p className="text-[12.5px] text-charcoal/70 mt-1">{src.statsLine}</p>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingSource({ ...src })}
                          className="border border-beige-deep bg-white p-2 hover:border-gold"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteRatingSource(src.id);
                            showToast('Rating card deleted');
                          }}
                          className="border border-red-200 bg-white p-2 text-red-700 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guest Testimonials CRUD */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveTestimonial}
                  className="lg:col-span-5 bg-white border border-beige-deep p-6 space-y-4"
                >
                  <h2 className="font-serif text-xl">
                    {editingTestimonialId ? 'Edit Guest Review' : 'Add Guest Review'}
                  </h2>
                  <textarea
                    rows={4}
                    required
                    placeholder="Exact verified guest review quotation..."
                    value={tQuote}
                    onChange={(e) => setTQuote(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Verified guest name"
                    value={tGuestName}
                    onChange={(e) => setTGuestName(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Platform (e.g., MakeMyTrip)"
                    value={tSource}
                    onChange={(e) => setTSource(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Stay label (optional)"
                    value={tStayLabel}
                    onChange={(e) => setTStayLabel(e.target.value)}
                    className={inputCls}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-charcoal py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      {editingTestimonialId ? 'Update Review' : 'Add Review'}
                    </button>
                    {editingTestimonialId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestimonialId(null);
                          setTQuote('');
                          setTGuestName('');
                          setTStayLabel('');
                        }}
                        className="border border-beige-deep px-4 py-3 text-[11px] uppercase"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-serif text-xl">
                    Published Testimonials ({config.testimonials.length})
                  </h2>
                  {config.testimonials.length === 0 ? (
                    <div className="bg-white border border-beige-deep p-10 text-center text-[13.5px] text-charcoal/55">
                      No testimonials added yet.
                    </div>
                  ) : (
                    config.testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-start justify-between gap-4 bg-white border border-beige-deep p-5"
                      >
                        <div>
                          <p className="font-serif italic text-[16px]">“{t.quote}”</p>
                          <p className="mt-2 text-[12px] text-charcoal/60">
                            {t.guestName} · {t.source}
                            {t.stayLabel ? ` · ${t.stayLabel}` : ''}
                          </p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditTestimonial(t)}
                            className="p-2 border border-beige-deep hover:border-gold"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              removeTestimonial(t.id);
                              showToast('Review deleted');
                            }}
                            className="p-2 border border-red-200 text-red-700 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── ACCOUNT SECURITY, BACKUP & RESET ─── */}
          {section === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Change Admin Username, Password & Recovery Question */}
              <form
                onSubmit={handleChangeCredentials}
                className="lg:col-span-7 bg-white border border-beige-deep p-6 space-y-4"
              >
                <div className="border-b border-beige-deep pb-3">
                  <h2 className="font-serif text-xl">Change Admin Username &amp; Password</h2>
                  <p className="mt-1 text-[12.5px] text-charcoal/60">
                    Currently signed in as <strong className="text-charcoal">{adminUsername}</strong>
                  </p>
                </div>

                <div>
                  <label className={labelCls}>Current Password *</label>
                  <input
                    type="password"
                    required
                    value={acctCurrentPass}
                    onChange={(e) => setAcctCurrentPass(e.target.value)}
                    placeholder="Enter current password to confirm"
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>New Username (optional)</label>
                    <input
                      type="text"
                      value={acctNewUser}
                      onChange={(e) => setAcctNewUser(e.target.value)}
                      placeholder={adminUsername || 'Leave blank to keep'}
                      className={inputCls}
                    />
                  </div>
                  <div className="hidden sm:block" />
                  <div>
                    <label className={labelCls}>New Password (optional)</label>
                    <input
                      type="password"
                      value={acctNewPass}
                      onChange={(e) => setAcctNewPass(e.target.value)}
                      placeholder="Min 6 characters"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Confirm New Password</label>
                    <input
                      type="password"
                      value={acctConfirmPass}
                      onChange={(e) => setAcctConfirmPass(e.target.value)}
                      placeholder="Re-enter new password"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="border-t border-beige-deep pt-4 space-y-3">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                    Update Forgot-Password Recovery Question (Optional)
                  </span>
                  <input
                    type="text"
                    value={acctRecQ}
                    onChange={(e) => setAcctRecQ(e.target.value)}
                    placeholder={adminRecoveryQuestion || 'e.g., What is your favorite city?'}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={acctRecA}
                    onChange={(e) => setAcctRecA(e.target.value)}
                    placeholder="New recovery answer"
                    className={inputCls}
                  />
                </div>

                {acctMsg && (
                  <p
                    className={`text-[12.5px] px-3.5 py-2.5 border ${
                      acctMsg.type === 'ok'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    {acctMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="bg-charcoal px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-charcoal transition-colors"
                >
                  Save Admin Login Details
                </button>
              </form>

              {/* Backup & Reset */}
              <div className="lg:col-span-5 bg-white border border-beige-deep p-6 space-y-4">
                <h2 className="font-serif text-xl">Backup &amp; Reset All Data</h2>
                <p className="text-[13px] text-charcoal/65 leading-relaxed">
                  Copy a JSON backup of all your edited text, rooms, photos, payment settings,
                  reviews, and bookings — or restore default data.
                </p>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="w-full inline-flex items-center justify-center gap-2 bg-charcoal py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-gold hover:text-charcoal"
                >
                  {copiedJson ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedJson ? 'Full Backup JSON Copied' : 'Copy Full Backup JSON'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetConfig();
                    showToast('Reset to default website data');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 border border-red-300 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-700 hover:bg-red-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Website Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
