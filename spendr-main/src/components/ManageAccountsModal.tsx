'use client';

import React, { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/format';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

interface Account {
  id: number;
  name: string;
  initial_balance: number;
  current_balance: number;
}

export default function ManageAccountsModal({ language = 'sv', currency = 'SEK' }: { language?: string, currency?: string }) {
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [newAccount, setNewAccount] = useState({ name: '', balance: '' });
  const router = useRouter();
  const t = getTranslation(language as Language);
  const locale = language === 'sv' ? 'sv-SE' : 'en-US';

  const fetchAccounts = async () => {
    const res = await fetch('/api/v1/accounts');
    if (res.ok) {
      const data = await res.json();
      setAccounts(data);
    }
  };

  useEffect(() => {
    if (open) fetchAccounts();
  }, [open]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/v1/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newAccount.name, 
          initial_balance: parseFloat(newAccount.balance) || 0 
        }),
      });
      if (res.ok) {
        setNewAccount({ name: '', balance: '' });
        fetchAccounts();
        router.refresh();
      } else {
        alert(t.error_saving);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-10 h-10 rounded-full bg-[#2C2C2E] text-[#0A84FF] flex items-center justify-center shadow-sm active:scale-90 transition-transform"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-0 sm:p-4">
          <div className="absolute inset-0 z-0" onClick={() => setOpen(false)} />
          
          <div className="relative z-10 bg-[#1C1C1E] w-full max-w-md sm:rounded-2xl rounded-t-[20px] shadow-2xl overflow-hidden animate-fade-up flex flex-col max-h-[92dvh] sm:max-h-[85dvh]">
            
            {/* Drag Handle */}
            <div className="w-10 h-1.5 bg-[#48484A] rounded-full mx-auto mt-2 mb-1" />

            {/* Header */}
            <div className="px-4 py-2 flex justify-between items-center border-b border-[#38383A] shrink-0 bg-[#1C1C1E]">
              <button onClick={() => setOpen(false)} className="text-[#0A84FF] text-[17px]">{t.cancel}</button>
              <h2 className="text-[17px] font-semibold text-white">{t.manage_accounts}</h2>
              <div className="w-[60px]"></div> {/* Spacer for center alignment */}
            </div>

            <div className="p-4 space-y-6 flex-1 overflow-y-auto no-scrollbar pb-[calc(4rem+env(safe-area-inset-bottom))] bg-black">
              
              {/* Befintliga Konton */}
              {accounts.length > 0 && (
                <div>
                  <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.existing_accounts}</h2>
                  <div className="ios-card">
                    {accounts.map(acc => (
                      <div key={acc.id} className="ios-list-row justify-between">
                        <span className="text-[17px] text-[#EBEBF5]">{acc.name}</span>
                        <div className="flex flex-col items-end">
                          <span className="text-[17px] font-semibold text-white tabular">{formatCurrency(acc.current_balance, currency, locale)}</span>
                          <span className="text-[11px] text-[#8E8E93]">{t.start_with_colon}{formatCurrency(acc.initial_balance, currency, locale)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lägg till konto */}
              <form onSubmit={handleSave} className="space-y-6">
                <div>
                  <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.new_account}</h2>
                  <div className="ios-card">
                    <div className="ios-list-row justify-between">
                      <span className="text-[17px] text-[#EBEBF5]">{t.account_name}</span>
                      <input
                        placeholder="Konto..."
                        className="input-field"
                        value={newAccount.name}
                        onChange={e => setNewAccount({ ...newAccount, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="ios-list-row justify-between">
                      <span className="text-[17px] text-[#EBEBF5]">{t.balance}</span>
                      <input
                        type="number"
                        placeholder="0,00 kr"
                        className="input-field tabular"
                        value={newAccount.balance}
                        onChange={e => setNewAccount({ ...newAccount, balance: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
                

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? t.saving : t.save_account}
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
