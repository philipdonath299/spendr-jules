'use client';

import React, { useState, useEffect } from 'react';
import { Category } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

export default function AddTransactionModal({ categories, language = 'sv' }: { categories: Category[], language?: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [error, setError] = useState('');
  const router = useRouter();
  const t = getTranslation(language as Language);

  const [form, setForm] = useState({
    date: '',
    description: '',
    category: categories[0]?.name || 'Övrigt',
    amount: '',
    flowType: 'expense',
    expenseType: 'variable',
    frequency: 'one-time',
    account_name: '',
  });

  useEffect(() => {
    if (categories.length > 0 && !form.category) {
      setForm(f => ({ ...f, category: categories[0].name }));
    }
  }, [categories]);

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      setForm(f => ({ ...f, date: f.date || today }));
      
      fetch('/api/v1/accounts')
        .then(res => res.json())
        .then(data => {
          setAccounts(data);
          if (data.length > 0 && !form.account_name) {
            setForm(f => ({ ...f, account_name: data[0].name }));
          }
        });
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: form.date,
          description: form.description,
          category: form.category,
          amount: parseFloat(form.amount),
          flowType: form.flowType,
          expenseType: form.flowType === 'expense' ? form.expenseType : undefined,
          frequency: form.frequency,
          account_name: form.account_name,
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
        setError(err.error || t.error_saving);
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
        className="w-10 h-10 rounded-full bg-[#0A84FF] text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-0 sm:p-4">
          <div className="absolute inset-0 z-0" onClick={() => setOpen(false)} />
          
          <div className="relative z-10 bg-[#1C1C1E] w-full max-w-lg sm:rounded-2xl rounded-t-[20px] shadow-2xl overflow-hidden animate-fade-up flex flex-col max-h-[92dvh] sm:max-h-[85dvh]">
            
            {/* Drag Handle */}
            <div className="w-10 h-1.5 bg-[#48484A] rounded-full mx-auto mt-2 mb-1" />

            {/* Header */}
            <div className="px-4 py-2 flex justify-between items-center border-b border-[#38383A] shrink-0 bg-[#1C1C1E]">
              <button onClick={() => setOpen(false)} className="text-[#0A84FF] text-[17px]">{t.cancel}</button>
              <h2 className="text-[17px] font-semibold text-white">{t.add_transaction}</h2>
              <button 
                onClick={(e: any) => handleSubmit(e)} 
                disabled={loading} 
                className="text-[#0A84FF] text-[17px] font-semibold disabled:opacity-50"
              >
                {t.add}
              </button>
            </div>

            {success ? (
              <div className="p-20 text-center flex-1">
                <div className="w-20 h-20 bg-[#30D158] rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
                </div>
                <p className="text-[20px] font-semibold text-white">{t.added}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-4 space-y-6 flex-1 overflow-y-auto no-scrollbar pb-[calc(4rem+env(safe-area-inset-bottom))] bg-black">
                
                {/* Belopp & Beskrivning */}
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
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.description}</span>
                    <input
                      type="text"
                      placeholder="ICA, Lön..."
                      className="input-field"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Detaljer */}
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
                    <span className="text-[17px] text-[#EBEBF5]">{t.account}</span>
                    <select
                      className="input-field"
                      value={form.account_name}
                      onChange={(e) => setForm({ ...form, account_name: e.target.value })}
                    >
                      {accounts.length === 0 && <option value="Huvudkonto">Huvudkonto</option>}
                      {accounts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                    </select>
                  </div>
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.type}</span>
                    <select
                      className="input-field"
                      value={form.flowType}
                      onChange={(e) => setForm({ ...form, flowType: e.target.value as any })}
                    >
                      <option value="expense">{t.expense}</option>
                      <option value="income">{t.income}</option>
                    </select>
                  </div>
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.categories}</span>
                    <select
                      className="input-field"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {form.flowType === 'expense' && (
                    <div className="ios-list-row justify-between">
                      <span className="text-[17px] text-[#EBEBF5]">{t.expense_type}</span>
                      <select
                        className="input-field"
                        value={form.expenseType}
                        onChange={(e) => setForm({ ...form, expenseType: e.target.value })}
                      >
                        <option value="variable">{t.variable}</option>
                        <option value="fixed">{t.fixed}</option>
                      </select>
                    </div>
                  )}
                  <div className="ios-list-row justify-between">
                    <span className="text-[17px] text-[#EBEBF5]">{t.repetition}</span>
                    <select
                      className="input-field"
                      value={form.frequency}
                      onChange={(e) => {
                        const freq = e.target.value;
                        setForm({ 
                          ...form, 
                          frequency: freq,
                          expenseType: freq !== 'one-time' ? 'fixed' : form.expenseType 
                        });
                      }}
                    >
                      <option value="one-time">{t.one_time}</option>
                      <option value="weekly">{t.weekly}</option>
                      <option value="bi-weekly">{t.bi_weekly}</option>
                      <option value="monthly">{t.monthly}</option>
                      <option value="yearly">{t.yearly}</option>
                    </select>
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
