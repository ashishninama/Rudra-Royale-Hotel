import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GALLERY_ITEMS,
  HOTEL_INFO,
  INITIAL_TESTIMONIALS,
  MEAL_TIMINGS,
  RATING_SOURCES,
  ROOM_CATEGORIES,
} from '../data/hotelData';
import type {
  AdminConfigState,
  BookingRecord,
  BookingStatus,
  EnabledPaymentMethods,
  GalleryItem,
  GuestTestimonial,
  MealTiming,
  PaymentSettings,
  RatingSource,
  RoomCategory,
  SiteContent,
} from '../types/hotel';

const STORAGE_KEY = 'rudra-royale-admin-config-v2';
const LEGACY_STORAGE_KEY = 'rudra-royale-admin-config-v1';
const ADMIN_CRED_KEY = 'rudra-royale-admin-cred-v1';
const ADMIN_SESSION_KEY = 'rudra-royale-admin-session-v1';

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const defaultSiteContent: SiteContent = {
  shortName: HOTEL_INFO.shortName,
  subName: HOTEL_INFO.subName,
  name: HOTEL_INFO.name,
  category: HOTEL_INFO.category,
  tagline: HOTEL_INFO.tagline,
  heroTitleLine1: 'Experience Comfort.',
  heroTitleLine2: 'Discover Royal Hospitality.',
  heroSubtitle:
    'Your welcoming stay in the heart of Ahmedabad. Enjoy comfortable accommodation, thoughtful amenities and convenient city access at Rudra Royale Hotel.',
  aboutHeading: 'Welcome to Rudra Royale Hotel',
  aboutParagraph: HOTEL_INFO.aboutParagraph,
  diningHeading: 'Delight in Every Bite',
  diningDescription:
    'Enjoy vegetarian dining at Rudra Royale Hotel, with in-room dining options and a selection of meals for a convenient and comfortable stay.',
  locationHeading: 'Find Us in the Heart of Ahmedabad',
  phoneDisplay: HOTEL_INFO.phoneDisplay,
  whatsappNumber: HOTEL_INFO.whatsappNumber,
  addressText: HOTEL_INFO.addressLines.join('\n'),
  directionsUrl: HOTEL_INFO.directionsUrl,
  footerDescription: HOTEL_INFO.footerDescription,
};

const defaultEnabledMethods: EnabledPaymentMethods = {
  upi: true,
  gpay: true,
  phonepe: true,
  paytm: true,
  anyUpi: true,
  cards: true,
};

const defaultConfig: AdminConfigState = {
  siteContent: defaultSiteContent,
  rooms: ROOM_CATEGORIES,
  galleryItems: GALLERY_ITEMS,
  mealTimings: MEAL_TIMINGS,
  ratingSources: RATING_SOURCES,
  roomRates: {
    silver: { nightlyRate: 2600, rateNote: ROOM_CATEGORIES[0].rateNote },
    gold: { nightlyRate: 2600, rateNote: ROOM_CATEGORIES[1].rateNote },
    platinum: { nightlyRate: 2600, rateNote: ROOM_CATEGORIES[2].rateNote },
  },
  testimonials: INITIAL_TESTIMONIALS,
  photoOverrides: {},
  ratingLinks: {
    makemytrip: '',
    'other-source': '',
  },
  paymentSettings: {
    upiId: '',
    payeeName: HOTEL_INFO.name,
    qrImageUrl: '',
    paymentNote: '',
    enabledMethods: defaultEnabledMethods,
  },
  bookings: [],
};

export type AdminTab = 'rates' | 'payments' | 'reviews' | 'photos' | 'links';

interface HotelContextValue {
  config: AdminConfigState;
  getPhotoSrc: (slotId: string, fallbackSrc: string) => string;
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  updateMealTimings: (timings: MealTiming[]) => void;
  saveRoom: (room: RoomCategory) => void;
  deleteRoom: (roomId: string) => void;
  saveGalleryItem: (item: GalleryItem) => void;
  deleteGalleryItem: (id: string) => void;
  saveRatingSource: (source: RatingSource) => void;
  deleteRatingSource: (id: string) => void;
  updateRoomRate: (roomId: string, rate: number | null, rateNote: string) => void;
  updatePaymentSettings: (next: Partial<PaymentSettings>) => void;
  updateEnabledMethods: (next: Partial<EnabledPaymentMethods>) => void;
  addBooking: (booking: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>) => void;
  updateBookingPayment: (refId: string, paymentMethod: string, utrRef: string) => void;
  updateBookingStatus: (refId: string, status: BookingStatus) => void;
  deleteBooking: (refId: string) => void;
  addTestimonial: (item: Omit<GuestTestimonial, 'id'>) => void;
  updateTestimonial: (item: GuestTestimonial) => void;
  removeTestimonial: (id: string) => void;
  setPhotoOverride: (slotId: string, url: string) => void;
  clearPhotoOverride: (slotId: string) => void;
  setRatingLink: (sourceId: string, url: string) => void;
  resetConfig: () => void;
  isAdminOpen: boolean;
  openAdmin: (tab?: AdminTab) => void;
  closeAdmin: () => void;
  adminInitialTab: AdminTab;
  openAdminPage: () => void;
  hasAdminAccount: boolean;
  isAdminAuthenticated: boolean;
  adminUsername: string;
  adminRecoveryQuestion: string;
  setupAdminAccount: (
    username: string,
    password: string,
    recoveryQuestion: string,
    recoveryAnswer: string
  ) => Promise<{ ok: boolean; error?: string }>;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  updateAdminCredentials: (params: {
    currentPassword: string;
    newUsername?: string;
    newPassword?: string;
    recoveryQuestion?: string;
    recoveryAnswer?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  recoverAdminAccount: (
    answer: string,
    newUsername: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  resetAdminLockOnly: () => void;
  logoutAdmin: () => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

function loadInitialConfig(): AdminConfigState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaultConfig;
    const parsed = JSON.parse(raw) as Partial<AdminConfigState>;
    return {
      siteContent: { ...defaultSiteContent, ...parsed.siteContent },
      rooms: Array.isArray(parsed.rooms)
        ? parsed.rooms.map((r) => ({
            ...r,
            nightlyRate:
              r.nightlyRate !== null && r.nightlyRate !== undefined && r.nightlyRate > 0
                ? r.nightlyRate
                : 2600,
          }))
        : ROOM_CATEGORIES,
      galleryItems: Array.isArray(parsed.galleryItems) ? parsed.galleryItems : GALLERY_ITEMS,
      mealTimings: Array.isArray(parsed.mealTimings) ? parsed.mealTimings : MEAL_TIMINGS,
      ratingSources:
        Array.isArray(parsed.ratingSources) && parsed.ratingSources.some((s) => s.id === 'tripadvisor')
          ? parsed.ratingSources
          : RATING_SOURCES,
      roomRates: { ...defaultConfig.roomRates, ...parsed.roomRates },
      testimonials:
        Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
          ? parsed.testimonials
          : INITIAL_TESTIMONIALS,
      photoOverrides: parsed.photoOverrides ?? {},
      ratingLinks: { ...defaultConfig.ratingLinks, ...parsed.ratingLinks },
      paymentSettings: {
        ...defaultConfig.paymentSettings,
        ...parsed.paymentSettings,
        enabledMethods: {
          ...defaultEnabledMethods,
          ...parsed.paymentSettings?.enabledMethods,
        },
      },
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return defaultConfig;
  }
}

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<AdminConfigState>(loadInitialConfig);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('rates');
  const [hasAdminAccount, setHasAdminAccount] = useState<boolean>(() => {
    try {
      return Boolean(window.localStorage.getItem(ADMIN_CRED_KEY));
    } catch {
      return false;
    }
  });
  const [adminUsername, setAdminUsername] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem(ADMIN_CRED_KEY);
      if (!raw) return '';
      const parsed = JSON.parse(raw) as { username?: string };
      return parsed.username ?? '';
    } catch {
      return '';
    }
  });
  const [adminRecoveryQuestion, setAdminRecoveryQuestion] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem(ADMIN_CRED_KEY);
      if (!raw) return '';
      const parsed = JSON.parse(raw) as { recoveryQuestion?: string };
      return parsed.recoveryQuestion ?? '';
    } catch {
      return '';
    }
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const getPhotoSrc = (slotId: string, fallbackSrc: string) => {
    const override = config.photoOverrides[slotId];
    return override && override.trim().length > 0 ? override.trim() : fallbackSrc;
  };

  const updateSiteContent = (patch: Partial<SiteContent>) => {
    setConfig((prev) => ({
      ...prev,
      siteContent: { ...prev.siteContent, ...patch },
    }));
  };

  const updateMealTimings = (mealTimings: MealTiming[]) => {
    setConfig((prev) => ({ ...prev, mealTimings }));
  };

  const saveRoom = (room: RoomCategory) => {
    setConfig((prev) => {
      const exists = prev.rooms.some((r) => r.id === room.id);
      return {
        ...prev,
        rooms: exists
          ? prev.rooms.map((r) => (r.id === room.id ? room : r))
          : [...prev.rooms, room],
      };
    });
  };

  const deleteRoom = (roomId: string) => {
    setConfig((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
    }));
  };

  const saveGalleryItem = (item: GalleryItem) => {
    setConfig((prev) => {
      const exists = prev.galleryItems.some((g) => g.id === item.id);
      return {
        ...prev,
        galleryItems: exists
          ? prev.galleryItems.map((g) => (g.id === item.id ? item : g))
          : [item, ...prev.galleryItems],
      };
    });
  };

  const deleteGalleryItem = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.filter((g) => g.id !== id),
    }));
  };

  const saveRatingSource = (source: RatingSource) => {
    setConfig((prev) => {
      const exists = prev.ratingSources.some((s) => s.id === source.id);
      return {
        ...prev,
        ratingSources: exists
          ? prev.ratingSources.map((s) => (s.id === source.id ? source : s))
          : [...prev.ratingSources, source],
      };
    });
  };

  const deleteRatingSource = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      ratingSources: prev.ratingSources.filter((s) => s.id !== id),
    }));
  };

  const updateRoomRate = (roomId: string, rate: number | null, rateNote: string) => {
    setConfig((prev) => ({
      ...prev,
      roomRates: {
        ...prev.roomRates,
        [roomId]: { nightlyRate: rate, rateNote },
      },
    }));
  };

  const updatePaymentSettings = (next: Partial<PaymentSettings>) => {
    setConfig((prev) => ({
      ...prev,
      paymentSettings: { ...prev.paymentSettings, ...next },
    }));
  };

  const updateEnabledMethods = (next: Partial<EnabledPaymentMethods>) => {
    setConfig((prev) => ({
      ...prev,
      paymentSettings: {
        ...prev.paymentSettings,
        enabledMethods: {
          ...prev.paymentSettings.enabledMethods,
          ...next,
        },
      },
    }));
  };

  const addBooking = (booking: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>) => {
    const newRecord: BookingRecord = {
      ...booking,
      id: `bk-${Date.now()}`,
      status: 'payment_pending',
      createdAt: new Date().toISOString(),
    };
    setConfig((prev) => ({
      ...prev,
      bookings: [newRecord, ...prev.bookings.filter((b) => b.refId !== booking.refId)],
    }));
  };

  const updateBookingPayment = (refId: string, paymentMethod: string, utrRef: string) => {
    setConfig((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.refId === refId
          ? {
              ...b,
              paymentMethod,
              utrRef,
              status: b.status === 'confirmed' ? 'confirmed' : 'verification_pending',
            }
          : b
      ),
    }));
  };

  const updateBookingStatus = (refId: string, status: BookingStatus) => {
    setConfig((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.refId === refId ? { ...b, status } : b)),
    }));
  };

  const deleteBooking = (refId: string) => {
    setConfig((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.refId !== refId),
    }));
  };

  const addTestimonial = (item: Omit<GuestTestimonial, 'id'>) => {
    const id = `t-${Date.now()}`;
    setConfig((prev) => ({
      ...prev,
      testimonials: [...prev.testimonials, { ...item, id }],
    }));
  };

  const updateTestimonial = (item: GuestTestimonial) => {
    setConfig((prev) => ({
      ...prev,
      testimonials: prev.testimonials.map((t) => (t.id === item.id ? item : t)),
    }));
  };

  const removeTestimonial = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((t) => t.id !== id),
    }));
  };

  const setPhotoOverride = (slotId: string, url: string) => {
    setConfig((prev) => ({
      ...prev,
      photoOverrides: { ...prev.photoOverrides, [slotId]: url.trim() },
    }));
  };

  const clearPhotoOverride = (slotId: string) => {
    setConfig((prev) => {
      const next = { ...prev.photoOverrides };
      delete next[slotId];
      return { ...prev, photoOverrides: next };
    });
  };

  const setRatingLink = (sourceId: string, url: string) => {
    setConfig((prev) => ({
      ...prev,
      ratingLinks: { ...prev.ratingLinks, [sourceId]: url.trim() },
    }));
  };

  const resetConfig = () => {
    setConfig(defaultConfig);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const openAdmin = (tab: AdminTab = 'rates') => {
    setAdminInitialTab(tab);
    setIsAdminOpen(true);
  };

  const closeAdmin = () => setIsAdminOpen(false);

  const openAdminPage = () => {
    setIsAdminOpen(false);
    window.location.hash = '#/admin';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const setupAdminAccount = async (
    username: string,
    password: string,
    recoveryQuestion: string,
    recoveryAnswer: string
  ) => {
    const cleanUser = username.trim().toLowerCase();
    const cleanQuestion = recoveryQuestion.trim();
    const cleanAnswer = recoveryAnswer.trim().toLowerCase();
    if (cleanUser.length < 3) {
      return { ok: false, error: 'Username must be at least 3 characters.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (!cleanQuestion || cleanAnswer.length < 2) {
      return { ok: false, error: 'Please set a recovery question and answer (min 2 chars).' };
    }
    try {
      const passwordHash = await sha256Hex(`${cleanUser}:rudra-royale-admin:${password}`);
      const recoveryHash = await sha256Hex(`rudra-royale-recovery:${cleanAnswer}`);
      window.localStorage.setItem(
        ADMIN_CRED_KEY,
        JSON.stringify({
          username: cleanUser,
          passwordHash,
          recoveryQuestion: cleanQuestion,
          recoveryHash,
        })
      );
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setHasAdminAccount(true);
      setAdminUsername(cleanUser);
      setAdminRecoveryQuestion(cleanQuestion);
      setIsAdminAuthenticated(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not save admin credentials in this browser.' };
    }
  };

  const loginAdmin = async (username: string, password: string) => {
    const cleanUser = username.trim().toLowerCase();
    try {
      const raw = window.localStorage.getItem(ADMIN_CRED_KEY);
      if (!raw) {
        return { ok: false, error: 'No admin account configured yet.' };
      }
      const saved = JSON.parse(raw) as { username: string; passwordHash: string };
      const attemptedHash = await sha256Hex(`${cleanUser}:rudra-royale-admin:${password}`);
      if (cleanUser !== saved.username || attemptedHash !== saved.passwordHash) {
        return { ok: false, error: 'Invalid admin username or password.' };
      }
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setAdminUsername(saved.username);
      setIsAdminAuthenticated(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Sign-in failed. Please try again.' };
    }
  };

  const updateAdminCredentials = async (params: {
    currentPassword: string;
    newUsername?: string;
    newPassword?: string;
    recoveryQuestion?: string;
    recoveryAnswer?: string;
  }) => {
    try {
      const raw = window.localStorage.getItem(ADMIN_CRED_KEY);
      if (!raw) return { ok: false, error: 'Admin account not found.' };
      const saved = JSON.parse(raw) as {
        username: string;
        passwordHash: string;
        recoveryQuestion?: string;
        recoveryHash?: string;
      };
      const curHash = await sha256Hex(
        `${saved.username}:rudra-royale-admin:${params.currentPassword}`
      );
      if (curHash !== saved.passwordHash) {
        return { ok: false, error: 'Current password is incorrect.' };
      }

      const nextUsername = params.newUsername?.trim().toLowerCase() || saved.username;
      if (nextUsername.length < 3) {
        return { ok: false, error: 'New username must be at least 3 characters.' };
      }

      const passwordToHash =
        params.newPassword && params.newPassword.length > 0
          ? params.newPassword
          : params.currentPassword;
      if (params.newPassword && params.newPassword.length > 0 && params.newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }

      const nextPasswordHash = await sha256Hex(
        `${nextUsername}:rudra-royale-admin:${passwordToHash}`
      );

      let nextRecoveryQuestion = saved.recoveryQuestion ?? '';
      let nextRecoveryHash = saved.recoveryHash ?? '';
      if (params.recoveryQuestion?.trim() && params.recoveryAnswer?.trim()) {
        nextRecoveryQuestion = params.recoveryQuestion.trim();
        nextRecoveryHash = await sha256Hex(
          `rudra-royale-recovery:${params.recoveryAnswer.trim().toLowerCase()}`
        );
      }

      window.localStorage.setItem(
        ADMIN_CRED_KEY,
        JSON.stringify({
          username: nextUsername,
          passwordHash: nextPasswordHash,
          recoveryQuestion: nextRecoveryQuestion,
          recoveryHash: nextRecoveryHash,
        })
      );
      setAdminUsername(nextUsername);
      setAdminRecoveryQuestion(nextRecoveryQuestion);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not update credentials.' };
    }
  };

  const recoverAdminAccount = async (
    answer: string,
    newUsername: string,
    newPassword: string
  ) => {
    try {
      const raw = window.localStorage.getItem(ADMIN_CRED_KEY);
      if (!raw) return { ok: false, error: 'No admin account exists.' };
      const saved = JSON.parse(raw) as {
        username: string;
        recoveryQuestion?: string;
        recoveryHash?: string;
      };
      if (!saved.recoveryHash) {
        return {
          ok: false,
          error: 'No recovery question was saved. Use Reset Admin Lock below.',
        };
      }
      const attempted = await sha256Hex(
        `rudra-royale-recovery:${answer.trim().toLowerCase()}`
      );
      if (attempted !== saved.recoveryHash) {
        return { ok: false, error: 'Recovery answer is incorrect.' };
      }
      const nextUser = newUsername.trim().toLowerCase() || saved.username;
      if (nextUser.length < 3) {
        return { ok: false, error: 'Username must be at least 3 characters.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const nextPasswordHash = await sha256Hex(
        `${nextUser}:rudra-royale-admin:${newPassword}`
      );
      window.localStorage.setItem(
        ADMIN_CRED_KEY,
        JSON.stringify({
          username: nextUser,
          passwordHash: nextPasswordHash,
          recoveryQuestion: saved.recoveryQuestion ?? '',
          recoveryHash: saved.recoveryHash,
        })
      );
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setAdminUsername(nextUser);
      setIsAdminAuthenticated(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Recovery failed. Please try again.' };
    }
  };

  const resetAdminLockOnly = () => {
    try {
      window.localStorage.removeItem(ADMIN_CRED_KEY);
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setHasAdminAccount(false);
    setAdminUsername('');
    setAdminRecoveryQuestion('');
    setIsAdminAuthenticated(false);
  };

  const logoutAdmin = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setIsAdminAuthenticated(false);
  };

  return (
    <HotelContext.Provider
      value={{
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
        updateRoomRate,
        updatePaymentSettings,
        updateEnabledMethods,
        addBooking,
        updateBookingPayment,
        updateBookingStatus,
        deleteBooking,
        addTestimonial,
        updateTestimonial,
        removeTestimonial,
        setPhotoOverride,
        clearPhotoOverride,
        setRatingLink,
        resetConfig,
        isAdminOpen,
        openAdmin,
        closeAdmin,
        adminInitialTab,
        openAdminPage,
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
      }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) {
    throw new Error('useHotel must be used inside HotelProvider');
  }
  return ctx;
}
