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

const statusSteps = ['pending','accepted','preparing','ready','completed'];

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1) return 'just now';
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff/60)}h ago`;
}

function OrderCard({ order }: { order: Order }) {
  const { lang } = useApp();
  const sc = statusColors[order.status] ?? statusColors.pending;
  const stepIndex = statusSteps.indexOf(order.status);

  return (
    <div className="card" style={{ marginBottom:16, padding:0, overflow:'hidden' }}>
      {/* HEADER */}
      <div style={{
        padding:'12px 16px',
        background:'linear-gradient(135deg,#FDF6EC,#F5ECD8)',
        borderBottom:'1px solid rgba(184,134,11,0.15)',
        display:'flex', justifyContent:'space-between', alignItems:'center',
      }}>
        <div>
          <span style={{ fontWeight:700, color:'#1A0A00', fontSize:15 }}>#{order.id}</span>
          <span style={{ marginLeft:10, fontSize:11, color:'#8B7355' }}>{timeAgo(order.createdAt)}</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {order.orderType === 'prebooking' && (
            <span style={{ background:'#fff8e1', color:'#B8860B', borderRadius:10, padding:'2px 8px', fontSize:11, fontWeight:700 }}>📅 Pre-booked</span>
          )}
          <span style={{ background:sc.bg, color:sc.text, borderRadius:20, padding:'4px 12px', fontSize:12, fontWeight:700 }}>
            {sc.icon} {t(lang, order.status)}
          </span>
        </div>
      </div>

      {/* PROGRESS BAR */}
      {order.status !== 'rejected' && (
        <div style={{ padding:'10px 16px', borderBottom:'1px solid rgba(184,134,11,0.1)' }}>
          <div style={{ display:'flex', alignItems:'center' }}>
            {statusSteps.slice(0,-1).map((s,i) => {
              const done = i <= stepIndex && stepIndex >= 0;
              return (
                <React.Fragment key={s}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 }}>
                    <div style={{
                      width:22,height:22,borderRadius:'50%',
                      background:done?'#2D6A4F':'#e0d5c5',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      fontSize:10,color:'white',fontWeight:700,transition:'all 0.3s',
                    }}>
                      {done?'✓':i+1}
                    </div>
                    <span style={{ fontSize:9,color:done?'#2D6A4F':'#8B7355',marginTop:2,whiteSpace:'nowrap',fontWeight:done?700:400 }}>
                      {s.charAt(0).toUpperCase()+s.slice(1)}
                    </span>
                  </div>
                  {i < 3 && (
                    <div style={{ flex:1,height:2,background:i<stepIndex?'#2D6A4F':'#e0d5c5',transition:'background 0.3s',minWidth:8 }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* ITEMS */}
      <div style={{ padding:'12px 16px' }}>
        {order.items.map((item,i) => (
          <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
            <span style={{ fontSize:13, color:'#4A3728' }}>
              {item.menuItem.emoji} {item.quantity}× {t(lang, item.menuItem.nameKey)}
            </span>
            <span style={{ fontWeight:600, fontSize:13, color:'#2D6A4F' }}>₹{item.menuItem.price * item.quantity}</span>
          </div>
        ))}

        {order.orderType === 'prebooking' && order.scheduledDate && (
          <div style={{ marginTop:8, background:'#fff8e1', borderRadius:8, padding:'6px 10px', fontSize:12, color:'#B8860B', fontWeight:600 }}>
            📅 {new Date(order.scheduledDate).toLocaleDateString('en-IN', { day:'numeric', month:'long' })}
            {' · '}{t(lang,'lunch')}
          </div>
        )}

        <div style={{ marginTop:12, paddingTop:10, borderTop:'1px solid rgba(184,134,11,0.15)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            <span style={{ fontSize:12, color:'#8B7355' }}>{order.paymentMethod === 'upi' ? '📱 UPI' : '💵 COD'}</span>
            <span style={{ fontSize:12, color:'#8B7355' }}>· {order.customerName}</span>
          </div>
          <span style={{ fontWeight:800, fontSize:16, color:'#2D6A4F' }}>₹{order.totalAmount}</span>
        </div>
      </div>
    </div>
  );
}

export default function OrdersSection() {
  const { lang, orders } = useApp();
  const [filter, setFilter] = useState<'all'|'active'|'completed'>('all');

  const filtered = orders.filter(o => {
    if (filter === 'all') return true;
    if (filter === 'active') return !['completed','rejected'].includes(o.status);
    return ['completed','rejected'].includes(o.status);
  });

  return (
    <section style={{ padding:'80px 20px 120px', maxWidth:700, margin:'0 auto' }}>
      <h2 className="section-title">📋 {t(lang,'orders')}</h2>
      <p className="section-sub">{lang==='ta'?'உங்கள் அனைத்து ஆர்டர்களும்':'Track all your orders in real-time'}</p>
      <div className="divider-leaf" style={{ maxWidth:200, margin:'0 auto 32px' }}>📋</div>

      <div style={{ display:'flex', gap:8, marginBottom:24, justifyContent:'center' }}>
        {([
          { k:'all',       l: lang==='ta'?'அனைத்தும்':'All' },
          { k:'active',    l: lang==='ta'?'செயலில்':'Active' },
          { k:'completed', l: lang==='ta'?'முடிந்தவை':'Completed' },
        ] as { k: typeof filter; l: string }[]).map(f => (
          <button key={f.k} onClick={() => setFilter(f.k)} style={{
            padding:'7px 18px', borderRadius:20, border:'2px solid',
            borderColor:filter===f.k?'#2D6A4F':'rgba(184,134,11,0.2)',
            background:filter===f.k?'#2D6A4F':'white',
            color:filter===f.k?'white':'#4A3728',
            fontWeight:600, fontSize:13, cursor:'pointer', transition:'all 0.2s',
          }}>{f.l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 0', color:'#8B7355' }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📋</div>
          <p style={{ fontSize:16 }}>{t(lang,'noOrders')}</p>
        </div>
      ) : filtered.map(order => <OrderCard key={order.id} order={order} />)}
    </section>
  );
}
