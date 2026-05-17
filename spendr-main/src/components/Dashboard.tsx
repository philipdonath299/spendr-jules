'use client';

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie,
} from 'recharts';
import { Transaction, GoalsMap } from '@/lib/types';
import RecurringList from '@/components/RecurringList';
import { formatCurrency, formatPercent } from '@/lib/format';
import { getTranslation, Language } from '@/lib/i18n';

interface DashboardProps {
  transactions: Transaction[];
  goals: GoalsMap;
  accountBalances: { account_name: string; balance: number }[];
  currency?: string;
  language?: string;
}

const COLORS = ['#0A84FF', '#FF453A', '#30D158', '#FF9F0A', '#BF5AF2', '#32ADE6'];

export default function Dashboard({ 
  transactions, 
  goals, 
  accountBalances,
  currency = 'SEK',
  language = 'sv'
}: DashboardProps) {
  const t = getTranslation(language as Language);
  const totalSpending = transactions
    .filter(t => t.flow_type === 'expense' && t.category !== 'Transfer')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const totalIncome = transactions
    .filter(t => t.flow_type === 'income' && t.category !== 'Transfer')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const netSavings = totalIncome - totalSpending;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) : 0;

  const locale = language === 'sv' ? 'sv-SE' : 'en-US';
  const format = (amt: number) => formatCurrency(amt, currency, locale);
  const formatP = (val: number) => formatPercent(val, locale);

  const categoryData = transactions
    .filter(t => t.flow_type === 'expense' && t.category !== 'Transfer')
    .reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {});

  const chartData = Object.keys(categoryData).map(key => ({
    name: key,
    value: categoryData[key],
  }));

  const fixedSpend = transactions
    .filter(t => t.flow_type === 'expense' && t.expense_type === 'fixed' && t.category !== 'Transfer')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const totalBalance = accountBalances.reduce((acc, b) => acc + Number(b.balance), 0);

  const spendingGoal = goals.spending || 0;
  const savingsGoal = goals.savings || 0;
  const spendableFromSavings = Math.max(totalIncome - savingsGoal, 0);
  const effectiveBudget = (spendingGoal > 0 && spendableFromSavings > 0) 
    ? Math.min(spendingGoal, spendableFromSavings) 
    : (spendingGoal || spendableFromSavings || 0);

  const remainingBudget = effectiveBudget - totalSpending;
  const isOverBudget = effectiveBudget > 0 && totalSpending > effectiveBudget;

  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(lastDay - now.getDate() + 1, 1);
  const dailyBudget = Math.max(remainingBudget / daysLeft, 0);

  const overspentCategories = Object.entries(categoryData)
    .filter(([cat, actual]) => {
      const catKey = cat.toLowerCase();
      const goal = goals[catKey] || 0;
      return goal > 0 && actual > goal;
    });

  return (
    <div className="space-y-6 animate-fade-up">
      
      {/* Varningar vid överspending */}
      {overspentCategories.length > 0 && (
        <div className="ios-card bg-[#FF453A]/10 border border-[#FF453A]/20 p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#FF453A]">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="text-[15px] font-bold uppercase tracking-wide">{t.warning_budget_exceeded}</span>
          </div>
          <div className="space-y-1">
            {overspentCategories.map(([cat, actual]) => (
              <div key={cat} className="flex justify-between text-[15px]">
                <span className="text-white/80">{cat}</span>
                <span className="text-[#FF453A] font-semibold">+{format(actual - (goals[cat.toLowerCase()] || 0))}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Likviditet & Saldo */}
      <div className="animate-fade-up">
        <div className="ios-card bg-gradient-to-br from-[#1C1C1E] to-[#2C2C2E] p-6 border-b border-[#38383A]">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-1">{t.total_liquidity}</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-white tabular">
              {format(totalBalance)}
            </span>
          </div>
          
          <div className="mt-6 space-y-3">
            {accountBalances.map((acc) => (
              <div key={acc.account_name} className="flex justify-between items-center text-[15px]">
                <span className="text-[#EBEBF5]">{acc.account_name}</span>
                <span className="text-white font-medium tabular">{format(Number(acc.balance))}</span>
              </div>
            ))}
            {accountBalances.length === 0 && (
              <span className="text-[15px] text-[#8E8E93] italic">{t.no_accounts_configured}</span>
            )}
          </div>
        </div>
      </div>

      {/* Budget & Kvar att spendera */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.monthly_budget}</h2>
        <div className="ios-card">
          <div className="ios-list-row flex-col items-start gap-1 py-4">
            <span className="text-[15px] font-medium text-[#8E8E93]">
              {isOverBudget ? t.overspent : t.remaining_to_spend}
            </span>
            <span className={`text-[34px] font-bold tracking-tight tabular ${isOverBudget ? 'text-[#FF453A]' : 'text-white'}`}>
              {format(Math.abs(remainingBudget))}
            </span>
            
            {!isOverBudget && effectiveBudget > 0 && (
              <div className="w-full mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 bg-[#2C2C2E] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0A84FF] rounded-full" style={{ width: `${(totalSpending/effectiveBudget)*100}%` }} />
                </div>
                <span className="text-[13px] text-[#8E8E93] tabular">{daysLeft} {t.days_left}</span>
              </div>
            )}
          </div>
          
          <div className="ios-list-row justify-between">
            <span className="text-[15px] text-[#EBEBF5]">{t.daily_budget}</span>
            <span className="text-[15px] font-medium text-white tabular">{format(dailyBudget)}</span>
          </div>
          <div className="ios-list-row justify-between">
            <span className="text-[15px] text-[#EBEBF5]">{t.spent_so_far}</span>
            <span className="text-[15px] font-medium text-white tabular">{format(totalSpending)}</span>
          </div>
        </div>
      </div>

      <RecurringList transactions={transactions} language={language} currency={currency} />

      {/* Sammanfattning */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.summary}</h2>
        <div className="ios-card">
          <div className="ios-list-row justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-[#30D158] flex items-center justify-center text-white text-[12px]"></div>
              <span className="text-[17px]">{t.incomes}</span>
            </div>
            <span className="text-[17px] font-semibold text-[#30D158] tabular">{format(totalIncome)}</span>
          </div>
          <div className="ios-list-row justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-[#FF453A] flex items-center justify-center text-white text-[12px]"></div>
              <span className="text-[17px]">{t.expenses}</span>
            </div>
            <span className="text-[17px] font-semibold text-white tabular">{format(totalSpending)}</span>
          </div>
          <div className="ios-list-row justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-[#0A84FF] flex items-center justify-center text-white text-[12px]"></div>
              <span className="text-[17px]">{t.savings}</span>
            </div>
            <span className={`text-[17px] font-semibold tabular ${netSavings >= 0 ? 'text-[#30D158]' : 'text-[#FF453A]'}`}>
              {format(netSavings)}
            </span>
          </div>
          <div className="ios-list-row justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-[#FF9F0A] flex items-center justify-center text-white text-[12px]"></div>
              <span className="text-[17px]">{t.savings_rate}</span>
            </div>
            <span className="text-[17px] font-semibold text-white tabular">{formatP(savingsRate)}</span>
          </div>
          <div className="ios-list-row justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-[#BF5AF2] flex items-center justify-center text-white text-[12px]"></div>
              <span className="text-[17px]">{t.fixed_expenses_pct}</span>
            </div>
            <span className="text-[17px] font-semibold text-white tabular">{totalSpending > 0 ? Math.round((fixedSpend / totalSpending) * 100) : 0}%</span>
          </div>
        </div>
      </div>

      {/* Kommande Transaktioner */}
      {transactions.some(t => new Date(t.date) > new Date()) && (
        <div className="animate-fade-up">
          <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.upcoming}</h2>
          <div className="ios-card overflow-hidden">
            {transactions
              .filter(t => new Date(t.date) > new Date())
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 5)
              .map((tItem) => (
                <div key={tItem.id} className="ios-list-row justify-between border-b border-[#38383A] last:border-0">
                  <div className="flex flex-col">
                    <span className="text-[17px] text-white">{tItem.description}</span>
                    <span className="text-[13px] text-[#8E8E93]">
                      {new Date(tItem.date).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <span className={`text-[17px] font-medium tabular ${tItem.flow_type === 'income' ? 'text-[#30D158]' : 'text-white'}`}>
                    {tItem.flow_type === 'income' ? '+' : '-'}{format(Number(tItem.amount))}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Grafer */}
      <div>
        <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.distribution}</h2>
        <div className="ios-card p-4">
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  stroke="none"
                >
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#2C2C2E', border: 'none', borderRadius: '12px', fontSize: '15px' }}
                  itemStyle={{ color: '#fff', fontWeight: '500' }}
                  formatter={(v: any) => [format(Number(v)), t.sum]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {chartData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-[12px] text-[#EBEBF5]">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div>
        <div className="ios-card p-4">
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#38383A" vertical={false} />
                <XAxis dataKey="name" stroke="#8E8E93" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#8E8E93" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${v/1000}k`} />
                <Tooltip
                  cursor={{ fill: '#2C2C2E' }}
                  contentStyle={{ backgroundColor: '#2C2C2E', border: 'none', borderRadius: '12px', fontSize: '15px' }}
                  itemStyle={{ color: '#fff', fontWeight: '500' }}
                  formatter={(v: any) => [format(Number(v)), t.sum]}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={24}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}
