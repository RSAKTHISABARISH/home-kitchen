'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';
import { MenuItem } from '../lib/data';

function MenuCard({ item }: { item: MenuItem }) {
  const { lang, addToCart, cart, showNotification, setActiveTab } = useApp();
  const [added, setAdded] = useState(false);
  const inCart = cart.find(c => c.menuItem.id === item.id);

  // Check if item has a cutoff hour restriction
  const now = new Date();
  const isPastCutoff = item.orderCutoffHour !== undefined
    ? (now.getHours() > item.orderCutoffHour || (now.getHours() === item.orderCutoffHour && now.getMinutes() >= 30))
    : false;
  const isPreOrderOnly = item.orderCutoffHour !== undefined;
  const canOrderNow = item.isAvailable && !isPastCutoff;

  const handleAdd = () => {
    if (!canOrderNow) return;
    addToCart(item);
    setAdded(true);
    showNotification(lang === 'ta' ? 'கூடையில் சேர்க்கப்பட்டது!' : 'Added to cart!');
    setTimeout(() => setAdded(false), 1000);
  };

  const descriptionText = lang === 'ta' ? item.descriptionTa : item.descriptionEn;
  const stockPercent = Math.max(0, ((item.dailyLimit - item.soldCount) / item.dailyLimit) * 100);

  return (
    <div className="card animate-fadeInUp" style={{
      overflow: 'hidden', position: 'relative',
      opacity: item.isAvailable ? 1 : 0.7,
    }}>
      {/* POPULAR BADGE */}
      {item.isPopular && (
        <div style={{
          position: 'absolute', top: 12, left: 12, zIndex: 2,
          background: 'linear-gradient(135deg, #B8860B, #FFD700)',
          color: '#1A0A00', borderRadius: 20, padding: '3px 10px',
          fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3,
        }}>
          🔥 {t(lang, 'popular')}
        </div>
      )}

      {/* VEG/NON-VEG */}
      <div style={{
        position: 'absolute', top: 12, right: 12, zIndex: 2,
        width: 20, height: 20, border: `2px solid ${item.isVeg ? '#2D6A4F' : '#C62828'}`,
        borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'white',
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: item.isVeg ? '#2D6A4F' : '#C62828',
        }} />
      </div>

      {/* EMOJI / IMAGE AREA */}
      <div style={{
        height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: item.isVeg
          ? 'linear-gradient(135deg, #D8F3DC 0%, #B7E4C7 100%)'
          : 'linear-gradient(135deg, #fff0e0 0%, #ffd9a8 100%)',
        fontSize: 64, position: 'relative',
      }}>
        <span className="animate-bounce-gentle" style={{ animationDelay: `${Math.random() * 0.5}s` }}>
          {item.emoji}
        </span>
        {!item.isAvailable && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'rgba(0,0,0,0.45)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ background: '#C62828', color: 'white', padding: '4px 14px', borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
              {t(lang, 'soldOut')}
            </span>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div style={{ padding: '14px 16px 16px' }}>
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 16, fontWeight: 700, color: '#1A0A00', marginBottom: 4 }}>
          {t(lang, item.nameKey)}
        </h3>
        <p style={{ fontSize: 12, color: '#8B7355', marginBottom: 10, lineHeight: 1.5 }}>{descriptionText}</p>

        {/* Time Badge */}
        {item.timeAvailable === 'lunch' && (
          <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#fff3e0', color:'#e65100', borderRadius:10, padding:'2px 8px', fontSize:11, fontWeight:600, marginBottom:8 }}>
            🕐 {lang === 'ta' ? 'மதிய நேரம் மட்டும்' : 'Lunch Only'}
          </span>
        )}

        {/* PRE-ORDER BADGE for cutoff items */}
        {isPreOrderOnly && (
          <div style={{ marginBottom: 8 }}>
            <span style={{ display:'inline-flex', alignItems:'center', gap:3, background: isPastCutoff ? '#ffebee' : '#e8f5e9', color: isPastCutoff ? '#C62828' : '#2D6A4F', borderRadius:10, padding:'3px 10px', fontSize:11, fontWeight:700 }}>
              {isPastCutoff ? '🔒' : '⏰'} {isPastCutoff
                ? (lang === 'ta' ? 'இன்று ஆர்டர் முடிந்தது' : 'Today\'s order closed')
                : (lang === 'ta' ? 'காலை 9:30 வரை ஆர்டர்' : 'Order by 9:30 AM')}
            </span>
            {isPastCutoff && (
              <p style={{ fontSize:11, color:'#8B7355', marginTop:4 }}>
                {lang === 'ta' ? 'முந்தைய நாள் முன்பதிவு செய்யவும்' : 'Pre-book for tomorrow'}
              </p>
            )}
          </div>
        )}

        {/* STOCK BAR */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
            <span style={{ fontSize:11, color:'#8B7355' }}>{lang === 'ta' ? 'கையிருப்பு' : 'Stock'}</span>
            <span style={{ fontSize:11, color: stockPercent < 20 ? '#C62828' : '#2D6A4F', fontWeight:600 }}>
              {item.dailyLimit - item.soldCount} {lang === 'ta' ? 'மீதம்' : 'left'}
            </span>
          </div>
          <div style={{ height:4, background:'#f0e6d3', borderRadius:2, overflow:'hidden' }}>
            <div style={{
              height:'100%', borderRadius:2, transition:'width 0.5s ease',
              width: `${stockPercent}%`,
              background: stockPercent < 20
                ? 'linear-gradient(90deg,#C62828,#ef5350)'
                : 'linear-gradient(90deg,#2D6A4F,#52B788)',
            }} />
          </div>
        </div>

        {/* PRICE + ADD */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontFamily:'Playfair Display,serif', fontSize: 22, fontWeight: 700, color: '#2D6A4F' }}>
              ₹{item.price}
            </span>
          </div>
          <button
            disabled={!canOrderNow && !isPastCutoff}
            style={{
              background: added ? '#52B788' : canOrderNow ? '#2D6A4F' : isPastCutoff ? '#B8860B' : '#ccc',
              color: 'white', border: 'none', borderRadius: 10,
              padding: '8px 18px', fontWeight: 700, fontSize: 14,
              cursor: (canOrderNow || isPastCutoff) ? 'pointer' : 'not-allowed',
              transition: 'all 0.25s',
              transform: added ? 'scale(1.05)' : 'scale(1)',
              display: 'flex', alignItems: 'center', gap: 5,
            }}
            onClick={isPastCutoff ? () => setActiveTab('prebooking') : handleAdd}
          >
            {added ? '✓ ' + t(lang, 'added')
              : isPastCutoff ? '📅 ' + t(lang, 'preBook')
              : !item.isAvailable ? t(lang, 'soldOut')
              : '+ ' + t(lang, 'addToCart')}
          </button>
        </div>

        {/* QUANTITY ALREADY IN CART */}
        {inCart && (
          <div style={{ marginTop: 8, display:'flex', alignItems:'center', gap:6 }}>
            <span style={{ fontSize:12, color:'#2D6A4F', fontWeight:600 }}>
              🛒 {inCart.quantity} {lang === 'ta' ? 'கூடையில்' : 'in cart'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MenuSection() {
  const { lang, menuItems, setActiveTab, adminSettings } = useApp();
  const [filter, setFilter] = useState<'all' | 'veg' | 'nonveg' | 'popular'>('all');
  const [search, setSearch] = useState('');

  const filtered = menuItems.filter(item => {
    const name = t(lang, item.nameKey).toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ? true :
      filter === 'veg' ? item.isVeg :
      filter === 'nonveg' ? !item.isVeg :
      item.isPopular;
    return matchSearch && matchFilter;
  });

  return (
    <section style={{ padding: '80px 20px 120px', maxWidth: 1100, margin: '0 auto' }}>
      {/* HEADER */}
      <h2 className="section-title">{t(lang, 'menuTitle')}</h2>
      <p className="section-sub">{t(lang, 'menuSub')}</p>
      <div className="divider-leaf" style={{ maxWidth: 300, margin: '0 auto 40px' }}>🍽️</div>

      {/* KITCHEN CLOSED BANNER */}
      {!adminSettings.isOpen && (
        <div className="animate-fadeInUp" style={{
          background: 'linear-gradient(135deg, #7B1D1D, #C62828)',
          borderRadius: 20, padding: '28px 32px', marginBottom: 40,
          display: 'flex', alignItems: 'center', gap: 20,
          color: 'white', boxShadow: '0 8px 30px rgba(198,40,40,0.3)',
        }}>
          <span style={{ fontSize: 52, flexShrink: 0 }}>🔒</span>
          <div>
            <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: 22, fontWeight: 700, margin: '0 0 6px' }}>
              {t(lang, 'kitchenClosed')}
            </h3>
            <p style={{ opacity: 0.9, fontSize: 14, margin: '0 0 14px' }}>{t(lang, 'kitchenClosedSub')}</p>
            <button
              className="btn-gold"
              onClick={() => setActiveTab('prebooking')}
              style={{ fontSize: 14, padding: '10px 22px' }}
            >
              📅 {t(lang, 'preBook')}
            </button>
          </div>
        </div>
      )}

      {/* SEARCH */}
      <div style={{ maxWidth: 380, margin: '0 auto 24px', position: 'relative' }}>
        <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:18, color:'#8B7355' }}>🔍</span>
        <input
          className="input-field"
          style={{ paddingLeft: 42 }}
          placeholder={t(lang, 'search')}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* FILTER TABS */}
      <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:36 }}>
        {([
          { key:'all',     label: lang === 'ta' ? 'அனைத்தும்' : 'All Items', icon:'🍽️' },
          { key:'veg',     label: lang === 'ta' ? 'சைவம்' : 'Veg Only', icon:'🥦' },
          { key:'nonveg',  label: lang === 'ta' ? 'அசைவம்' : 'Non-Veg', icon:'🍗' },
          { key:'popular', label: lang === 'ta' ? 'பிரபலம்' : 'Popular', icon:'🔥' },
        ] as { key: typeof filter; label: string; icon: string }[]).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '8px 18px', borderRadius: 20, border: '2px solid',
              borderColor: filter === f.key ? '#2D6A4F' : 'rgba(184,134,11,0.2)',
              background: filter === f.key ? '#2D6A4F' : 'white',
              color: filter === f.key ? 'white' : '#4A3728',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              transition: 'all 0.2s',
              display:'flex', alignItems:'center', gap:5,
            }}
          >
            {f.icon} {f.label}
          </button>
        ))}
      </div>

      {/* GRID — dimmed with pointer-events off when closed */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 24,
        opacity: adminSettings.isOpen ? 1 : 0.5,
        pointerEvents: adminSettings.isOpen ? 'auto' : 'none',
        position: 'relative',
      }}>
        {filtered.map((item, i) => (
          <div key={item.id} style={{ animationDelay: `${i * 0.1}s` }}>
            <MenuCard item={item} />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign:'center', padding:'60px 0', color:'#8B7355' }}>
          <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
          <p style={{ fontSize:16 }}>{lang === 'ta' ? 'ஒன்றும் கிடைக்கவில்லை' : 'No items found'}</p>
        </div>
      )}

      {/* PRE-BOOK CTA */}
      <div style={{
        marginTop: 60, padding: 32, borderRadius: 20, textAlign: 'center',
        background: 'linear-gradient(135deg, #2D6A4F 0%, #52B788 100%)',
        color: 'white', boxShadow: '0 8px 30px rgba(45,106,79,0.3)',
      }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>📅</div>
        <h3 style={{ fontFamily:'Playfair Display,serif', fontSize: 22, marginBottom: 8 }}>
          {lang === 'ta' ? 'முன்பதிவு செய்யுங்கள்' : 'Pre-Book Your Meal'}
        </h3>
        <p style={{ opacity: 0.88, marginBottom: 20, fontSize: 14 }}>
          {lang === 'ta' ? 'நாளையே உங்கள் உணவை உறுதி செய்யுங்கள்' : 'Reserve your meal for tomorrow — never miss out!'}
        </p>
        <button className="btn-gold" onClick={() => setActiveTab('prebooking')}>
          📅 {t(lang, 'preBook')}
        </button>
      </div>
    </section>
  );
}
