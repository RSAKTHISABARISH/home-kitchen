'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';

export default function HeroSection() {
  const { lang, setActiveTab, adminSettings } = useApp();
  const [hoverOrder, setHoverOrder] = useState(false);
  const [hoverBook, setHoverBook] = useState(false);

  return (
    <section style={{
      minHeight: '92vh',
      background: 'linear-gradient(160deg, #FDF6EC 0%, #F5ECD8 40%, #e8f5e0 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '100px 24px 100px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* DECORATIVE CIRCLES */}
      <div style={{ position:'absolute',top:-80,right:-80,width:320,height:320,borderRadius:'50%',background:'rgba(45,106,79,0.07)',pointerEvents:'none' }} />
      <div style={{ position:'absolute',bottom:-60,left:-60,width:240,height:240,borderRadius:'50%',background:'rgba(184,134,11,0.06)',pointerEvents:'none' }} />
      <div style={{ position:'absolute',top:'30%',left:-40,width:120,height:120,borderRadius:'50%',background:'rgba(123,29,29,0.04)',pointerEvents:'none' }} />

      {/* TODAY CLOSED BANNER */}
      {!adminSettings.isOpen && (
        <div className="animate-fadeInUp" style={{
          position: 'absolute', top: 80, left: 0, right: 0,
          background: 'linear-gradient(135deg, #7B1D1D 0%, #C62828 100%)',
          color: 'white', padding: '14px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 12, zIndex: 10,
          boxShadow: '0 4px 20px rgba(198,40,40,0.35)',
        }}>
          <span style={{ fontSize: 24 }}>🔒</span>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 800, fontSize: 16, margin: 0 }}>{t(lang, 'kitchenClosed')}</p>
            <p style={{ fontSize: 13, opacity: 0.9, margin: 0 }}>{t(lang, 'kitchenClosedSub')}</p>
          </div>
        </div>
      )}

      {/* FLOATING LEAF EMOJI */}
      <div className="animate-leaf-sway" style={{ fontSize: 60, marginBottom: 16, filter: 'drop-shadow(0 4px 8px rgba(45,106,79,0.2))' }}>🍃</div>

      {/* BRAND BADGE */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        background: adminSettings.isOpen ? 'rgba(45,106,79,0.1)' : 'rgba(198,40,40,0.1)',
        border: `1px solid ${adminSettings.isOpen ? 'rgba(45,106,79,0.2)' : 'rgba(198,40,40,0.2)'}`,
        borderRadius: 20, padding: '6px 18px', marginBottom: 24,
        color: adminSettings.isOpen ? '#2D6A4F' : '#C62828',
        fontWeight: 600, fontSize: 13, letterSpacing: 1,
      }}
        className="animate-fadeInUp"
      >
        {adminSettings.isOpen ? '✨' : '🔒'} {adminSettings.isOpen
          ? (lang === 'ta' ? 'புதிய தமிழ் சமையல்' : 'Fresh Homemade Daily')
          : t(lang, 'closedForToday')}
      </div>

      {/* MAIN TITLE */}
      <h1
        className="animate-fadeInUp delay-100"
        style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 'clamp(2.2rem, 6vw, 4rem)',
          fontWeight: 700, lineHeight: 1.15,
          color: '#7B1D1D', marginBottom: 16,
          maxWidth: 700,
        }}
      >
        {t(lang, 'heroTitle')}
      </h1>

      {/* SUB */}
      <p
        className="animate-fadeInUp delay-200"
        style={{ color: '#4A3728', fontSize: 17, lineHeight: 1.7, maxWidth: 520, marginBottom: 12 }}
      >
        {adminSettings.isOpen ? t(lang, 'heroSubtitle') : t(lang, 'reopenTomorrow')}
      </p>

      {/* DIVIDER */}
      <div className="divider-leaf animate-fadeInUp delay-300" style={{ margin: '20px auto', maxWidth: 300 }}>
        🌿
      </div>

      {/* SPECIAL TAGS */}
      <div className="animate-fadeInUp delay-300" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 32 }}>
        {[
          { icon: '🍗', label: lang === 'ta' ? 'சிக்கன் பிரியாணி' : 'Chicken Biryani' },
          { icon: '🥥', label: lang === 'ta' ? 'தேங்காய் சாதம்' : 'Coconut Rice' },
          { icon: '🍋', label: lang === 'ta' ? 'எலுமிச்சை சாதம்' : 'Lemon Rice' },
          { icon: '🌿', label: lang === 'ta' ? 'புளியோதரை' : 'Puliyodarai' },
        ].map(tag => (
          <span key={tag.label} style={{
            background: 'white', border: '1px solid rgba(184,134,11,0.25)',
            borderRadius: 20, padding: '6px 14px',
            fontSize: 13, fontWeight: 500, color: '#4A3728',
            display: 'flex', alignItems: 'center', gap: 5,
            boxShadow: '0 2px 8px rgba(107,66,38,0.08)',
          }}>
            {tag.icon} {tag.label}
          </span>
        ))}
      </div>

      {/* CTA BUTTONS */}
      <div className="animate-fadeInUp delay-400" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}>
        <button
          className="btn-primary"
          onMouseEnter={() => setHoverOrder(true)}
          onMouseLeave={() => setHoverOrder(false)}
          onClick={() => adminSettings.isOpen && setActiveTab('menu')}
          disabled={!adminSettings.isOpen}
          style={{
            fontSize: 16, padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 8,
            opacity: adminSettings.isOpen ? 1 : 0.5,
            cursor: adminSettings.isOpen ? 'pointer' : 'not-allowed',
          }}
        >
          <span>{adminSettings.isOpen ? '🍽️' : '🔒'} {t(lang, 'orderNow')}</span>
        </button>
        <button
          className="btn-outline"
          onMouseEnter={() => setHoverBook(true)}
          onMouseLeave={() => setHoverBook(false)}
          onClick={() => setActiveTab('prebooking')}
          style={{ fontSize: 16, padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 8 }}
        >
          📅 {t(lang, 'preBook')}
        </button>
      </div>

      {/* STATS */}
      <div className="animate-fadeInUp delay-500" style={{ display: 'flex', gap: 40, justifyContent: 'center', flexWrap: 'wrap' }}>
        {[
          { num: '200+', label: lang === 'ta' ? 'தினசரி ஆர்டர்கள்' : 'Daily Orders' },
          { num: '100%', label: lang === 'ta' ? 'இல்ல சமையல்' : 'Homemade' },
          { num: '6', label: lang === 'ta' ? 'உணவு வகைகள்' : 'Special Items' },
          { num: '5⭐', label: lang === 'ta' ? 'மதிப்பீடு' : 'Rating' },
        ].map(stat => (
          <div key={stat.num} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 26, fontWeight: 700, color: '#2D6A4F' }}>{stat.num}</div>
            <div style={{ fontSize: 12, color: '#8B7355', fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* SCROLL ARROW */}
      <div className="animate-bounce-gentle" style={{ marginTop: 48, color: '#B8860B', fontSize: 24 }}>↓</div>
    </section>
  );
}
