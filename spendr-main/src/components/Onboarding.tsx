'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('sv');
  const [currency, setCurrency] = useState('SEK');
  const [accountName, setAccountName] = useState('');
  const [balance, setBalance] = useState('');
  const router = useRouter();
  const t = getTranslation(language as Language);

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await fetch('/api/v1/user/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, currency }),
      });
      setStep(3);
    } catch (e) {
      alert(t.error_saving);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async () => {
    if (!accountName) return;
    setLoading(true);
    try {
      await fetch('/api/v1/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: accountName, initial_balance: parseFloat(balance) || 0 }),
      });
      setStep(4);
    } catch (e) {
      alert(t.error_saving);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-8 animate-fade-up">
        
        {step === 1 && (
          <>
            <div className="w-20 h-20 bg-[#0A84FF] rounded-[22%] flex items-center justify-center mx-auto shadow-2xl shadow-[#0A84FF]/20">
              <span className="text-4xl font-bold text-white italic">S</span>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-white transition-all">{t.welcome_to_spendr}</h1>
              <p className="text-[#8E8E93] text-[17px]">{t.journey_begins}</p>
            </div>
            <button 
              onClick={() => setStep(2)}
              className="btn-primary"
            >
              {t.get_started}
            </button>
          </>
        )}

        {step === 2 && (
          <div className="space-y-6 text-left">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-bold text-white">{t.choose_lang_curr}</h2>
              <p className="text-[#8E8E93] text-[15px]">{t.how_display_spendr}</p>
            </div>

            <div className="ios-card bg-[#1C1C1E]">
              <div className="ios-list-row justify-between">
                <span className="text-[17px]">{t.language}</span>
                <select 
                  className="bg-transparent text-[#0A84FF] outline-none text-right font-medium"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="sv">Svenska</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div className="ios-list-row justify-between">
                <span className="text-[17px]">{t.currency}</span>
                <select 
                  className="bg-transparent text-[#0A84FF] outline-none text-right font-medium"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="SEK">SEK (kr)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleSavePreferences}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? t.saving : t.next}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-left">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-bold text-white">{t.first_account}</h2>
              <p className="text-[#8E8E93] text-[15px]">{t.which_account_track}</p>
            </div>
            
            <div className="ios-card bg-[#1C1C1E]">
              <div className="ios-list-row justify-between">
                <span className="text-[17px]">{t.account_name}</span>
                <input 
                  type="text" 
                  placeholder={t.account_name} 
                  className="input-field"
                  value={accountName}
                  onChange={e => setAccountName(e.target.value)}
                />
              </div>
              <div className="ios-list-row justify-between">
                <span className="text-[17px]">{t.current_balance}</span>
                <input 
                  type="number" 
                  placeholder="0 kr" 
                  className="input-field tabular"
                  value={balance}
                  onChange={e => setBalance(e.target.value)}
                />
              </div>
            </div>

            <button 
              onClick={handleCreateAccount}
              disabled={loading || !accountName}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? t.saving : t.next}
            </button>
          </div>
        )}

        {step === 4 && (
          <>
            <div className="w-20 h-20 bg-[#30D158] rounded-full flex items-center justify-center mx-auto">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">{t.all_set}</h2>
              <p className="text-[#8E8E93] text-[17px]">{t.config_done}</p>
            </div>
            <button 
              onClick={() => {
                router.refresh();
                window.location.reload();
              }}
              className="btn-primary"
            >
              {t.go_to_overview}
            </button>
          </>
        )}

      </div>
    </div>
  );
}
