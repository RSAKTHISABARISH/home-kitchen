'use client';
import React from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';

export default function ProfileSection() {
  const { lang, orders, currentUser, setActiveTab } = useApp();

  const name = currentUser?.name || '';
  const phone = currentUser?.phone ? `+91 ${currentUser.phone}` : '';

  const myOrders = orders
    .filter(o => currentUser && o.customerPhone === currentUser.phone)
    .slice(0, 5);

  const totalSpent = myOrders.reduce((s, o) => s + (o.status !== 'rejected' ? o.totalAmount : 0), 0);
  const completedCount = myOrders.filter(o => o.status === 'completed').length;

  const itemCounts: Record<string, { count: number; emoji: string; nameKey: string }> = {};
  myOrders.forEach(o => o.items.forEach(it => {
    if (!itemCounts[it.menuItem.id]) itemCounts[it.menuItem.id] = { count: 0, emoji: it.menuItem.emoji, nameKey: it.menuItem.nameKey };
    itemCounts[it.menuItem.id].count += it.quantity;
  }));
  const favEntry = Object.values(itemCounts).sort((a, b) => b.count - a.count)[0];

  if (!currentUser) {
    return (
      <section style={{ padding: '80px 20px 120px', maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>👤</div>
        <h2 style={{ fontFamily: 'Playfair Display,serif', color: '#7B1D1D', marginBottom: 8 }}>
          {lang === 'ta' ? 'உள்நுழையவும்' : 'Please Login'}
        </h2>
        <p style={{ color: '#8B7355', marginBottom: 24 }}>
          {lang === 'ta' ? 'உங்கள் சுயவிவரத்தை பார்க்க உள்நுழையவும்' : 'Login to view your profile and order history'}
        </p>
        <button className="btn-primary" onClick={() => setActiveTab('login')}>
          🔐 {t(lang, 'login')}
        </button>
      </section>
    );
  }

  return (
    <section style={{ padding: '80px 20px 120px', maxWidth: 600, margin: '0 auto' }}>
      {/* PROFILE CARD */}
      <div className="card" style={{
        padding: 0, overflow: 'hidden', marginBottom: 24,
        background: 'linear-gradient(160deg, #2D6A4F 0%, #52B788 100%)',
        border: 'none',
      }}>
        <div style={{ padding: '32px 24px', color: 'white', textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'rgba(255,255,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 32, fontWeight: 800,
            border: '3px solid rgba(255,255,255,0.5)',
            color: 'white', fontFamily: 'Playfair Display,serif',
          }}>
            {name.charAt(0).toUpperCase()}
          </div>
          <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{name}</h2>
          <p style={{ opacity: 0.85, fontSize: 14 }}>{phone}</p>
          {currentUser.role === 'admin' && (
            <span style={{ display: 'inline-block', marginTop: 8, background: 'rgba(184,134,11,0.4)', border: '1px solid rgba(255,215,0,0.5)', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 700 }}>
              👑 Admin
            </span>
          )}
          <div style={{ marginTop: 20, display: 'flex', gap: 24, justifyContent: 'center' }}>
            {[
              { num: myOrders.length,  label: lang === 'ta' ? 'மொத்த ஆர்டர்கள்' : 'Total Orders' },
              { num: completedCount,   label: lang === 'ta' ? 'முடிந்தவை' : 'Completed' },
              { num: `₹${totalSpent}`, label: lang === 'ta' ? 'செலவிட்டவை' : 'Total Spent' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 20 }}>{stat.num}</div>
                <div style={{ fontSize: 11, opacity: 0.8 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAVOURITES */}
      {favEntry && (
        <div className="card" style={{ padding: 20, marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, color: '#4A3728', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            🔥 {lang === 'ta' ? 'உங்கள் பிடித்த உணவு' : 'Your Favourite'}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'linear-gradient(135deg,#fff0e0,#ffd9a8)', borderRadius: 14, padding: '14px 16px' }}>
            <span style={{ fontSize: 36 }}>{favEntry.emoji}</span>
            <div>
              <p style={{ fontWeight: 700, color: '#1A0A00' }}>{t(lang, favEntry.nameKey)}</p>
              <p style={{ fontSize: 12, color: '#8B7355' }}>{lang === 'ta' ? 'அடிக்கடி ஆர்டர் செய்கிறீர்கள்' : 'Ordered most frequently'}</p>
            </div>
            <span style={{ marginLeft: 'auto', background: '#B8860B', color: 'white', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>⭐ Fav</span>
          </div>
        </div>
      )}

      {/* ORDER HISTORY */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <h3 style={{ fontWeight: 700, color: '#4A3728', marginBottom: 14 }}>📋 {t(lang, 'orderHistory')}</h3>
        {myOrders.length === 0 ? (
          <p style={{ color: '#8B7355', textAlign: 'center', padding: '20px 0' }}>{t(lang, 'noOrders')}</p>
        ) : myOrders.map((order, i) => (
          <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < myOrders.length - 1 ? '1px solid rgba(184,134,11,0.12)' : 'none' }}>
            <div>
              <p style={{ fontWeight: 600, fontSize: 14, color: '#1A0A00' }}>#{order.id.slice(0, 8)}</p>
              <p style={{ fontSize: 11, color: '#8B7355' }}>
                {order.items.map(it => t(lang, it.menuItem.nameKey)).join(', ').slice(0, 40)}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontWeight: 700, color: '#2D6A4F' }}>₹{order.totalAmount}</p>
              <span style={{
                fontSize: 11, fontWeight: 700, borderRadius: 10, padding: '2px 8px',
                background: order.status === 'completed' ? '#e8f5e9' : order.status === 'rejected' ? '#ffebee' : '#fff3e0',
                color: order.status === 'completed' ? '#2e7d32' : order.status === 'rejected' ? '#b71c1c' : '#e65100',
              }}>
                {t(lang, order.status)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* PREFERENCES */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontWeight: 700, color: '#4A3728', marginBottom: 14 }}>⚙️ {lang === 'ta' ? 'விருப்பங்கள்' : 'Preferences'}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ color: '#4A3728', fontWeight: 500 }}>{lang === 'ta' ? 'WhatsApp அறிவிப்புகள்' : 'WhatsApp Notifications'}</span>
          <label className="toggle-switch"><input type="checkbox" defaultChecked /><div className="toggle-track" /></label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#4A3728', fontWeight: 500 }}>{lang === 'ta' ? 'ஆர்டர் SMS' : 'Order SMS Updates'}</span>
          <label className="toggle-switch"><input type="checkbox" defaultChecked /><div className="toggle-track" /></label>
        </div>
      </div>
    </section>
  );
}
