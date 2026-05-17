'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    console.log('Form submitted, isLogin:', isLogin);
    setLoading(true);
    setError('');
    
    const endpoint = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/signup';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || 'Något gick fel');
        setLoading(false);
      }
    } catch (err) {
      setError('Nätverksfel');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-black flex flex-col items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-sm space-y-12 animate-fade-up">
        
        {/* Logo Section */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 bg-[#0A84FF] rounded-[22%] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-[#0A84FF]/20">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white">Spendr</h1>
          <p className="text-[#8E8E93] text-[15px] font-medium">
            {isLogin ? 'Välkommen tillbaka' : 'Skapa ditt konto'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="ios-card">
            <div className="ios-list-row justify-between py-3">
              <span className="text-[17px] font-medium text-white">Användarnamn</span>
              <input
                type="text"
                className="input-field max-w-[180px] text-right"
                placeholder="Namn"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="ios-list-row justify-between py-3">
              <span className="text-[17px] font-medium text-white">Lösenord</span>
              <input
                type="password"
                className="input-field max-w-[180px] text-right"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-[#FF453A] text-[13px] font-medium text-center">
              {error}
            </p>
          )}

          <div className="space-y-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Laddar...' : (isLogin ? 'Logga in' : 'Skapa konto')}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="w-full text-[#0A84FF] text-[15px] font-medium py-2"
            >
              {isLogin ? 'Inget konto? Registrera dig här' : 'Har du redan ett konto? Logga in'}
            </button>
          </div>
        </form>

        <p className="text-center text-[#48484A] text-[12px] font-medium uppercase tracking-widest pt-8">
          Säker och privat ekonomihantering
        </p>
      </div>
    </div>
  );
}
