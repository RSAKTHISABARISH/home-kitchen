'use client';
import React from 'react';
import { useApp } from '../context/AppContext';

export default function TestimonialsSection() {
  const { lang, feedbacks } = useApp();
  
  if (feedbacks.length === 0) return null;

  const stars = (n: number) => '⭐'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <section style={{
      padding: '80px 24px',
      background: '#FDF6EC',
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: 32, fontWeight: 700, color: '#7B1D1D', marginBottom: 16 }}>
          {lang === 'ta' ? 'வாடிக்கையாளர் கருத்துக்கள்' : 'What Our Customers Say'}
        </h2>
        <p style={{ color: '#8B7355', fontSize: 16, marginBottom: 40, maxWidth: 600, margin: '0 auto 40px' }}>
          {lang === 'ta' ? 'எங்கள் இல்ல உணவின் உண்மையான சுவையை பற்றி வாடிக்கையாளர்கள் பகிர்ந்தவை.' : 'Real stories from our happy customers who experienced the true taste of home.'}
        </p>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24,
          textAlign: 'left'
        }}>
          {feedbacks.slice(0, 6).map((f, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: 16, padding: 24,
              border: '1px solid rgba(184,134,11,0.15)',
              boxShadow: '0 4px 16px rgba(107,66,38,0.06)',
            }}>
              <div style={{ fontSize: 20, marginBottom: 12 }}>{stars(f.rating)}</div>
              <p style={{ fontSize: 15, color: '#4A3728', lineHeight: 1.6, fontStyle: 'italic', marginBottom: 16 }}>
                "{f.comment || (lang === 'ta' ? 'மிகவும் அருமையான உணவு!' : 'Excellent food and great taste!')}"
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#2D6A4F,#52B788)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>
                  {f.customerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 700, color: '#1A0A00', fontSize: 14 }}>{f.customerName}</p>
                  <p style={{ fontSize: 12, color: '#8B7355' }}>{new Date(f.createdAt).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
