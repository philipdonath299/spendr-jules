'use client';

import React, { useState } from 'react';
import { Transaction, Category } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/format';
import { getTranslation, Language } from '@/lib/i18n';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  currency?: string;
  language?: string;
}

export default function TransactionList({ transactions, categories, currency = 'SEK', language = 'sv' }: TransactionListProps) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const router = useRouter();
  const t = getTranslation(language as Language);

  const locale = language === 'sv' ? 'sv-SE' : 'en-US';
  const format = (amt: number) => formatCurrency(amt, currency, locale);

  const filtered = transactions
    .filter(tItem => filter === 'All' || tItem.category === filter)
    .filter(tItem => {
      const s = search.toLowerCase();
      return tItem.description.toLowerCase().includes(s) || 
             tItem.category.toLowerCase().includes(s) || 
             tItem.amount.toString().includes(s);
    });

  // Deduplicate transfers for the list view
  const displayedTransactions = filtered.filter((tItem, idx, self) => {
    if (tItem.category === 'Transfer') {
      const firstIndex = self.findIndex(item => 
        item.category === 'Transfer' && 
        item.description === tItem.description && 
        item.date === tItem.date && 
        item.amount === tItem.amount
      );
      return idx === firstIndex;
    }
    return true;
  });

  const handleDelete = async (id: number) => {
    if (!confirm(t.delete_transaction_confirm)) return;
    setDeletingId(id);
    try {
      await fetch(`/api/v1/transactions/${id}`, { method: 'DELETE' });
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Sök och Filter */}
      <div className="ios-card flex flex-col p-2 gap-2">
        <div className="flex bg-[#2C2C2E] rounded-[10px] px-3 py-2 items-center gap-2">
          <span className="text-[#8E8E93] text-[15px]"></span>
          <input
            type="text"
            placeholder={t.search}
            className="bg-transparent border-none outline-none text-[17px] text-white w-full placeholder-[#8E8E93]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-[#2C2C2E] rounded-[10px] px-3 py-2 items-center justify-between">
          <span className="text-[17px] text-[#EBEBF5]">{t.filter}</span>
          <select
            className="input-field max-w-[150px] !text-[#0A84FF]"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">{t.all_categories}</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
            <option value="Transfer">{t.transfer}</option>
          </select>
        </div>
      </div>

      {/* Lista */}
      <div className="ios-card">
        {displayedTransactions.length === 0 && (
          <div className="p-6 text-center text-[#8E8E93] text-[15px]">{t.no_transactions}</div>
        )}
        {displayedTransactions.map((tItem) => {
          const categoryObj = categories.find(c => c.name === tItem.category);
          const iconInfo = tItem.category === 'Transfer' 
            ? { icon: '', bg: '#5856D6' }
            : categoryObj 
              ? { icon: categoryObj.icon, bg: categoryObj.bg_color }
              : { icon: '', bg: '#8E8E93' };
          
          return (
            <div key={tItem.id} className="ios-list-row justify-between relative group">
              <div className="flex items-center gap-4">
                <div 
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[20px]"
                  style={{ backgroundColor: iconInfo.bg }}
                >
                  {iconInfo.icon}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-[17px] font-medium text-white">{tItem.description}</span>
                    {new Date(tItem.date) > new Date() && (
                      <span className="text-[10px] bg-[#38383A] text-[#8E8E93] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">{t.upcoming}</span>
                    )}
                  </div>
                  <span className="text-[13px] text-[#8E8E93]">
                    {tItem.category === 'Transfer' ? '' : `${tItem.account_name} • `}{new Date(tItem.date).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className={`flex items-center gap-4 ${new Date(tItem.date) > new Date() ? 'opacity-60' : ''}`}>
                <span className={`text-[17px] font-medium tabular ${tItem.category === 'Transfer' ? 'text-[#8E8E93]' : tItem.flow_type === 'income' ? 'text-[#30D158]' : 'text-white'}`}>
                  {tItem.category === 'Transfer' ? '' : tItem.flow_type === 'income' ? '+' : '-'}{format(Number(tItem.amount))}
                </span>
                
                {/* Swipe-to-delete simulation for desktop/mobile */}
                <button
                  onClick={() => handleDelete(tItem.id)}
                  disabled={deletingId === tItem.id}
                  className="text-[#FF453A] font-medium text-[13px] bg-[rgba(255,69,58,0.1)] px-3 py-1.5 rounded-full active:opacity-50 transition-opacity"
                >
                  {t.delete}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
