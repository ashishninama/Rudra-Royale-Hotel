import React, { useEffect, useState } from 'react';
import { HotelProvider } from './context/HotelContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Rooms } from './components/Rooms';
import { Dining } from './components/Dining';
import { Amenities } from './components/Amenities';
import { Gallery } from './components/Gallery';
import { Reviews } from './components/Reviews';
import { Location } from './components/Location';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';

export const App: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<string>('Silver AC Room');
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.hash === '#/admin'
  );

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(window.location.hash === '#/admin');
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const handleSelectRoomForBooking = (roomName: string) => {
    setSelectedRoom(roomName);
    const target = document.getElementById('booking');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <HotelProvider>
      {isAdminRoute ? (
        <AdminDashboard />
      ) : (
        <div className="min-h-screen bg-ivory text-charcoal">
          <Header />
          <main>
            <Hero />
            <About />
            <Rooms onSelectRoomForBooking={handleSelectRoomForBooking} />
            <Dining />
            <Amenities />
            <Gallery />
            <Reviews />
            <Location />
            <BookingSection preselectedRoom={selectedRoom} />
          </main>
          <Footer />
        </div>
      )}
    </HotelProvider>
  );
};

export default App;
