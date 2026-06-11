'use client';
import React from 'react';
import Image from 'next/image';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';

export default function Navbar() {
  const { lang, setLang, cartCount, activeTab, setActiveTab, isAdmin, setShowCart, showNotification, currentUser, logout } = useApp();

  const tabs = [
    { key: 'home',   icon: '🏠', label: t(lang, 'home') },
    { key: 'menu',   icon: '🍽️', label: t(lang, 'menu') },
    { key: 'orders', icon: '📋', label: t(lang, 'orders') },
    { key: 'profile',icon: '👤', label: t(lang, 'profile') },
  ];

  return (
    <>
      {/* TOP NAVBAR */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(253,246,236,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(184,134,11,0.2)',
        height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px',
        boxShadow: '0 2px 20px rgba(107,66,38,0.1)',
      }}>
        {/* BRAND */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
          <Image
            src="/logo.png"
            alt="VR Virundhu Logo"
            width={48}
            height={48}
            style={{ borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(184,134,11,0.3)' }}
          />
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: 18, color: '#7B1D1D', lineHeight: 1 }}>
              {t(lang, 'brandName')}
            </div>
            <div style={{ fontSize: 10, color: '#8B7355', letterSpacing: '0.5px' }}>
              {t(lang, 'tagline')}
            </div>
          </div>
        </div>

        {/* RIGHT ACTIONS */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* LANG TOGGLE */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: '#f0ead8', borderRadius: 20, padding: '4px 8px',
            border: '1px solid rgba(184,134,11,0.25)',
          }}>
            <button
              onClick={() => setLang('en')}
              style={{
                padding: '3px 10px', borderRadius: 14, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600,
                background: lang === 'en' ? '#2D6A4F' : 'transparent',
                color: lang === 'en' ? 'white' : '#4A3728',
                transition: 'all 0.2s',
              }}
            >EN</button>
            <button
              onClick={() => setLang('ta')}
              style={{
                padding: '3px 10px', borderRadius: 14, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600,
                background: lang === 'ta' ? '#2D6A4F' : 'transparent',
                color: lang === 'ta' ? 'white' : '#4A3728',
                transition: 'all 0.2s',
              }}
            >தமிழ்</button>
          </div>

          {/* LOGOUT BUTTON */}
          {currentUser && (
            <button
              onClick={logout}
              style={{
                padding: '6px 12px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600,
                background: '#ffebee',
                color: '#C62828',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              🚪 {t(lang, 'logout')}
            </button>
          )}

          {/* CART BUTTON */}
          {!isAdmin && (
            <button
              onClick={() => setShowCart(true)}
              style={{
                position: 'relative', padding: '8px 14px',
                background: '#2D6A4F', color: 'white',
                border: 'none', borderRadius: 12, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                fontWeight: 600, fontSize: 14,
                boxShadow: '0 3px 12px rgba(45,106,79,0.35)',
                transition: 'all 0.2s',
              }}
            >
              🛒
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute', top: -6, right: -6,
                  background: '#C62828', color: 'white',
                  borderRadius: '50%', width: 20, height: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, border: '2px solid white',
                  animation: 'notification-pop 0.3s ease',
                }}>
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </nav>

      {/* BOTTOM TAB BAR */}
      {!isAdmin && (
        <nav style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
          background: 'rgba(253,246,236,0.98)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(184,134,11,0.2)',
          display: 'flex',
          boxShadow: '0 -4px 20px rgba(107,66,38,0.1)',
        }}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1, padding: '10px 0', border: 'none', cursor: 'pointer',
                background: 'transparent',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                transition: 'all 0.2s',
                position: 'relative',
              }}
            >
              {activeTab === tab.key && (
                <span style={{
                  position: 'absolute', top: 0, left: '20%', right: '20%', height: 3,
                  background: '#2D6A4F', borderRadius: '0 0 3px 3px',
                }} />
              )}
              <span style={{ fontSize: 20, filter: activeTab === tab.key ? 'none' : 'grayscale(0.5) opacity(0.6)' }}>
                {tab.icon}
              </span>
              <span style={{
                fontSize: 11, fontWeight: activeTab === tab.key ? 700 : 500,
                color: activeTab === tab.key ? '#2D6A4F' : '#8B7355',
              }}>
                {tab.label}
              </span>
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
