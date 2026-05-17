'use client';

import React, { useState, useEffect } from 'react';
import { Category, Account } from '@/lib/types';
import { formatCurrency } from '@/lib/format';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

interface SettingsPanelProps {
  apiKey: string;
  username: string;
  categories: Category[];
  initialLanguage?: string;
  initialCurrency?: string;
}

export default function SettingsPanel({ 
  apiKey, 
  username, 
  categories: initialCategories,
  initialLanguage = 'sv',
  initialCurrency = 'SEK'
}: SettingsPanelProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [rules, setRules] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [newCat, setNewCat] = useState({ name: '', bg: '#8E8E93' });
  const [newRule, setNewRule] = useState({ keyword: '', category: '' });
  const [newAccount, setNewAccount] = useState({ name: '', balance: '' });
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [editAccountForm, setEditAccountForm] = useState({ name: '', balance: '' });
  const [lang, setLang] = useState(initialLanguage);
  const [curr, setCurr] = useState(initialCurrency);
  const [loadingAccount, setLoadingAccount] = useState(false);
  const router = useRouter();
  const t = getTranslation(lang as Language);

  const updatePreference = async (language: string, currency: string) => {
    await fetch('/api/v1/user/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, currency })
    });
    window.location.reload();
  };

  const fetchAccounts = async () => {
    const res = await fetch('/api/v1/accounts');
    if (res.ok) {
      const data = await res.json();
      setAccounts(data);
    }
  };

  useEffect(() => {
    fetch('/api/v1/rules').then(res => res.json()).then(setRules);
    fetchAccounts();
  }, []);

  const handleLogout = () => {
    document.cookie = 'spendr_session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    window.location.href = '/login';
  };

  const addCategory = async () => {
    if (!newCat.name) return;
    await fetch('/api/v1/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCat.name, icon: '', bg_color: newCat.bg })
    });
    window.location.reload();
  };

  const deleteCategory = async (id: number) => {
    if (!confirm(t.are_you_sure)) return;
    await fetch('/api/v1/categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    window.location.reload();
  };

  const addRule = async () => {
    if (!newRule.keyword || !newRule.category) return;
    await fetch('/api/v1/rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRule)
    });
    fetch('/api/v1/rules').then(res => res.json()).then(setRules);
    setNewRule({ keyword: '', category: '' });
  };

  const deleteRule = async (id: number) => {
    await fetch('/api/v1/rules', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    fetch('/api/v1/rules').then(res => res.json()).then(setRules);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAccount(true);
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
      }
    } finally {
      setLoadingAccount(false);
    }
  };

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    setLoadingAccount(true);
    try {
      const res = await fetch('/api/v1/accounts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: editingAccount.id,
          name: editAccountForm.name, 
          initial_balance: parseFloat(editAccountForm.balance) || 0 
        }),
      });
      if (res.ok) {
        setEditingAccount(null);
        fetchAccounts();
        router.refresh();
      }
    } finally {
      setLoadingAccount(false);
    }
  };

  const handleDeleteAccount = async (id: number) => {
    if (!confirm(t.are_you_sure)) return;
    setLoadingAccount(true);
    try {
      const res = await fetch('/api/v1/accounts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        fetchAccounts();
        router.refresh();
      }
    } finally {
      setLoadingAccount(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-up pb-10">
      {/* Profil / Konto */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.profile}</h2>
        <div className="ios-card divide-y divide-[#38383A]">
          <div className="ios-list-row justify-between">
            <span className="text-[17px]">{t.username}</span>
            <span className="text-[17px] text-[#8E8E93]">{username}</span>
          </div>
        </div>
      </div>

      {/* Konton */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.my_accounts}</h2>
        <div className="ios-card divide-y divide-[#38383A]">
          {accounts.map(acc => (
            <div key={acc.id} className="flex flex-col">
              <button 
                onClick={() => {
                  if (editingAccount?.id === acc.id) {
                    setEditingAccount(null);
                  } else {
                    setEditingAccount(acc);
                    setEditAccountForm({ name: acc.name, balance: acc.initial_balance.toString() });
                  }
                }}
                className="ios-list-row w-full justify-between active:bg-[#2C2C2E] transition-colors text-left"
              >
                <div className="flex flex-col">
                  <span className="text-[17px] text-white">{acc.name}</span>
                  <span className="text-[13px] text-[#8E8E93] tabular">{formatCurrency(acc.current_balance)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className={`w-5 h-5 text-[#8E8E93] transition-transform ${editingAccount?.id === acc.id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                </div>
              </button>
              
              {editingAccount?.id === acc.id && (
                <div className="p-4 space-y-4 bg-[#1C1C1E] border-t border-[#38383A] animate-fade-down">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[12px] text-[#8E8E93] ml-1 uppercase">{t.account_name}</label>
                      <input 
                        type="text" 
                        placeholder={t.account_name} 
                        className="input-field w-full"
                        value={editAccountForm.name}
                        onChange={e => setEditAccountForm({...editAccountForm, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[12px] text-[#8E8E93] ml-1 uppercase">{t.balance} (Start)</label>
                      <input 
                        type="number" 
                        placeholder={t.balance} 
                        className="input-field w-full tabular"
                        value={editAccountForm.balance}
                        onChange={e => setEditAccountForm({...editAccountForm, balance: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={handleUpdateAccount} 
                      disabled={loadingAccount}
                      className="btn-primary w-full py-3 text-[16px]"
                    >
                      {loadingAccount ? t.saving : t.save}
                    </button>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setEditingAccount(null)} 
                        className="flex-1 py-2 text-[15px] bg-[#38383A] text-white rounded-lg font-medium"
                      >
                        {t.cancel}
                      </button>
                      <button 
                        onClick={() => handleDeleteAccount(acc.id)} 
                        className="flex-1 py-2 text-[15px] bg-[#FF453A]/10 text-[#FF453A] rounded-lg font-medium"
                      >
                        {t.delete}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {!showAddAccount ? (
            <button 
              onClick={() => setShowAddAccount(true)}
              className="ios-list-row w-full justify-center text-[#0A84FF] font-medium py-4"
            >
              + {t.add_account}
            </button>
          ) : (
            <div className="p-4 space-y-4 bg-[#1C1C1E] animate-fade-down">
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[12px] text-[#8E8E93] ml-1 uppercase">{t.account_name}</label>
                  <input 
                    type="text" 
                    placeholder={t.account_name} 
                    className="input-field w-full"
                    value={newAccount.name}
                    onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] text-[#8E8E93] ml-1 uppercase">{t.balance}</label>
                  <input 
                    type="number" 
                    placeholder="0" 
                    className="input-field w-full tabular"
                    value={newAccount.balance}
                    onChange={e => setNewAccount({...newAccount, balance: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleSaveAccount} 
                  disabled={loadingAccount || !newAccount.name}
                  className="btn-primary flex-1 py-3 text-[16px]"
                >
                  {loadingAccount ? t.saving : t.add}
                </button>
                <button 
                  onClick={() => setShowAddAccount(false)} 
                  className="px-4 py-3 bg-[#38383A] text-white rounded-xl font-medium"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Kategorier */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.my_categories}</h2>
        <div className="ios-card divide-y divide-[#38383A]">
          {categories.map(cat => (
            <div key={cat.id} className="ios-list-row justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[17px]">{cat.name}</span>
              </div>
              <button onClick={() => deleteCategory(cat.id)} className="text-[#FF453A] text-[15px]">{t.delete}</button>
            </div>
          ))}
          <div className="p-4 space-y-3 bg-black/20">
            <input 
              type="text" 
              placeholder={t.category_name} 
              className="input-field w-full"
              value={newCat.name}
              onChange={e => setNewCat({...newCat, name: e.target.value})}
            />
            <button onClick={addCategory} className="btn-primary py-2 text-[15px]">{t.add_category}</button>
          </div>
        </div>
      </div>

      {/* Auto-kategorisering */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.auto_sorting}</h2>
        <div className="ios-card divide-y divide-[#38383A]">
          {rules.map(rule => (
            <div key={rule.id} className="ios-list-row justify-between">
              <div className="flex flex-col">
                <span className="text-[15px] font-medium">"{rule.keyword}"</span>
                <span className="text-[12px] text-[#8E8E93]">➜ {rule.category_name}</span>
              </div>
              <button onClick={() => deleteRule(rule.id)} className="text-[#FF453A] text-[13px]">{t.delete}</button>
            </div>
          ))}
          <div className="p-4 space-y-3 bg-black/20">
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder={t.keyword} 
                className="input-field flex-1"
                value={newRule.keyword}
                onChange={e => setNewRule({...newRule, keyword: e.target.value})}
              />
              <select 
                className="input-field flex-1"
                value={newRule.category}
                onChange={e => setNewRule({...newRule, category: e.target.value})}
              >
                <option value="">{t.categories}</option>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <button onClick={addRule} className="w-full py-2 bg-[#38383A] text-white rounded-lg text-[15px] font-medium">{t.save_rule}</button>
          </div>
        </div>
      </div>

      {/* Systeminställningar */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.app_settings}</h2>
        <div className="ios-card divide-y divide-[#38383A]">
          <div className="ios-list-row justify-between">
            <span className="text-[17px]">{t.language}</span>
            <select 
              className="bg-transparent text-[#0A84FF] outline-none text-right"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                updatePreference(e.target.value, curr);
              }}
            >
              <option value="sv">Svenska</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className="ios-list-row justify-between">
            <span className="text-[17px]">{t.currency}</span>
            <select 
              className="bg-transparent text-[#0A84FF] outline-none text-right"
              value={curr}
              onChange={(e) => {
                setCurr(e.target.value);
                updatePreference(lang, e.target.value);
              }}
            >
              <option value="SEK">SEK (kr)</option>
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div className="ios-list-row flex-col items-start gap-3 py-4">
            <span className="text-[17px]">{t.api_key}</span>
            <div className="w-full bg-black/40 p-3 rounded-xl border border-[#38383A] flex flex-col gap-2">
              <code className="text-[12px] text-[#0A84FF] font-mono break-all">{apiKey}</code>
              <button onClick={() => {navigator.clipboard.writeText(apiKey); alert(t.copied);}} className="w-full py-2 bg-[#2C2C2E] text-[#0A84FF] rounded-lg text-[13px]">{t.copy}</button>
            </div>
          </div>
          <button 
            onClick={() => window.location.href = '/api/v1/export'}
            className="ios-list-row w-full justify-between active:bg-[#2C2C2E] transition-colors"
          >
            <span className="text-[17px]">{t.export_csv}</span>
            <svg className="w-5 h-5 text-[#8E8E93]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
        </div>
      </div>

      <div className="pt-4">
        <div className="ios-card">
          <button onClick={handleLogout} className="ios-list-row w-full justify-center text-[#FF453A] font-semibold text-[17px]">{t.logout}</button>
        </div>
      </div>
    </div>
  );
}

