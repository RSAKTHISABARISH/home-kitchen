'use client';
import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MenuSection from './components/MenuSection';
import TestimonialsSection from './components/TestimonialsSection';
import CartPanel from './components/CartPanel';
import PreBookingSection from './components/PreBookingSection';
import OrdersSection from './components/OrdersSection';
import ProfileSection from './components/ProfileSection';
import AdminDashboard from './components/AdminDashboard';
import NotificationToast from './components/NotificationToast';
import FeedbackModal from './components/FeedbackModal';
import LoginPage from './components/LoginPage';

function AppContent() {
  const { activeTab, isAdmin, incrementUserCount, isLoading, currentUser } = useApp();

  useEffect(() => {
    incrementUserCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#FDF6EC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ fontSize: 64, animation: 'spin-slow 2s linear infinite' }}>🍃</div>
        <p style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, color: '#7B1D1D', fontWeight: 700 }}>VR VIRUNDHU</p>
        <p style={{ fontSize: 14, color: '#8B7355' }}>Loading your kitchen…</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#FDF6EC' }}>
      <Navbar />
      <main style={{ paddingTop: 64 }}>
        {isAdmin ? (
          <AdminDashboard />
        ) : (
          <>
            {activeTab === 'home'       && (
              <>
                <HeroSection />
                <TestimonialsSection />
              </>
            )}
            {activeTab === 'menu'       && <MenuSection />}
            {activeTab === 'prebooking' && <PreBookingSection />}
            {activeTab === 'orders'     && <OrdersSection />}
            {activeTab === 'profile'    && <ProfileSection />}
          </>
        )}
      </main>
      <CartPanel />
      <NotificationToast />
      <FeedbackModal />
    </div>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
