'use client';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { login, register, lang } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const n = name.trim();
    const p = phone.trim();
    if (!n || !p) {
      setError(lang === 'ta' ? 'பெயர் மற்றும் மொபைல் எண்ணை உள்ளிடவும்' : 'Please enter name and phone');
      return;
    }
    setLoading(true);
    const res = isLogin ? await login(n, p) : await register(n, p);
    setLoading(false);
    if (!res.success) {
      setError(res.error || 'Error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#FDF6EC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: 'white', padding: 40, borderRadius: 20, boxShadow: '0 8px 32px rgba(107,66,38,0.1)', maxWidth: 400, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🍃</div>
        <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: 28, fontWeight: 700, color: '#7B1D1D', marginBottom: 8 }}>VR VIRUNDHU</h1>
        <p style={{ color: '#8B7355', marginBottom: 32 }}>
          {isLogin 
            ? (lang === 'ta' ? 'உள்நுழையவும்' : 'Login to continue') 
            : (lang === 'ta' ? 'புதிய கணக்கை உருவாக்கவும்' : 'Create a new account')}
        </p>

        {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: 8, marginBottom: 20, fontSize: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#4A3728', marginBottom: 8 }}>
              👤 {lang === 'ta' ? 'பயனர் பெயர்' : 'Username (Name)'}
            </label>
            <input 
              className="input-field" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder={lang === 'ta' ? 'உங்கள் பெயர்' : 'Your name'} 
              style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(184,134,11,0.2)' }}
            />
          </div>
          <div style={{ marginBottom: 32 }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#4A3728', marginBottom: 8 }}>
              🔒 {lang === 'ta' ? 'கடவுச்சொல் (மொபைல் எண்)' : 'Password (Phone)'}
            </label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"}
                className="input-field" 
                value={phone} 
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} 
                placeholder="10-digit number" 
                style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(184,134,11,0.2)', paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, opacity: 0.7, padding: 0
                }}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading}
            style={{ width: '100%', padding: 14, fontSize: 16, borderRadius: 12, border: 'none', background: '#2D6A4F', color: 'white', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? '⏳...' : (isLogin ? (lang === 'ta' ? 'உள்நுழை' : 'Login') : (lang === 'ta' ? 'பதிவு செய்' : 'Sign Up'))}
          </button>
        </form>

        <div style={{ marginTop: 24, fontSize: 14, color: '#8B7355' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            style={{ background: 'none', border: 'none', color: '#2D6A4F', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
