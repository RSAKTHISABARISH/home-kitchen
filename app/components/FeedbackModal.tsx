'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Feedback } from '../lib/data';

export default function FeedbackModal() {
  const { pendingFeedbackOrderId, setPendingFeedbackOrderId, addFeedback, orders, lang } = useApp();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!pendingFeedbackOrderId) return null;

  const order = orders.find(o => o.id === pendingFeedbackOrderId);
  if (!order) return null;

  const handleSubmit = () => {
    if (rating === 0) return;
    const fb: Feedback = {
      orderId: order.id,
      customerName: order.customerName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    addFeedback(fb);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setRating(0);
      setComment('');
      setPendingFeedbackOrderId(null);
    }, 2000);
  };

  const handleSkip = () => {
    setPendingFeedbackOrderId(null);
    setRating(0);
    setComment('');
  };

  const stars = [1, 2, 3, 4, 5];
  const starLabels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
  const starColors = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#00897b'];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* BACKDROP */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }} />

      {/* MODAL */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: 420,
        background: 'white', borderRadius: 24,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        animation: 'slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        {/* HEADER */}
        <div style={{
          background: 'linear-gradient(135deg,#2D6A4F,#52B788)',
          padding: '28px 24px 20px',
          textAlign: 'center',
          color: 'white',
        }}>
          <div style={{ fontSize: 56, marginBottom: 8 }}>{submitted ? '🎊' : '⭐'}</div>
          <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            {submitted
              ? (lang === 'ta' ? 'நன்றி!' : 'Thank You!')
              : (lang === 'ta' ? 'உங்கள் கருத்து கொடுங்கள்' : 'How was your order?')}
          </h2>
          <p style={{ fontSize: 13, opacity: 0.85 }}>
            {submitted
              ? (lang === 'ta' ? 'உங்கள் கருத்து பதிவு செய்யப்பட்டது!' : 'Your feedback has been recorded!')
              : `#${order.id} · ${order.customerName}`}
          </p>
        </div>

        {!submitted && (
          <div style={{ padding: '24px' }}>
            {/* STAR RATING */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
                {stars.map(s => (
                  <button
                    key={s}
                    onMouseEnter={() => setHovered(s)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(s)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 40,
                      transform: (hovered || rating) >= s ? 'scale(1.2)' : 'scale(1)',
                      transition: 'transform 0.15s, filter 0.15s',
                      filter: (hovered || rating) >= s ? 'none' : 'grayscale(1) opacity(0.35)',
                    }}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              {(hovered || rating) > 0 && (
                <span style={{
                  fontSize: 14, fontWeight: 700,
                  color: starColors[(hovered || rating) - 1],
                  background: `${starColors[(hovered || rating) - 1]}18`,
                  borderRadius: 20, padding: '3px 14px',
                }}>
                  {starLabels[(hovered || rating) - 1]}
                </span>
              )}
            </div>

            {/* COMMENT */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#4A3728', marginBottom: 8 }}>
                📝 {lang === 'ta' ? 'கருத்து (விரும்பினால்)' : 'Your comment (optional)'}
              </label>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder={lang === 'ta' ? 'உணவு எப்படி இருந்தது?' : 'Tell us about your experience...'}
                rows={3}
                style={{
                  width: '100%', padding: '10px 14px',
                  border: '1.5px solid rgba(184,134,11,0.25)',
                  borderRadius: 12, fontSize: 14, color: '#1A0A00',
                  background: '#FDF6EC', resize: 'none',
                  outline: 'none', fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* BUTTONS */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleSkip}
                style={{
                  flex: 1, padding: '11px', borderRadius: 12,
                  border: '1.5px solid rgba(184,134,11,0.25)',
                  background: 'white', color: '#8B7355',
                  fontWeight: 600, fontSize: 14, cursor: 'pointer',
                }}
              >
                {lang === 'ta' ? 'தவிர்' : 'Skip'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={rating === 0}
                style={{
                  flex: 2, padding: '11px', borderRadius: 12,
                  border: 'none',
                  background: rating === 0 ? '#ccc' : 'linear-gradient(135deg,#2D6A4F,#52B788)',
                  color: 'white', fontWeight: 700, fontSize: 14,
                  cursor: rating === 0 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                ✅ {lang === 'ta' ? 'கருத்து அனுப்பு' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        )}

        {submitted && (
          <div style={{ padding: '32px 24px', textAlign: 'center', color: '#2D6A4F' }}>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
              {lang === 'ta' ? 'உங்கள் ஆதரவுக்கு நன்றி!' : 'We appreciate your feedback!'}
            </div>
            <div style={{ fontSize: 13, color: '#8B7355' }}>
              {lang === 'ta' ? 'இனி இன்னும் சிறந்த சேவை வழங்குவோம்' : 'This helps us serve you better 🙏'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
