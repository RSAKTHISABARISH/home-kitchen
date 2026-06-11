'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';
import { Order } from '../lib/data';

const statusColors: Record<string, { bg: string; text: string; icon: string }> = {
  pending:   { bg:'#fce4ec', text:'#c62828', icon:'⏳' },
  accepted:  { bg:'#e8f5e9', text:'#2e7d32', icon:'✅' },
  preparing: { bg:'#fff3e0', text:'#e65100', icon:'👨‍🍳' },
  ready:     { bg:'#e3f2fd', text:'#1565c0', icon:'🔔' },
  completed: { bg:'#f3e5f5', text:'#6a1b9a', icon:'🎉' },
  rejected:  { bg:'#ffebee', text:'#b71c1c', icon:'❌' },
};

const nextStatus: Record<string, Order['status']> = {
  pending: 'accepted', accepted: 'preparing', preparing: 'ready', ready: 'completed',
};

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1) return 'just now';
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ${diff % 60}m ago`;
}

/* ─── ORDER CARD FOR ADMIN ─── */
function AdminOrderCard({ order }: { order: Order }) {
  const { lang, updateOrderStatus } = useApp();
  const sc = statusColors[order.status];
  const next = nextStatus[order.status];

  return (
    <div style={{
      background: 'white', borderRadius: 16, marginBottom: 14, overflow: 'hidden',
      border: '1px solid rgba(184,134,11,0.15)',
      boxShadow: '0 3px 14px rgba(107,66,38,0.1)',
      transition: 'transform 0.2s',
    }}>
      {/* HEADER */}
      <div style={{
        padding: '12px 16px',
        background: order.status === 'pending'
          ? 'linear-gradient(135deg,#fff3e0,#ffe0b2)'
          : 'linear-gradient(135deg,#FDF6EC,#F5ECD8)',
        borderBottom: '1px solid rgba(184,134,11,0.12)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 800, color: '#1A0A00', fontSize: 16 }}>#{order.id}</span>
          {order.status === 'pending' && (
            <span style={{ background: '#C62828', color: 'white', borderRadius: 10, padding: '2px 8px', fontSize: 11, fontWeight: 700, animation: 'notification-pop 0.3s ease' }}>
              🆕 NEW
            </span>
          )}
          {order.orderType === 'prebooking' && (
            <span style={{ background: '#fff8e1', color: '#B8860B', borderRadius: 10, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>📅 Pre-book</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: '#8B7355' }}>{timeAgo(order.createdAt)}</span>
          <span style={{ background: sc.bg, color: sc.text, borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 700 }}>
            {sc.icon} {t(lang, order.status)}
          </span>
        </div>
      </div>

      {/* BODY */}
      <div style={{ padding: '14px 16px' }}>
        {/* CUSTOMER INFO */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: '#4A3728', fontWeight: 600 }}>👤 {order.customerName}</span>
          <span style={{ fontSize: 13, color: '#4A3728' }}>📞 {order.customerPhone}</span>
          <span style={{ fontSize: 13, color: '#4A3728' }}>💳 {order.paymentMethod.toUpperCase()}</span>
        </div>

        {/* ADDRESS & MAP */}
        {order.address && (
          <div style={{ marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center', background: '#f5ead5', padding: '8px 12px', borderRadius: 8 }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 13, color: '#4A3728', fontWeight: 600, display: 'block', marginBottom: 2 }}>🏠 {lang==='ta'?'முகவரி':'Address'}:</span>
              <span style={{ fontSize: 13, color: '#4A3728', lineHeight: 1.4 }}>{order.address}</span>
            </div>
            <a 
              href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(order.address)}`} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ background: '#2D6A4F', color: 'white', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none', display: 'inline-block', whiteSpace: 'nowrap' }}
            >
              🗺️ {lang==='ta'?'மேப் பார்க்க':'View Map'}
            </a>
          </div>
        )}

        {/* NOTES */}
        {order.notes && (
          <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 8, border: '1px dashed #B8860B', background: 'rgba(184,134,11,0.05)' }}>
            <span style={{ fontSize: 13, color: '#B8860B', fontWeight: 600 }}>📝 {lang==='ta'?'குறிப்புகள்':'Notes'}: </span>
            <span style={{ fontSize: 13, color: '#4A3728' }}>{order.notes}</span>
          </div>
        )}

        {/* PRE-BOOKING DATE */}
        {order.orderType === 'prebooking' && order.scheduledDate && (
          <div style={{ background: '#fff8e1', borderRadius: 8, padding: '6px 12px', marginBottom: 12, fontSize: 13, color: '#B8860B', fontWeight: 600 }}>
            📅 Scheduled: {new Date(order.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            {' '} · {t(lang, 'lunch')}
          </div>
        )}

        {/* ITEMS */}
        <div style={{ background: '#fafafa', borderRadius: 10, padding: '10px 12px', marginBottom: 14 }}>
          {order.items.map((it, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: i < order.items.length - 1 ? 5 : 0 }}>
              <span style={{ fontSize: 13, color: '#4A3728' }}>{it.menuItem.emoji} {it.quantity}× {t(lang, it.menuItem.nameKey)}</span>
              <span style={{ fontWeight: 600, color: '#2D6A4F', fontSize: 13 }}>₹{it.menuItem.price * it.quantity}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px dashed #ddd', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
            <span style={{ color: '#1A0A00' }}>{t(lang, 'total')}</span>
            <span style={{ color: '#2D6A4F', fontSize: 16 }}>₹{order.totalAmount}</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {order.status === 'pending' && (
            <>
              <button
                onClick={() => updateOrderStatus(order.id, 'accepted')}
                style={{ flex: 1, padding: '10px', background: '#2D6A4F', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 14, transition: 'all 0.2s', minWidth: 100 }}
              >
                ✅ {t(lang, 'accept')}
              </button>
              <button
                onClick={() => updateOrderStatus(order.id, 'rejected')}
                style={{ flex: 1, padding: '10px', background: '#C62828', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 14, transition: 'all 0.2s', minWidth: 100 }}
              >
                ❌ {t(lang, 'reject')}
              </button>
            </>
          )}
          {next && order.status !== 'pending' && (
            <button
              onClick={() => updateOrderStatus(order.id, next)}
              style={{ flex: 1, padding: '10px', background: '#B8860B', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
            >
              → {t(lang, next)}
            </button>
          )}
          {(order.status === 'completed' || order.status === 'rejected') && (
            <span style={{ fontSize: 13, color: '#8B7355', padding: '10px', fontStyle: 'italic' }}>
              {order.status === 'completed' ? '🎉 Order completed' : '❌ Order rejected'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── MENU CONTROL PANEL ─── */
function MenuControl() {
  const { lang, menuItems, updateMenuItem, addMenuItem } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ nameKey: '', price: '', category: 'rice', emoji: '🍽️', isVeg: true });

  const handleAdd = async () => {
    if (!newItem.nameKey || !newItem.price) return;
    await addMenuItem({
      nameKey: newItem.nameKey,
      price: Number(newItem.price),
      category: newItem.category as any,
      emoji: newItem.emoji,
      isVeg: newItem.isVeg,
    });
    setShowAdd(false);
    setNewItem({ nameKey: '', price: '', category: 'rice', emoji: '🍽️', isVeg: true });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, fontWeight: 700, color: '#7B1D1D' }}>
          🍽️ {t(lang, 'menuControl')}
        </h3>
        <button 
          onClick={() => setShowAdd(!showAdd)} 
          style={{ background: '#2D6A4F', color: 'white', border: 'none', padding: '6px 14px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}
        >
          {showAdd ? '❌ Cancel' : '➕ Add Item'}
        </button>
      </div>

      {showAdd && (
        <div style={{ background: '#e8f5e9', borderRadius: 14, padding: 16, marginBottom: 16, border: '2px dashed #52B788' }} className="animate-fadeInUp">
          <h4 style={{ color: '#2D6A4F', marginBottom: 12, fontWeight: 700 }}>✨ Create New Item</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            <input placeholder="Name (e.g. Idli)" className="input-field" value={newItem.nameKey} onChange={e => setNewItem({...newItem, nameKey: e.target.value})} style={{ flex: '1 1 200px' }} />
            <input placeholder="Price (₹)" type="number" className="input-field" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} style={{ width: 100 }} />
            <input placeholder="Emoji (e.g. 🍚)" className="input-field" value={newItem.emoji} onChange={e => setNewItem({...newItem, emoji: e.target.value})} style={{ width: 120 }} />
            <select className="input-field" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} style={{ flex: '1 1 120px' }}>
              <option value="rice">Rice</option>
              <option value="combo">Combo</option>
              <option value="biryani">Biryani</option>
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, padding: '10px 14px', background: 'white', borderRadius: 10, border: '1px solid rgba(184,134,11,0.2)' }}>
              <input type="checkbox" checked={newItem.isVeg} onChange={e => setNewItem({...newItem, isVeg: e.target.checked})} style={{ accentColor: '#2D6A4F', width: 16, height: 16 }} />
              {newItem.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
            </label>
          </div>
          <button onClick={handleAdd} className="btn-primary" style={{ width: '100%', padding: 12, borderRadius: 10, fontSize: 15 }}>
            💾 Save Item to Database
          </button>
        </div>
      )}
      {menuItems.map(item => (
        <div key={item.id} style={{
          background: 'white', borderRadius: 14, padding: '14px 16px', marginBottom: 12,
          border: '1px solid rgba(184,134,11,0.15)',
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
          boxShadow: '0 2px 8px rgba(107,66,38,0.07)',
        }}>
          <span style={{ fontSize: 28 }}>{item.emoji}</span>
          <div style={{ flex: 1, minWidth: 140 }}>
            <p style={{ fontWeight: 700, fontSize: 14, color: '#1A0A00' }}>{t(lang, item.nameKey)}</p>
            <p style={{ fontSize: 12, color: '#8B7355' }}>
              {item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'} · ₹{item.price} · Limit: {item.dailyLimit}/day
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {/* PRICE EDIT */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#8B7355', fontWeight: 600 }}>₹</span>
              <input
                type="number"
                defaultValue={item.price}
                onBlur={e => updateMenuItem(item.id, { price: Number(e.target.value) })}
                style={{ width: 64, padding: '6px 8px', border: '1px solid rgba(184,134,11,0.3)', borderRadius: 8, fontSize: 14, fontWeight: 700, color: '#2D6A4F', outline: 'none' }}
              />
            </div>
            {/* STOCK LIMIT */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#8B7355', fontWeight: 600 }}>Limit:</span>
              <input
                type="number"
                defaultValue={item.dailyLimit}
                onBlur={e => updateMenuItem(item.id, { dailyLimit: Number(e.target.value) })}
                style={{ width: 60, padding: '6px 8px', border: '1px solid rgba(184,134,11,0.3)', borderRadius: 8, fontSize: 14, outline: 'none' }}
              />
            </div>
            {/* POPULAR TOGGLE */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: item.isPopular ? '#B8860B' : '#8B7355' }}>
              🔥
              <input type="checkbox" checked={item.isPopular} onChange={e => updateMenuItem(item.id, { isPopular: e.target.checked })} style={{ accentColor: '#B8860B' }} />
            </label>
            {/* AVAILABLE TOGGLE */}
            <label className="toggle-switch" title={item.isAvailable ? 'Available' : 'Unavailable'}>
              <input type="checkbox" checked={item.isAvailable} onChange={e => updateMenuItem(item.id, { isAvailable: e.target.checked })} />
              <div className="toggle-track" />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── ANALYTICS PANEL ─── */
function Analytics() {
  const { lang, orders, menuItems } = useApp();

  // Month-wise revenue from real orders
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthlyData: Record<number, number> = {};
  orders.filter(o => o.status !== 'rejected').forEach(o => {
    const m = new Date(o.createdAt).getMonth();
    monthlyData[m] = (monthlyData[m] || 0) + o.totalAmount;
  });
  const currentMonth = new Date().getMonth();
  // Show last 6 months
  const last6 = Array.from({ length: 6 }, (_, i) => {
    const idx = (currentMonth - 5 + i + 12) % 12;
    return { month: monthNames[idx], val: monthlyData[idx] || 0 };
  });
  const maxMonthVal = Math.max(...last6.map(d => d.val), 1);

  const itemCounts: Record<string, number> = {};
  orders.forEach(o => o.items.forEach(it => {
    itemCounts[it.menuItem.id] = (itemCounts[it.menuItem.id] || 0) + it.quantity;
  }));
  const sorted = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]);
  const totalRevenue = orders.filter(o => o.status !== 'rejected').reduce((s, o) => s + o.totalAmount, 0);
  const completedCount = orders.filter(o => o.status === 'completed').length;

  return (
    <div>
      <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, fontWeight: 700, color: '#7B1D1D', marginBottom: 20 }}>
        📊 {t(lang, 'analytics')}
      </h3>

      {/* SUMMARY CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { icon: '💰', label: lang==='ta'?'மொத்த வருமானம்':'Total Revenue', val: `₹${totalRevenue}`, color: '#2D6A4F' },
          { icon: '✅', label: lang==='ta'?'முடிந்த ஆர்டர்கள்':'Completed Orders', val: completedCount, color: '#B8860B' },
        ].map(c => (
          <div key={c.label} style={{ background: 'white', borderRadius: 14, padding: 16, border: '1px solid rgba(184,134,11,0.15)', textAlign: 'center' }}>
            <div style={{ fontSize: 28 }}>{c.icon}</div>
            <div style={{ fontWeight: 800, fontSize: 22, color: c.color }}>{c.val}</div>
            <div style={{ fontSize: 12, color: '#8B7355', marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* MONTH-WISE REVENUE CHART */}
      <div style={{ background: 'white', borderRadius: 16, padding: 20, marginBottom: 20, border: '1px solid rgba(184,134,11,0.15)' }}>
        <h4 style={{ fontWeight: 700, marginBottom: 16, color: '#4A3728' }}>
          📅 {lang === 'ta' ? 'மாத வாரியான வருமானம்' : 'Month-wise Revenue'}
        </h4>
        {last6.length === 0 || last6.every(d => d.val === 0) ? (
          <p style={{ color: '#8B7355', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
            {lang==='ta'?'இன்னும் ஆர்டர் இல்லை':'No order data yet — place some orders to see stats!'}
          </p>
        ) : (
          last6.map(d => (
            <div key={d.month} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ width: 36, fontSize: 12, fontWeight: 600, color: '#8B7355' }}>{d.month}</span>
              <div style={{ flex: 1, height: 28, background: '#f5ead5', borderRadius: 6, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 6, minWidth: d.val > 0 ? 60 : 0,
                  width: `${(d.val / maxMonthVal) * 100}%`,
                  background: 'linear-gradient(90deg, #2D6A4F, #52B788)',
                  transition: 'width 1s ease',
                  display: 'flex', alignItems: 'center', paddingLeft: 10,
                }}>
                  {d.val > 0 && <span style={{ color: 'white', fontSize: 12, fontWeight: 700 }}>₹{d.val}</span>}
                </div>
              </div>
              {d.val === 0 && <span style={{ fontSize: 12, color: '#ccc' }}>₹0</span>}
            </div>
          ))
        )}
      </div>

      {/* POPULAR ITEMS */}
      <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid rgba(184,134,11,0.15)' }}>
        <h4 style={{ fontWeight: 700, marginBottom: 16, color: '#4A3728' }}>🔥 {t(lang, 'popularItems')}</h4>
        {sorted.length === 0 ? (
          <p style={{ color: '#8B7355', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
            {lang==='ta'?'இன்னும் ஆர்டர் இல்லை':'No orders yet'}
          </p>
        ) : sorted.slice(0, 5).map(([id, count], i) => {
          const item = menuItems.find(m => m.id === id);
          if (!item) return null;
          const max = sorted[0][1];
          return (
            <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ width: 24, height: 24, background: i === 0 ? '#B8860B' : i === 1 ? '#aaa' : '#8B7355', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                {i + 1}
              </span>
              <span style={{ fontSize: 20 }}>{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1A0A00', marginBottom: 3 }}>{t(lang, item.nameKey)}</p>
                <div style={{ height: 6, background: '#f5ead5', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(count / max) * 100}%`, background: 'linear-gradient(90deg,#B8860B,#FFD700)', borderRadius: 3 }} />
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#2D6A4F', minWidth: 36 }}>{count} sold</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── FEEDBACK PANEL ─── */
function FeedbackPanel() {
  const { lang, feedbacks } = useApp();
  const stars = (n: number) => '⭐'.repeat(n) + '☆'.repeat(5 - n);
  const avg = feedbacks.length > 0
    ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
    : null;

  return (
    <div>
      <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, fontWeight: 700, color: '#7B1D1D', marginBottom: 20 }}>
        💬 {lang === 'ta' ? 'வாடிக்கையாளர் கருத்துக்கள்' : 'Customer Feedback'}
      </h3>
      {avg && (
        <div style={{ background: 'linear-gradient(135deg,#fff8e1,#fff3cd)', borderRadius: 16, padding: 20, marginBottom: 20, border: '1px solid rgba(184,134,11,0.25)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: '#B8860B' }}>{avg}</div>
            <div style={{ fontSize: 20 }}>⭐</div>
            <div style={{ fontSize: 12, color: '#8B7355' }}>{feedbacks.length} {lang==='ta'?'கருத்துக்கள்':'reviews'}</div>
          </div>
          <div style={{ flex: 1 }}>
            {[5,4,3,2,1].map(s => {
              const cnt = feedbacks.filter(f => f.rating === s).length;
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, width: 8 }}>{s}</span>
                  <span style={{ fontSize: 12 }}>⭐</span>
                  <div style={{ flex: 1, height: 8, background: '#f5ead5', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${feedbacks.length ? (cnt/feedbacks.length)*100 : 0}%`, background: 'linear-gradient(90deg,#B8860B,#FFD700)', borderRadius: 4, transition: 'width 0.8s' }} />
                  </div>
                  <span style={{ fontSize: 12, color: '#8B7355', minWidth: 16 }}>{cnt}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {feedbacks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#8B7355' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
          <p style={{ fontSize: 16 }}>{lang==='ta'?'இன்னும் கருத்துக்கள் இல்லை':'No feedback received yet'}</p>
        </div>
      ) : feedbacks.map((f, i) => (
        <div key={i} style={{ background: 'white', borderRadius: 14, padding: 16, marginBottom: 12, border: '1px solid rgba(184,134,11,0.15)', boxShadow: '0 2px 8px rgba(107,66,38,0.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 700, color: '#1A0A00', fontSize: 14 }}>👤 {f.customerName}</span>
            <span style={{ fontSize: 18 }}>{stars(f.rating)}</span>
          </div>
          {f.comment && <p style={{ fontSize: 13, color: '#4A3728', lineHeight: 1.5 }}>{f.comment}</p>}
          <p style={{ fontSize: 11, color: '#8B7355', marginTop: 6 }}>#{f.orderId} · {new Date(f.createdAt).toLocaleDateString('en-IN')}</p>
        </div>
      ))}
    </div>
  );
}

/* ─── SETTINGS PANEL ─── */
function Settings() {
  const { lang, adminSettings, updateAdminSettings } = useApp();
  return (
    <div>
      <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, fontWeight: 700, color: '#7B1D1D', marginBottom: 20 }}>
        ⚙️ {lang === 'ta' ? 'அமைப்புகள்' : 'Kitchen Settings'}
      </h3>
      <div style={{ background: 'white', borderRadius: 16, padding: 20, border: '1px solid rgba(184,134,11,0.15)', marginBottom: 16 }}>
        {/* OPEN/CLOSE */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <p style={{ fontWeight: 700, color: '#1A0A00' }}>{lang === 'ta' ? 'கிச்சன் திறந்திருக்கிறதா?' : 'Kitchen Open'}</p>
            <p style={{ fontSize: 12, color: '#8B7355' }}>{lang === 'ta' ? 'ஆர்டர்கள் ஏற்கிறோமா?' : 'Accept new orders'}</p>
          </div>
          <label className="toggle-switch">
            <input type="checkbox" checked={adminSettings.isOpen} onChange={e => updateAdminSettings({ isOpen: e.target.checked })} />
            <div className="toggle-track" />
          </label>
        </div>
        {/* MAX ORDERS */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontWeight: 600, color: '#4A3728', marginBottom: 8 }}>
            📦 {lang === 'ta' ? 'தினசரி அதிகபட்ச ஆர்டர்கள்' : 'Max Orders Per Day'}
          </label>
          <input
            type="number"
            className="input-field"
            defaultValue={adminSettings.maxOrdersPerDay}
            onBlur={e => updateAdminSettings({ maxOrdersPerDay: Number(e.target.value) })}
          />
          <p style={{ fontSize: 12, color: '#8B7355', marginTop: 4 }}>
            {lang === 'ta' ? 'இன்று:' : 'Today:'} {adminSettings.todayOrderCount} / {adminSettings.maxOrdersPerDay} orders
          </p>
          {/* PROGRESS */}
          <div style={{ height: 8, background: '#f5ead5', borderRadius: 4, marginTop: 8, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4,
              width: `${Math.min(100, (adminSettings.todayOrderCount / adminSettings.maxOrdersPerDay) * 100)}%`,
              background: adminSettings.todayOrderCount >= adminSettings.maxOrdersPerDay ? '#C62828' : 'linear-gradient(90deg,#2D6A4F,#52B788)',
              transition: 'width 0.5s',
            }} />
          </div>
        </div>
        {/* CUT-OFF TIME */}
        <div>
          <label style={{ display: 'block', fontWeight: 600, color: '#4A3728', marginBottom: 8 }}>
            🕐 {lang === 'ta' ? 'ஆர்டர் கட்-ஆஃப் நேரம்' : 'Same-Day Order Cut-off'}
          </label>
          <input
            type="time"
            className="input-field"
            defaultValue={adminSettings.cutoffTime}
            onBlur={e => updateAdminSettings({ cutoffTime: e.target.value })}
          />
          <p style={{ fontSize: 12, color: '#8B7355', marginTop: 4 }}>
            {lang === 'ta' ? 'இதற்கு பிறகு நாளை மட்டும் ஆர்டர்' : 'After this time, only next-day orders accepted'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN ADMIN DASHBOARD ─── */
export default function AdminDashboard() {
  const { lang, orders, adminSettings, updateAdminSettings, userCount, feedbacks } = useApp();
  const [activePanel, setActivePanel] = useState<'orders' | 'prebooking' | 'menu' | 'analytics' | 'settings' | 'feedback'>('orders');

  const newOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o => !['completed', 'rejected'].includes(o.status));
  const preBookings = orders.filter(o => o.orderType === 'prebooking' && o.status !== 'rejected');
  const todayRevenue = orders.filter(o => o.status !== 'rejected').reduce((s, o) => s + o.totalAmount, 0);
  const completedToday = orders.filter(o => o.status === 'completed').length;

  const panels = [
    { key: 'orders',     icon: '📋', label: lang === 'ta' ? 'ஆர்டர்கள்' : 'Orders',    badge: newOrders.length },
    { key: 'prebooking', icon: '📅', label: lang === 'ta' ? 'முன்பதிவு' : 'Pre-Books', badge: preBookings.filter(o => o.status === 'pending').length },
    { key: 'menu',       icon: '🍽️', label: lang === 'ta' ? 'மெனு' : 'Menu',          badge: 0 },
    { key: 'analytics',  icon: '📊', label: lang === 'ta' ? 'பகுப்பாய்வு' : 'Analytics', badge: 0 },
    { key: 'feedback',   icon: '💬', label: lang === 'ta' ? 'கருத்துக்கள்' : 'Feedback', badge: feedbacks.length },
    { key: 'settings',   icon: '⚙️', label: lang === 'ta' ? 'அமைப்புகள்' : 'Settings', badge: 0 },
  ] as { key: typeof activePanel; icon: string; label: string; badge: number }[];

  return (
    <div style={{ paddingTop: 64, minHeight: '100vh', background: 'linear-gradient(160deg,#FDF6EC 0%,#F0EAD8 100%)' }}>
      {/* ADMIN HEADER */}
      <div style={{
        background: 'linear-gradient(135deg,#7B1D1D 0%,#C62828 100%)',
        padding: '24px 24px 80px',
        color: 'white',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 32 }}>👨‍🍳</span>
            <div>
              <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: 24, fontWeight: 700 }}>
                {t(lang, 'adminTitle')}
              </h1>
              <p style={{ opacity: 0.85, fontSize: 13 }}>{t(lang, 'adminSub')}</p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              {/* STATUS BADGE */}
              <span style={{
                background: adminSettings.isOpen ? 'rgba(83,207,149,0.25)' : 'rgba(255,80,80,0.3)',
                border: `1px solid ${adminSettings.isOpen ? '#53CF95' : '#ff5050'}`,
                borderRadius: 20, padding: '6px 14px', fontSize: 13, fontWeight: 700, color: 'white',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: adminSettings.isOpen ? '#53CF95' : '#ff5050', boxShadow: adminSettings.isOpen ? '0 0 6px #53CF95' : '0 0 6px #ff5050' }} />
                {adminSettings.isOpen
                  ? (lang === 'ta' ? 'திறந்திருக்கிறது' : 'OPEN')
                  : (lang === 'ta' ? 'மூடப்பட்டுள்ளது' : 'CLOSED')}
              </span>
              {/* BIG CLOSE / OPEN BUTTON */}
              <button
                onClick={() => updateAdminSettings({ isOpen: !adminSettings.isOpen })}
                style={{
                  padding: '12px 22px',
                  background: adminSettings.isOpen
                    ? 'linear-gradient(135deg, #C62828, #7B1D1D)'
                    : 'linear-gradient(135deg, #2D6A4F, #52B788)',
                  color: 'white', border: 'none', borderRadius: 14,
                  fontWeight: 800, fontSize: 15, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8,
                  boxShadow: adminSettings.isOpen
                    ? '0 4px 16px rgba(198,40,40,0.5)'
                    : '0 4px 16px rgba(45,106,79,0.5)',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                }}
              >
                {adminSettings.isOpen
                  ? (lang === 'ta' ? '🔒 கடை மூடு' : '🔒 Close Orders')
                  : (lang === 'ta' ? '🔓 கடை திற' : '🔓 Open Orders')}
              </button>
            </div>
          </div>

          {/* STATS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10, marginTop: 20 }}>
            {[
              { icon: '🆕', num: newOrders.length,   label: t(lang, 'newOrders'),                    color: '#ff6b6b' },
              { icon: '🍳', num: activeOrders.length, label: lang==='ta'?'செயலில்':'Active',           color: '#FFD700' },
              { icon: '✅', num: completedToday,      label: lang==='ta'?'முடிந்தவை':'Completed',      color: '#53CF95' },
              { icon: '💰', num: `₹${todayRevenue}`,  label: t(lang, 'todayRevenue'),                 color: '#a8edcd' },
              { icon: '👥', num: userCount,            label: lang==='ta'?'பயனர்கள்':'App Users',      color: '#c8b6ff' },
            ].map(stat => (
              <div key={stat.label} style={{
                background: 'rgba(255,255,255,0.12)', borderRadius: 14, padding: '12px 8px', textAlign: 'center',
                border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
              }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{stat.icon}</div>
                <div style={{ fontWeight: 800, fontSize: 20, color: stat.color }}>{stat.num}</div>
                <div style={{ fontSize: 10, opacity: 0.8 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PANEL TABS */}
      <div style={{ maxWidth: 1100, margin: '-40px auto 0', padding: '0 20px' }}>
        <div style={{
          background: 'white', borderRadius: 20, padding: '6px',
          display: 'flex', gap: 4, boxShadow: '0 6px 24px rgba(107,66,38,0.15)',
          border: '1px solid rgba(184,134,11,0.15)', overflowX: 'auto',
        }} className="scroll-hide">
          {panels.map(p => (
            <button
              key={p.key}
              onClick={() => setActivePanel(p.key)}
              style={{
                flex: 1, minWidth: 80, padding: '10px 8px',
                borderRadius: 14, border: 'none', cursor: 'pointer',
                background: activePanel === p.key
                  ? 'linear-gradient(135deg,#7B1D1D,#C62828)'
                  : 'transparent',
                color: activePanel === p.key ? 'white' : '#4A3728',
                fontWeight: 700, fontSize: 12, transition: 'all 0.25s',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                position: 'relative',
              }}
            >
              <span style={{ fontSize: 18 }}>{p.icon}</span>
              <span>{p.label}</span>
              {p.badge > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  background: '#C62828', color: 'white', borderRadius: '50%',
                  width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 800, border: '2px solid white',
                }}>
                  {p.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* PANEL CONTENT */}
        <div style={{ marginTop: 24, paddingBottom: 40 }}>
          {activePanel === 'orders' && (
            <div>
              {newOrders.length > 0 && (
                <div style={{ background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)', borderRadius: 14, padding: '12px 16px', marginBottom: 20, border: '2px solid #FFD700', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 24 }}>🔔</span>
                  <p style={{ fontWeight: 700, color: '#e65100' }}>
                    {newOrders.length} {lang === 'ta' ? 'புதிய ஆர்டர்கள் காத்திருக்கின்றன!' : 'new orders waiting for your response!'}
                  </p>
                </div>
              )}
              {activeOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#8B7355' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>😴</div>
                  <p style={{ fontSize: 16 }}>{lang === 'ta' ? 'இப்போது ஆர்டர் இல்லை' : 'No active orders right now'}</p>
                </div>
              ) : activeOrders.map(o => <AdminOrderCard key={o.id} order={o} />)}
            </div>
          )}

          {activePanel === 'prebooking' && (
            <div>
              <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 20, fontWeight: 700, color: '#7B1D1D', marginBottom: 20 }}>
                📅 {t(lang, 'upcomingOrders')}
              </h3>
              {preBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#8B7355' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📅</div>
                  <p style={{ fontSize: 16 }}>{lang === 'ta' ? 'முன்பதிவு இல்லை' : 'No upcoming pre-bookings'}</p>
                </div>
              ) : preBookings.map(o => <AdminOrderCard key={o.id} order={o} />)}
            </div>
          )}

          {activePanel === 'menu' && <MenuControl />}
          {activePanel === 'analytics' && <Analytics />}
          {activePanel === 'feedback' && <FeedbackPanel />}
          {activePanel === 'settings' && <Settings />}
        </div>
      </div>
    </div>
  );
}
