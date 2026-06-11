'use client';
import React from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../lib/translations';

export default function NotificationToast() {
  const { notification } = useApp();
  if (!notification) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)',
      background: 'linear-gradient(135deg,#2D6A4F,#52B788)',
      color: 'white', padding: '12px 24px', borderRadius: 30,
      fontWeight: 700, fontSize: 14, zIndex: 500,
      boxShadow: '0 6px 24px rgba(45,106,79,0.4)',
      display: 'flex', alignItems: 'center', gap: 8,
      animation: 'fadeInUp 0.3s ease',
      whiteSpace: 'nowrap',
    }}>
      ✅ {notification}
    </div>
  );
}
