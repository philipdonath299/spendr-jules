'use client';

import React, { useState } from 'react';
import { GoalsMap, Category } from '@/lib/types';
import { formatCurrency } from '@/lib/format';
import { getTranslation, Language } from '@/lib/i18n';

interface GoalsPanelProps {
  month: string;
  totalSpending: number;
  totalIncome: number;
  netSavings: number;
  categoryTotals: Record<string, number>;
  initialGoals: GoalsMap;
  categories: Category[];
  currency?: string;
  language?: string;
}

export default function GoalsPanel({
  month,
  totalSpending,
  totalIncome,
  categoryTotals,
  initialGoals,
  categories,
  currency = 'SEK',
  language = 'sv'
}: GoalsPanelProps) {
  const [goals, setGoals] = useState<GoalsMap>(initialGoals);
  const [loading, setLoading] = useState(false);
  const t = getTranslation(language as Language);

  const locale = language === 'sv' ? 'sv-SE' : 'en-US';
  const format = (amt: number) => formatCurrency(amt, currency, locale);

  const handleSave = async (type: keyof GoalsMap, amount: number) => {
    setLoading(true);
    try {
      await fetch('/api/v1/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, type, amount }),
      });
      setGoals(prev => ({ ...prev, [type]: amount }));
    } catch (e) {
      alert('Kunde inte spara mål');
    } finally {
      setLoading(false);
    }
  };

  const GoalItem = ({ label, type, actual, colorClass }: { label: string; type: keyof GoalsMap; actual: number; colorClass: string }) => {
    const goal = goals[type] || 0;
    const pct = goal > 0 ? Math.min((actual / goal) * 100, 100) : 0;
    const isOver = type === 'spending' && actual > goal && goal > 0;

    return (
      <div className="ios-card mb-6">
        <div className="p-4 border-b border-[#38383A]">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[17px] font-medium">{label}</span>
            <span className="text-[15px] text-[#8E8E93] tabular">
              {format(actual)} <span className="text-[#48484A]">/ {format(goal)}</span>
            </span>
          </div>
          
          <div className="w-full h-2 bg-[#2C2C2E] rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${isOver ? 'bg-[#FF453A]' : colorClass}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        
        <div className="ios-list-row justify-between">
          <span className="text-[15px] text-[#EBEBF5]">{t.goal_amount}</span>
          <input
            type="number"
            placeholder="0"
            className="input-field max-w-[120px]"
            defaultValue={goal || ''}
            onBlur={(e) => handleSave(type, parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>
    );
  };

  const totalBudgeted = Object.entries(goals)
    .filter(([key]) => key !== 'income' && key !== 'spending') // Include 'savings' and all categories
    .reduce((acc, [_, amt]) => acc + amt, 0);
  
  const readyToAssign = totalIncome - totalBudgeted;

  return (
    <div className="space-y-6 animate-fade-up">
      
      {/* Zero-Based Budget Header */}
      <div className={`ios-card p-6 flex flex-col gap-4 ${readyToAssign === 0 ? 'bg-[#30D158]/10 border border-[#30D158]/20' : readyToAssign < 0 ? 'bg-[#FF453A]/10 border border-[#FF453A]/20' : 'bg-[#0A84FF]/10 border border-[#0A84FF]/20'}`}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">{t.ready_to_assign}</h3>
            <p className={`text-3xl font-bold ${readyToAssign === 0 ? 'text-[#30D158]' : readyToAssign < 0 ? 'text-[#FF453A]' : 'text-[#0A84FF]'}`}>
              {format(readyToAssign)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[13px] text-[#8E8E93]">{t.income}: {format(totalIncome)}</p>
            <p className="text-[13px] text-[#8E8E93]">{t.budgeted}: {format(totalBudgeted)}</p>
          </div>
        </div>
        {readyToAssign === 0 && (
          <p className="text-[13px] text-[#30D158] font-medium text-center bg-[#30D158]/10 py-1 rounded-full">
            {t.every_penny_has_a_job}
          </p>
        )}
      </div>
      

      {/* Huvudmål */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.main_goals}</h2>
        <GoalItem label={t.total_spending_limit} type="spending" actual={totalSpending} colorClass="bg-[#0A84FF]" />
        <GoalItem label={t.savings} type="savings" actual={Math.max(totalIncome - totalSpending, 0)} colorClass="bg-[#30D158]" />
      </div>

      {/* Kategorimål (Envelopes) */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.category_budgets}</h2>
        <div className="ios-card">
          {categories.filter(c => c.name !== 'Inkomst').map((cat) => {
            const actual = categoryTotals[cat.name] || 0;
            const catKey = cat.name;
            const goal = goals[catKey] || 0;
            const remaining = goal - actual;
            const pct = goal > 0 ? Math.min((actual / goal) * 100, 100) : 0;
            const isOver = actual > goal && goal > 0;

            return (
              <div key={cat.id} className="ios-list-row flex-col items-stretch gap-3 py-4 border-b border-[#38383A] last:border-0">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[17px] font-medium">{cat.name}</span>
                    <span className={`text-[13px] ${isOver ? 'text-[#FF453A]' : 'text-[#8E8E93]'}`}>
                      {isOver ? t.overspent_with_colon : t.left_with_colon}
                      <span className="font-semibold tabular">{format(Math.abs(remaining))}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                      <span className="text-[11px] text-[#48484A] uppercase font-bold">{t.goal_amount}</span>
                      <input
                        type="number"
                        placeholder="0"
                        className="bg-[#2C2C2E] text-white px-2 py-1 rounded-md text-right text-[15px] w-24 outline-none focus:bg-[#38383A] transition-colors"
                        defaultValue={goal || ''}
                        onBlur={(e) => handleSave(catKey, parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </div>
                <div className="h-2 bg-[#2C2C2E] rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${isOver ? 'bg-[#FF453A]' : 'bg-[#0A84FF]'}`} 
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
