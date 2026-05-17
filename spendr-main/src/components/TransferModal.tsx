'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

export default function TransferModal({ language = 'sv' }: { language?: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [error, setError] = useState('');
  const router = useRouter();
  const t = getTranslation(language as Language);

  const [form, setForm] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
    date: '',
    description: '',
  });

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      setForm(f => ({ ...f, date: f.date || today }));

      fetch('/api/v1/accounts')
        .then(res => res.json())
        .then(data => {
          setAccounts(data);
          if (data.length >= 2) {
            setForm(f => ({ 
              ...f, 
              fromAccount: f.fromAccount || data[0].name,
              toAccount: f.toAccount || data[1].name 
            }));
          } else if (data.length === 1) {
            setForm(f => ({ ...f, fromAccount: f.fromAccount || data[0].name }));
          }
        });
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.fromAccount === form.toAccount) {
      setError(t.select_different_accounts);
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/transfers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromAccount: form.fromAccount,
          toAccount: form.toAccount,
          amount: parseFloat(form.amount),
          date: form.date,
          description: form.description,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setOpen(false);
          setSuccess(false);
          router.refresh();
        }, 1200);
      } else {
        const err = await res.json();
        setError(err.error || t.error_transfer);
      }
    } catch {
      setError(t.network_error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-10 h-10 rounded-full bg-[#5856D6] text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform"
        title={t.transfer}
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-0 sm:p-4">
          <div className="absolute inset-0 z-0" onClick={() => setOpen(false)} />
          
          <div className="relative z-10 bg-[#1C1C1E] w-full max-w-lg sm:rounded-2xl rounded-t-[20px] shadow-2xl overflow-hidden animate-fade-up flex flex-col max-h-[92dvh] sm:max-h-[85dvh]">
            <div className="w-10 h-1.5 bg-[#48484A] rounded-full mx-auto mt-2 mb-1" />

            <div className="px-4 py-2 flex justify-between items-center border-b border-[#38383A] shrink-0 bg-[#1C1C1E]">
              <button onClick={() => setOpen(false)} className="text-[#0A84FF] text-[17px]">{t.cancel}</button>
              <h2 className="text-[17px] font-semibold text-white">{t.transfer}</h2>
              <button 
                onClick={(e: any) => handleSubmit(e)} 
                disabled={loading || accounts.length < 2} 
                className="text-[#0A84FF] text-[17px] font-semibold disabled:opacity-50"
              >
                {t.move}
              </button>
            </div>

            {success ? (
              <div className="p-20 text-center flex-1">
                <div className="w-20 h-20 bg-[#30D158] rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
                </div>
                <p className="text-[20px] font-semibold text-white">{t.done}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-4 space-y-6 flex-1 overflow-y-auto no-scrollbar pb-[calc(4rem+env(safe-area-inset-bottom))] bg-black">
                
                {accounts.length < 2 && (
                  <div className="bg-[#FF453A]/10 p-4 rounded-xl text-[#FF453A] text-[15px] mb-4">
                    {t.need_two_accounts}
                  </div>
                )}

                <div className="ios-card">
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.amount}</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00 kr"
                      className="input-field tabular"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ios-card">
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.from_account}</span>
                    <select
                      className="input-field"
                      value={form.fromAccount}
                      onChange={(e) => setForm({ ...form, fromAccount: e.target.value })}
                    >
                      {accounts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                    </select>
                  </div>
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.to_account}</span>
                    <select
                      className="input-field"
                      value={form.toAccount}
                      onChange={(e) => setForm({ ...form, toAccount: e.target.value })}
                    >
                      {accounts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ios-card">
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.date}</span>
                    <input
                      type="date"
                      className="input-field tabular"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.note}</span>
                    <input
                      type="text"
                      placeholder={t.optional}
                      className="input-field"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                </div>

                {error && <p className="text-[#FF453A] text-[13px] text-center mt-2">{error}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
