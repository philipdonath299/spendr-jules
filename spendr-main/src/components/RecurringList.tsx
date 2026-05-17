'use client';

import { Transaction } from '@/lib/types';
import { formatCurrency } from '@/lib/format';
import { getTranslation, Language } from '@/lib/i18n';

interface RecurringListProps {
  transactions: Transaction[];
  language?: string;
  currency?: string;
}

export default function RecurringList({ transactions, language = 'sv', currency = 'SEK' }: RecurringListProps) {
  const recurring = transactions.filter(t => t.frequency !== 'one-time');
  const t = getTranslation(language as Language);
  const locale = language === 'sv' ? 'sv-SE' : 'en-US';

  if (recurring.length === 0) return null;

  return (
    <div className="animate-fade-up">
      <h2 className="text-[#8E8E93] text-[13px] font-semibold uppercase tracking-wider ml-4 mb-2">{t.recurring_bills}</h2>
      <div className="ios-card">
        {recurring.map((tItem) => (
          <div key={tItem.id} className="ios-list-row justify-between">
            <div className="flex flex-col">
              <span className="text-[17px] font-medium text-white">{tItem.description}</span>
              <span className="text-[13px] text-[#8E8E93]">
                {tItem.frequency === 'monthly' ? t.monthly_freq : tItem.frequency === 'yearly' ? t.yearly_freq : tItem.frequency}
                {tItem.expense_type === 'fixed' && ` • ${t.fixed}`}
              </span>
            </div>
            <span className={`text-[17px] font-semibold tabular ${tItem.flow_type === 'income' ? 'text-[#30D158]' : 'text-white'}`}>
              {tItem.flow_type === 'expense' ? '-' : ''}{formatCurrency(tItem.amount, currency, locale)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
