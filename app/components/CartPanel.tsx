'use client';
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';
import { Order } from '../lib/data';

function genId() { return 'ORD' + Math.random().toString(36).slice(2,7).toUpperCase(); }

export default function CartPanel() {
  const { lang, cart, removeFromCart, updateQty, clearCart, cartTotal, cartCount, showCart, setShowCart, showCheckout, setShowCheckout, addOrder, showNotification, setActiveTab } = useApp();
  const [step, setStep] = useState<'cart' | 'checkout' | 'qr' | 'success'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<'online' | 'cod'>('online');
  const [utr, setUtr] = useState('');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);

  if (!showCart) return null;

  const placeFinalOrder = () => {
    setPlacing(true);
    setTimeout(() => {
      const order: Order = {
        id: genId(),
        items: cart,
        customerName: name,
        customerPhone: phone,
        paymentMethod: payment as any,
        status: 'pending',
        orderType: 'instant',
        totalAmount: cartTotal,
        createdAt: new Date().toISOString(),
        address, 
        notes: utr.trim() ? `${notes ? notes + ' | ' : ''}UTR: ${utr}` : notes,
      };
      addOrder(order);
      clearCart();
      setStep('success');
      setPlacing(false);
    }, 1500);
  };

  const handleConfirmOrder = () => {
    if (!name.trim() || !phone.trim()) return;
    if (payment === 'online') {
      setStep('qr');
    } else {
      placeFinalOrder();
    }
  };

  const handleClose = () => {
    setShowCart(false);
    setStep('cart');
    setName(''); setPhone(''); setAddress(''); setNotes(''); setUtr('');
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:200 }}>
      {/* BACKDROP */}
      <div onClick={handleClose} style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)' }} />

      {/* PANEL */}
      <div className="animate-slideRight" style={{
        position:'absolute', right:0, top:0, bottom:0,
        width: 'min(420px, 100vw)',
        background:'#FDF6EC',
        boxShadow:'-8px 0 40px rgba(0,0,0,0.15)',
        display:'flex', flexDirection:'column',
        overflow:'hidden',
      }}>
        {/* HEADER */}
        <div style={{
          padding:'20px 24px', borderBottom:'1px solid rgba(184,134,11,0.2)',
          background:'linear-gradient(135deg, #2D6A4F 0%, #52B788 100%)',
          color:'white', display:'flex', alignItems:'center', justifyContent:'space-between',
        }}>
          <div>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:20, fontWeight:700 }}>
              {step === 'success' ? '🎉 ' + t(lang,'success') : (step === 'checkout' || step === 'qr') ? '💳 ' + t(lang,'checkout') : '🛒 ' + t(lang,'cartTitle')}
            </h2>
            {step === 'cart' && cartCount > 0 && (
              <p style={{ fontSize:12, opacity:0.85 }}>{cartCount} {lang==='ta'?'பொருட்கள்':'items'}</p>
            )}
          </div>
          <button onClick={handleClose} style={{ background:'rgba(255,255,255,0.2)', border:'none', color:'white', width:36,height:36,borderRadius:'50%',fontSize:18,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>×</button>
        </div>

        {/* BODY */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>

          {/* SUCCESS STATE */}
          {step === 'success' && (
            <div style={{ textAlign:'center', padding:'60px 0' }}>
              <div style={{ fontSize:64, marginBottom:16 }}>🎊</div>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:22, color:'#2D6A4F', marginBottom:8 }}>
                {lang==='ta'?'ஆர்டர் வெற்றிகரமாக வைக்கப்பட்டது!':'Order Placed Successfully!'}
              </h3>
              <p style={{ color:'#8B7355', marginBottom:24, lineHeight:1.6 }}>
                {lang==='ta'?'உங்கள் உணவு தயாரிக்கப்படுகிறது. சீக்கிரமே தயாராகும்!':'Your food is being prepared. We\'ll notify you when it\'s ready!'}
              </p>
              <button className="btn-primary" onClick={() => { handleClose(); setActiveTab('orders'); }} style={{ fontSize:15 }}>
                <span>📋 {t(lang,'orders')}</span>
              </button>
            </div>
          )}

          {/* QR STATE */}
          {step === 'qr' && (
            <div style={{ textAlign:'center', padding:'20px 0' }}>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:20, color:'#2D6A4F', marginBottom:12 }}>
                {lang==='ta'?'பணம் செலுத்துங்கள்':'Scan to Pay'}
              </h3>
              <p style={{ color:'#8B7355', marginBottom:20, fontSize:14 }}>
                {lang==='ta'?'கீழே உள்ள QR-ஐ ஏதேனும் UPI செயலி மூலம் ஸ்கேன் செய்து':'Please scan the QR code using any UPI app to pay'} <b>₹{cartTotal}</b>.
              </p>
              <div style={{ background:'white', padding:16, borderRadius:16, display:'inline-block', boxShadow:'0 4px 15px rgba(0,0,0,0.1)', marginBottom:12 }}>
                <QRCodeSVG 
                  value={`upi://pay?pa=rameshsabarish1234-2@okaxis&pn=Sakthi Sabarish&am=${cartTotal}&cu=INR`} 
                  size={200}
                  level={"M"}
                  includeMargin={true}
                />
              </div>
              <p style={{ fontWeight:600, color:'#1A0A00', marginBottom:4 }}>UPI ID: rameshsabarish1234-2@okaxis</p>
              <p style={{ color:'#8B7355', fontSize:14, marginBottom:20 }}>Sakthi Sabarish</p>
              
              <div style={{ marginBottom: 20 }}>
                <input 
                  className="input-field" 
                  style={{ textAlign: 'center', letterSpacing: 2, fontWeight: 600 }}
                  placeholder={lang==='ta' ? '12-இலக்க UTR எண்' : '12-digit UTR No.'}
                  value={utr}
                  onChange={e => setUtr(e.target.value.replace(/\D/g, '').slice(0,12))}
                  maxLength={12}
                />
              </div>

              <button 
                className="btn-primary" 
                onClick={placeFinalOrder} 
                disabled={placing || utr.length < 12}
                style={{ width:'100%', fontSize:16, padding:'14px', display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity: (utr.length < 12) ? 0.6 : 1 }}
              >
                <span>{placing ? '⏳ '+t(lang,'loading') : '✅ ' + (lang==='ta'?'பணம் செலுத்திவிட்டேன் ₹':'I have paid ₹') + cartTotal}</span>
              </button>
            </div>
          )}

          {/* CART LIST */}
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px 0', color:'#8B7355' }}>
                  <div style={{ fontSize:48, marginBottom:12 }}>🛒</div>
                  <p style={{ fontSize:16 }}>{t(lang,'cartEmpty')}</p>
                  <button className="btn-outline" onClick={() => { handleClose(); setActiveTab('menu'); }} style={{ marginTop:20 }}>
                    {lang==='ta'?'மெனு பார்க்க':'Browse Menu'}
                  </button>
                </div>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item.menuItem.id} style={{
                      background:'white', borderRadius:14, padding:'14px 16px',
                      marginBottom:12, display:'flex', gap:12, alignItems:'center',
                      border:'1px solid rgba(184,134,11,0.15)',
                      boxShadow:'0 2px 8px rgba(107,66,38,0.08)',
                    }}>
                      <span style={{ fontSize:32 }}>{item.menuItem.emoji}</span>
                      <div style={{ flex:1 }}>
                        <p style={{ fontWeight:600, fontSize:14, color:'#1A0A00' }}>{t(lang, item.menuItem.nameKey)}</p>
                        <p style={{ color:'#2D6A4F', fontWeight:700, fontSize:15 }}>₹{item.menuItem.price}</p>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <button onClick={() => updateQty(item.menuItem.id, item.quantity - 1)} style={{ width:28,height:28,borderRadius:'50%',border:'1px solid #ddd',background:'white',fontSize:16,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700 }}>−</button>
                        <span style={{ fontWeight:700, minWidth:24, textAlign:'center' }}>{item.quantity}</span>
                        <button onClick={() => updateQty(item.menuItem.id, item.quantity + 1)} style={{ width:28,height:28,borderRadius:'50%',border:'none',background:'#2D6A4F',color:'white',fontSize:16,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700 }}>+</button>
                      </div>
                      <div style={{ textAlign:'right', marginLeft:8 }}>
                        <p style={{ fontWeight:700, color:'#1A0A00' }}>₹{item.menuItem.price * item.quantity}</p>
                        <button onClick={() => removeFromCart(item.menuItem.id)} style={{ background:'none',border:'none',color:'#C62828',fontSize:11,cursor:'pointer',fontWeight:600 }}>✕ {t(lang,'remove')}</button>
                      </div>
                    </div>
                  ))}

                  {/* TOTAL */}
                  <div style={{ background:'white', borderRadius:14, padding:16, border:'1px solid rgba(184,134,11,0.2)', marginTop:8 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, color:'#8B7355' }}>
                      <span>{t(lang,'subtotal')}</span><span>₹{cartTotal}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12, color:'#8B7355' }}>
                      <span>{t(lang,'deliveryFee')}</span><span style={{ color:'#2D6A4F', fontWeight:600 }}>{t(lang,'free')}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', paddingTop:12, borderTop:'1px solid rgba(184,134,11,0.15)' }}>
                      <span style={{ fontWeight:700, fontSize:16 }}>{t(lang,'total')}</span>
                      <span style={{ fontWeight:800, fontSize:20, color:'#2D6A4F' }}>₹{cartTotal}</span>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* CHECKOUT FORM */}
          {step === 'checkout' && (
            <div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728' }}>
                  👤 {lang==='ta'?'உங்கள் பெயர்':'Your Name'} *
                </label>
                <input className="input-field" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Priya Rajan" />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728' }}>
                  📞 {lang==='ta'?'மொபைல் எண்':'Mobile Number'} *
                </label>
                <input className="input-field" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit number" maxLength={10} type="tel" />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728' }}>
                  🏠 {lang==='ta'?'முகவரி':'Address'}
                </label>
                <textarea className="input-field" value={address} onChange={e=>setAddress(e.target.value)} placeholder="Delivery address..." rows={3} style={{ resize:'none' }} />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontWeight:600, marginBottom:10, color:'#4A3728' }}>
                  💳 {t(lang,'paymentTitle')}
                </label>
                {(['online','cod'] as const).map(pm => (
                  <label key={pm} style={{
                    display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
                    borderRadius:12, border:`2px solid ${payment===pm?'#2D6A4F':'rgba(184,134,11,0.2)'}`,
                    background: payment===pm?'rgba(45,106,79,0.06)':'white',
                    cursor:'pointer', marginBottom:8, transition:'all 0.2s',
                  }}>
                    <input type="radio" name="payment" value={pm} checked={payment===pm} onChange={()=>setPayment(pm as any)} style={{ accentColor:'#2D6A4F' }} />
                    <span style={{ fontSize:18 }}>{pm==='online'?'💳':'💵'}</span>
                    <span style={{ fontWeight:600, color:'#1A0A00' }}>{t(lang,pm)}</span>
                  </label>
                ))}
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontWeight:600, marginBottom:6, color:'#4A3728' }}>
                  📝 {lang==='ta'?'குறிப்புகள்':'Special Notes'}
                </label>
                <input className="input-field" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="e.g. Less spicy, extra raita..." />
              </div>

              {/* ORDER SUMMARY */}
              <div style={{ background:'rgba(45,106,79,0.06)', borderRadius:14, padding:16, border:'1px solid rgba(45,106,79,0.15)', marginBottom:8 }}>
                <p style={{ fontWeight:700, marginBottom:8, color:'#2D6A4F' }}>📋 {lang==='ta'?'ஆர்டர் சுருக்கம்':'Order Summary'}</p>
                {cart.map(c => (
                  <div key={c.menuItem.id} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#4A3728', marginBottom:4 }}>
                    <span>{c.quantity}× {t(lang, c.menuItem.nameKey)}</span>
                    <span>₹{c.menuItem.price * c.quantity}</span>
                  </div>
                ))}
                <div style={{ borderTop:'1px solid rgba(45,106,79,0.2)', marginTop:8, paddingTop:8, display:'flex', justifyContent:'space-between', fontWeight:700 }}>
                  <span>{t(lang,'total')}</span><span style={{ color:'#2D6A4F' }}>₹{cartTotal}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        {(step === 'cart' || step === 'checkout') && cart.length > 0 && (
          <div style={{ padding:'16px 24px', borderTop:'1px solid rgba(184,134,11,0.2)', background:'white' }}>
            {step === 'cart' ? (
              <button className="btn-primary" onClick={() => setStep('checkout')} style={{ width:'100%', fontSize:16, padding:'14px', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                <span>💳 {t(lang,'checkout')} — ₹{cartTotal}</span>
              </button>
            ) : (
              <div style={{ display:'flex', gap:10 }}>
                <button className="btn-outline" onClick={() => setStep('cart')} style={{ flex:1, padding:'13px', fontSize:15 }}>← {t(lang,'cancel')}</button>
                <button
                  className="btn-primary"
                  onClick={handleConfirmOrder}
                  disabled={!name.trim() || !phone.trim() || placing}
                  style={{ flex:2, padding:'13px', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity:!name.trim()||!phone.trim()?0.6:1 }}
                >
                  <span>{placing ? '⏳ '+t(lang,'loading') : '✅ '+t(lang,'placeOrder')}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
