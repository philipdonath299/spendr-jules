'use client';

import React, { useState, useTransition } from 'react';
import Dashboard from '@/components/Dashboard';
import TransactionList from '@/components/TransactionList';
import GoalsPanel from '@/components/GoalsPanel';
import SettingsPanel from '@/components/SettingsPanel';
import TransferModal from '@/components/TransferModal';
import CSVImportModal from '@/components/CSVImportModal';
import AddTransactionModal from '@/components/AddTransactionModal';
import { Transaction, GoalsMap } from '@/lib/types';
import { getTranslation, Language } from '@/lib/i18n';
import { formatCurrency } from '@/lib/format';

interface MainShellProps {
  initialTab: string;
  month: string;
  year: string;
  monthKey: string;
  transactions: Transaction[];
  goalsMap: GoalsMap;
  accountBalances: any[];
  username: string;
  apiKey: string;
  totalSpending: number;
  totalIncome: number;
  netSavings: number;
  categoryTotals: Record<string, number>;
  categories: any[];
  months: { label: string, value: string }[];
  language?: string;
  currency?: string;
}

export default function MainShell({
  initialTab,
  month,
  year,
  monthKey,
  transactions,
  goalsMap,
  accountBalances,
  username,
  apiKey,
  totalSpending,
  totalIncome,
  netSavings,
  categoryTotals,
  categories,
  months,
  language = 'sv',
  currency = 'SEK',
}: MainShellProps) {
  const [currentTab, setCurrentTab] = useState(initialTab);
  const [isPending, startTransition] = useTransition();
  const t = getTranslation(language as Language);

  const handleTabChange = (tab: string) => {
    startTransition(() => {
      setCurrentTab(tab);
      // Update URL without reload to keep state consistent with back button if needed
      window.history.pushState(null, '', `/?tab=${tab}&month=${month}&year=${year}`);
    });
  };

  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard': return t.dashboard;
      case 'transactions': return t.transactions;
      case 'goals': return t.budget;
      case 'settings': return t.settings;
      default: return 'Spendr';
    }
  };

  return (
    <div className="min-h-[100dvh] bg-black pb-[calc(100px+env(safe-area-inset-bottom))]">
      <header className="px-4 pt-[max(env(safe-area-inset-top),3rem)] pb-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-white transition-all duration-200">
            {getPageTitle()}
          </h1>
          <div className="flex items-center gap-2">
            <CSVImportModal language={language} />
            <TransferModal language={language} />
            <AddTransactionModal categories={categories} language={language} />
          </div>
        </div>
        
        <div className="bg-[#1C1C1E] p-1 rounded-xl flex items-center">
          <form className="flex items-center gap-1 w-full" method="GET">
            <select name="month" defaultValue={month} className="bg-transparent text-white text-[13px] font-medium px-3 py-2 outline-none flex-1 appearance-none">
              {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <span className="text-[#38383A]">|</span>
            <select name="year" defaultValue={year} className="bg-transparent text-white text-[13px] font-medium px-3 py-2 outline-none flex-1 appearance-none">
              {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y.toString()}>{y}</option>)}
            </select>
            <input type="hidden" name="tab" value={currentTab} />
            <button type="submit" className="bg-[#38383A] text-white text-[12px] font-semibold px-4 py-2 rounded-lg transition-all active:opacity-70 ml-2">{t.fetch}</button>
          </form>
        </div>
      </header>
      <main className={`px-4 sm:px-8 mt-2 space-y-6 transition-opacity duration-200 ${isPending ? 'opacity-50' : 'opacity-100'}`}>
        {currentTab === 'dashboard' && (
          <Dashboard 
            transactions={transactions} 
            goals={goalsMap} 
            accountBalances={accountBalances}
            currency={currency}
            language={language}
          />
        )}
        {currentTab === 'goals' && (
          <GoalsPanel 
            month={monthKey} 
            totalSpending={totalSpending} 
            totalIncome={totalIncome} 
            netSavings={netSavings} 
            categoryTotals={categoryTotals} 
            initialGoals={goalsMap} 
            categories={categories}
            currency={currency}
            language={language}
          />
        )}
        {currentTab === 'transactions' && (
          <TransactionList transactions={transactions} categories={categories} currency={currency} language={language} />
        )}
        {currentTab === 'settings' && (
          <SettingsPanel 
            apiKey={apiKey} 
            username={username} 
            categories={categories} 
            initialLanguage={language}
            initialCurrency={currency}
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 w-full bg-[#1C1C1E]/95 backdrop-blur-xl border-t border-[#38383A] pb-[max(env(safe-area-inset-bottom),1rem)] pt-2 px-6 flex justify-around items-center z-[100]">
        <button 
          onClick={() => handleTabChange('dashboard')} 
          className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'dashboard' ? 'text-[#0A84FF]' : 'text-[#8E8E93]'}`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M4 13h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zm0 8h6c.55 0 1-.45 1-1v-4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1zm10 0h6c.55 0 1-.45 1-1v-8c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zM13 4v4c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1z"/></svg>
          <span className="text-[10px] font-medium">{t.dashboard}</span>
        </button>
        
        <button 
          onClick={() => handleTabChange('transactions')} 
          className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'transactions' ? 'text-[#0A84FF]' : 'text-[#8E8E93]'}`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>
          <span className="text-[10px] font-medium">{t.transactions}</span>
        </button>
        
        <button 
          onClick={() => handleTabChange('goals')} 
          className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'goals' ? 'text-[#0A84FF]' : 'text-[#8E8E93]'}`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          <span className="text-[10px] font-medium">{t.budget}</span>
        </button>

        <button 
          onClick={() => handleTabChange('settings')} 
          className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'settings' ? 'text-[#0A84FF]' : 'text-[#8E8E93]'}`}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          <span className="text-[10px] font-medium">{t.settings}</span>
        </button>
      </nav>
    </div>
  );
}
