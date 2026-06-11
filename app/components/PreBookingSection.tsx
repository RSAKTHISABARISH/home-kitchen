'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';
import { Order } from '../lib/data';

function genId() { return 'PRE' + Math.random().toString(36).slice(2,7).toUpperCase(); }

function getDates() {
  const dates: { date: Date; label: string; disabled: boolean }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    dates.push({ date: d, label: d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' }), disabled: d.getDay() === 0 });
  }
  return dates;
}

const statusColors: Record<string, string> = {
  pending:   '#fce4ec',
  accepted:  '#e8f5e9',
  preparing: '#fff3e0',
  ready:     '#e3f2fd',
  completed: '#f3e5f5',
  rejected:  '#ffebee',
};
const statusTextColors: Record<string, string> = {
  pending:'#c62828', accepted:'#2e7d32', preparing:'#e65100', ready:'#1565c0', completed:'#6a1b9a', rejected:'#b71c1c',
};
const statusIcons: Record<string, string> = {
  pending:'⏳', accepted:'✅', preparing:'👨‍🍳', ready:'🔔', completed:'🎉', rejected:'❌',
};

export default function PreBookingSection() {
  const { lang, cart, addToCart, menuItems, addOrder, showNotification, setActiveTab } = useApp();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot] = useState<'lunch'>('lunch');
  const [step, setStep] = useState<'select'|'menu'|'confirm'|'success'>('select');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState<'upi'|'cod'>('upi');
  const [localCart, setLocalCart] = useState<{id:string; qty:number}[]>([]);
  const [placing, setPlacing] = useState(false);

  const dates = getDates();
  const availableItems = menuItems.filter(m =>
    m.isAvailable && (m.timeAvailable === 'all' || m.timeAvailable === selectedSlot)
  );
  const localTotal = localCart.reduce((s, lc) => {
    const item = menuItems.find(m => m.id === lc.id);
    return s + (item ? item.price * lc.qty : 0);
  }, 0);

  const addLocalItem = (id: string) => {
    setLocalCart(prev => {
      const ex = prev.find(x => x.id === id);
      if (ex) return prev.map(x => x.id === id ? { ...x, qty: x.qty + 1 } : x);
      return [...prev, { id, qty: 1 }];
    });
  };
  const removeLocalItem = (id: string) => {
    setLocalCart(prev => {
      const ex = prev.find(x => x.id === id);
      if (!ex || ex.qty <= 1) return prev.filter(x => x.id !== id);
      return prev.map(x => x.id === id ? { ...x, qty: x.qty - 1 } : x);
    });
  };

  const handleConfirm = () => {
    if (!name.trim() || !phone.trim() || !selectedDate || localCart.length === 0) return;
    setPlacing(true);
    setTimeout(() => {
      const order: Order = {
        id: genId(),
        items: localCart.map(lc => ({ menuItem: menuItems.find(m => m.id === lc.id)!, quantity: lc.qty })),
        customerName: name, customerPhone: phone,
        paymentMethod: payment, status: 'pending',
        orderType: 'prebooking',
        scheduledDate: selectedDate.toISOString().split('T')[0],
        scheduledSlot: selectedSlot,
        totalAmount: localTotal,
        createdAt: new Date().toISOString(),
      };
      addOrder(order);
      setStep('success');
      setPlacing(false);
      setLocalCart([]);
    }, 1500);
  };

  return (
    <section style={{ padding:'80px 20px 120px', maxWidth:700, margin:'0 auto' }}>
      <h2 className="section-title">📅 {t(lang,'bookingTitle')}</h2>
      <p className="section-sub">{t(lang,'bookingSub')}</p>
      <div className="divider-leaf" style={{ maxWidth:300, margin:'0 auto 40px' }}>📅</div>

      {/* SUCCESS */}
      {step === 'success' && (
        <div style={{ textAlign:'center', padding:'60px 24px' }}>
          <div style={{ fontSize:72, marginBottom:20 }}>🎊</div>
          <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:24, color:'#2D6A4F', marginBottom:12 }}>
            {lang==='ta'?'முன்பதிவு வெற்றிகரமாக செய்யப்பட்டது!':'Pre-booking Confirmed!'}
          </h3>
          <p style={{ color:'#8B7355', marginBottom:8 }}>
            {selectedDate?.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}
          </p>
          <p style={{ color:'#4A3728', marginBottom:28, fontWeight:600 }}>
            🕐 {t(lang,'lunch')}
          </p>
          <button className="btn-primary" onClick={() => { setStep('select'); setSelectedDate(null); setLocalCart([]); setActiveTab('orders'); }} style={{ fontSize:15 }}>
            <span>📋 {t(lang,'orders')}</span>
          </button>
        </div>
      )}

      {/* STEP: DATE SELECT */}
      {step === 'select' && (
        <div>
          <div style={{ background:'white', borderRadius:20, padding:24, border:'1px solid rgba(184,134,11,0.2)', marginBottom:24, boxShadow:'0 4px 20px rgba(107,66,38,0.1)' }}>
            <h3 style={{ fontWeight:700, color:'#4A3728', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              📅 {t(lang,'selectDate')}
            </h3>
            <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:8 }} className="scroll-hide">
              {dates.map((d, i) => (
                <button
                  key={i}
                  disabled={d.disabled}
                  onClick={() => setSelectedDate(d.date)}
                  style={{
                    minWidth:80, padding:'12px 8px', borderRadius:14, border:'2px solid',
                    borderColor: selectedDate?.toDateString() === d.date.toDateString() ? '#2D6A4F' : d.disabled ? '#eee' : 'rgba(184,134,11,0.25)',
                    background: selectedDate?.toDateString() === d.date.toDateString() ? '#2D6A4F' : d.disabled ? '#f5f5f5' : 'white',
                    color: selectedDate?.toDateString() === d.date.toDateString() ? 'white' : d.disabled ? '#bbb' : '#1A0A00',
                    cursor: d.disabled ? 'not-allowed' : 'pointer',
                    textAlign:'center', transition:'all 0.2s', fontWeight:600, fontSize:12,
                    flexShrink:0,
                  }}
                >
                  {d.label}
                  {d.disabled && <div style={{ fontSize:10, marginTop:2, color:'inherit', opacity:0.7 }}>🚫 Sunday</div>}
                </button>
              ))}
            </div>
            {selectedDate && selectedDate.getDay() === 0 && (
              <p style={{ color:'#C62828', fontWeight:600, marginTop:8, fontSize:13 }}>⚠️ {t(lang,'sundayDisabled')}</p>
            )}
          </div>



          <button
            className="btn-primary"
            disabled={!selectedDate}
            onClick={() => setStep('menu')}
            style={{ width:'100%', fontSize:16, padding:'14px', opacity:!selectedDate?0.5:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}
          >
            <span>🍽️ {lang==='ta'?'மெனு தேர்ந்தெடு':'Choose Menu Items'} →</span>
          </button>
        </div>
      )}

      {/* STEP: MENU SELECT */}
      {step === 'menu' && (
        <div>
          <div style={{ background:'rgba(45,106,79,0.08)', borderRadius:14, padding:'12px 16px', marginBottom:20, display:'flex', alignItems:'center', gap:10 }}>
            <span>📅</span>
            <span style={{ fontWeight:600, color:'#2D6A4F' }}>
               {selectedDate?.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })} — {t(lang,'lunch')}
            </span>
          </div>

          {availableItems.map(item => {
            const lc = localCart.find(x => x.id === item.id);
            return (
              <div key={item.id} style={{ background:'white', borderRadius:14, padding:'14px 16px', marginBottom:12, display:'flex', alignItems:'center', gap:12, border:'1px solid rgba(184,134,11,0.15)', boxShadow:'0 2px 8px rgba(107,66,38,0.06)' }}>
                <span style={{ fontSize:30 }}>{item.emoji}</span>
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:600, fontSize:14 }}>{t(lang, item.nameKey)}</p>
                  <p style={{ color:'#2D6A4F', fontWeight:700 }}>₹{item.price}</p>
                </div>
                {lc ? (
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <button onClick={() => removeLocalItem(item.id)} style={{ width:28,height:28,borderRadius:'50%',border:'1px solid #ddd',background:'white',fontSize:16,cursor:'pointer' }}>−</button>
                    <span style={{ fontWeight:700, minWidth:20, textAlign:'center' }}>{lc.qty}</span>
                    <button onClick={() => addLocalItem(item.id)} style={{ width:28,height:28,borderRadius:'50%',border:'none',background:'#2D6A4F',color:'white',fontSize:16,cursor:'pointer' }}>+</button>
                  </div>
                ) : (
                  <button onClick={() => addLocalItem(item.id)} style={{ background:'#2D6A4F', color:'white', border:'none', borderRadius:10, padding:'7px 16px', fontWeight:700, cursor:'pointer', fontSize:13 }}>+ Add</button>
                )}
              </div>
            );
          })}

          {localTotal > 0 && (
            <div style={{ position:'sticky', bottom:80, marginTop:20 }}>
              <button className="btn-primary" onClick={() => setStep('confirm')} style={{ width:'100%', fontSize:16, padding:'14px', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                <span>✅ {lang==='ta'?'விவரங்கள் நிரப்ப':'Enter Details'} — ₹{localTotal}</span>
              </button>
            </div>
          )}
          <button onClick={() => setStep('select')} style={{ background:'none',border:'none',color:'#8B7355',cursor:'pointer',marginTop:12, fontSize:14 }}>← {t(lang,'cancel')}</button>
        </div>
      )}

      {/* STEP: CONFIRM */}
      {step === 'confirm' && (
        <div>
          <div style={{ background:'white', borderRadius:20, padding:24, border:'1px solid rgba(184,134,11,0.2)', marginBottom:20 }}>
            <h3 style={{ fontWeight:700, marginBottom:16, color:'#4A3728' }}>👤 {lang==='ta'?'தகவல்கள்':'Your Details'}</h3>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728', fontSize:14 }}>{lang==='ta'?'பெயர்':'Name'} *</label>
              <input className="input-field" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728', fontSize:14 }}>{lang==='ta'?'தொலைபேசி':'Phone'} *</label>
              <input className="input-field" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit number" maxLength={10} type="tel" />
            </div>
            <h3 style={{ fontWeight:700, marginBottom:12, marginTop:20, color:'#4A3728' }}>💳 {t(lang,'paymentTitle')}</h3>
            {(['upi','cod'] as const).map(pm => (
              <label key={pm} style={{
                display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
                borderRadius:12, border:`2px solid ${payment===pm?'#2D6A4F':'rgba(184,134,11,0.2)'}`,
                background:payment===pm?'rgba(45,106,79,0.06)':'white',
                cursor:'pointer', marginBottom:8,
              }}>
                <input type="radio" name="pm" value={pm} checked={payment===pm} onChange={()=>setPayment(pm)} style={{ accentColor:'#2D6A4F' }} />
                <span>{pm==='upi'?'📱':'💵'}</span>
                <span style={{ fontWeight:600 }}>{t(lang,pm)}</span>
              </label>
            ))}
          </div>

          {/* Summary */}
          <div style={{ background:'rgba(45,106,79,0.06)', borderRadius:14, padding:16, marginBottom:20, border:'1px solid rgba(45,106,79,0.15)' }}>
            <p style={{ fontWeight:700, color:'#2D6A4F', marginBottom:10 }}>📋 {lang==='ta'?'சுருக்கம்':'Summary'}</p>
            <p style={{ fontSize:13, color:'#4A3728', marginBottom:6 }}>
               📅 {selectedDate?.toLocaleDateString('en-IN', { day:'numeric', month:'long' })} — {t(lang,'lunch')}
            </p>
            {localCart.map(lc => {
              const item = menuItems.find(m => m.id === lc.id);
              if (!item) return null;
              return (
                <div key={lc.id} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#4A3728', marginBottom:3 }}>
                  <span>{lc.qty}× {t(lang, item.nameKey)}</span><span>₹{item.price * lc.qty}</span>
                </div>
              );
            })}
            <div style={{ borderTop:'1px solid rgba(45,106,79,0.2)', marginTop:8, paddingTop:8, display:'flex', justifyContent:'space-between', fontWeight:800, fontSize:16 }}>
              <span>{t(lang,'total')}</span><span style={{ color:'#2D6A4F' }}>₹{localTotal}</span>
            </div>
          </div>

          <div style={{ display:'flex', gap:10 }}>
            <button className="btn-outline" onClick={() => setStep('menu')} style={{ flex:1, padding:'13px' }}>← {t(lang,'cancel')}</button>
            <button
              className="btn-primary"
              onClick={handleConfirm}
              disabled={!name.trim()||!phone.trim()||placing}
              style={{ flex:2, padding:'13px', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity:!name.trim()||!phone.trim()?0.5:1 }}
            >
              <span>{placing?'⏳ '+t(lang,'loading'):'📅 '+t(lang,'preBookOrder')}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
