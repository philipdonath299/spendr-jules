import { sql } from '@/lib/db';
import MainShell from '@/components/MainShell';
import { Transaction, GoalsMap } from '@/lib/types';
import { getUserId } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Onboarding from '@/components/Onboarding';

export const dynamic = 'force-dynamic';

const MONTHS = [
  { label: 'Januari', value: '01' }, { label: 'Februari', value: '02' },
  { label: 'Mars', value: '03' }, { label: 'April', value: '04' },
  { label: 'Maj', value: '05' }, { label: 'Juni', value: '06' },
  { label: 'Juli', value: '07' }, { label: 'Augusti', value: '08' },
  { label: 'September', value: '09' }, { label: 'Oktober', value: '10' },
  { label: 'November', value: '11' }, { label: 'December', value: '12' },
];

export default async function Page({ searchParams }: { searchParams: any }) {
  const userId = await getUserId();
  if (!userId) redirect('/login');

  const sp = await searchParams;
  const currentMonth = sp.month || new Date().toISOString().split('-')[1];
  const currentYear = sp.year || new Date().getFullYear().toString();
  const monthKey = `${currentYear}-${currentMonth}`;
  const currentTab = sp.tab === 'categories' ? 'settings' : (sp.tab || 'dashboard');

  let transactions: Transaction[] = [];
  let goalsMap: GoalsMap = {};
  let accountBalances: { account_name: string; balance: number }[] = [];
  let categories: any[] = [];
  let apiKey = '';
  let username = 'Användare';
  let userLanguage = 'sv';
  let userCurrency = 'SEK';

  try {
    const [uRes, tRes, gRes, bRes, cRes] = await Promise.all([
      sql`SELECT username, api_key, language, currency FROM users WHERE id = ${userId}`,
      sql`
        SELECT * FROM transactions
        WHERE user_id = ${userId}
          AND (
            (CAST(EXTRACT(MONTH FROM date) AS INTEGER) = ${parseInt(currentMonth)}
             AND CAST(EXTRACT(YEAR FROM date) AS INTEGER) = ${parseInt(currentYear)})
            OR
            (frequency != 'one-time' AND date < make_date(${parseInt(currentYear)}, ${parseInt(currentMonth)}, 1) + interval '1 month')
          )
        ORDER BY date DESC
      `,
      sql`
        WITH RankedGoals AS (
          SELECT type, amount, ROW_NUMBER() OVER(PARTITION BY type ORDER BY month DESC) as rn
          FROM goals
          WHERE user_id = ${userId} AND month <= ${monthKey}
        )
        SELECT type, amount FROM RankedGoals WHERE rn = 1
      `,
      sql`
        SELECT 
          a.name as account_name,
          (
            COALESCE(a.initial_balance, 0) + 
            COALESCE(SUM(
              CASE WHEN t.flow_type = 'income' THEN t.amount ELSE -t.amount END *
              CASE 
                WHEN t.frequency = 'monthly' THEN 
                  GREATEST(1, CAST(1 + (EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM t.date)) * 12 + (EXTRACT(MONTH FROM CURRENT_DATE) - EXTRACT(MONTH FROM t.date)) - (CASE WHEN EXTRACT(DAY FROM CURRENT_DATE) < EXTRACT(DAY FROM t.date) THEN 1 ELSE 0 END) AS INTEGER))
                ELSE 1 
              END
            ), 0)
          ) as balance
        FROM accounts a
        LEFT JOIN transactions t ON (TRIM(a.name) = TRIM(t.account_name) AND t.user_id = ${userId} AND t.date <= CURRENT_DATE)
        WHERE a.user_id = ${userId}
        GROUP BY a.name, a.initial_balance
      `,
      sql`SELECT * FROM categories WHERE user_id = ${userId} ORDER BY name ASC`
    ]);

    const userRow = (uRes as any[])[0];
    username = userRow?.username || 'Användare';
    apiKey = userRow?.api_key || '';
    userLanguage = userRow?.language || 'sv';
    userCurrency = userRow?.currency || 'SEK';

    if (!apiKey && userRow) {
      const newKey = 'sk_' + Math.random().toString(36).substring(2, 15);
      await sql`UPDATE users SET api_key = ${newKey} WHERE id = ${userId}`;
      apiKey = newKey;
    }

    // Default categories if none exist
    if ((cRes as any[]).length === 0) {
      const defaults = [
        ['Food & Drink', '', '#FF9F0A'],
        ['Transportation', '', '#32ADE6'],
        ['Groceries', '', '#30D158'],
        ['Entertainment', '', '#FF453A'],
        ['Shopping', '', '#AF52DE'],
        ['Health', '', '#FF375F'],
        ['Income', '', '#30D158'],
        ['Övrigt', '', '#8E8E93']
      ];
      for (const [name, icon, bg] of defaults) {
        await sql`INSERT INTO categories (user_id, name, icon, bg_color) VALUES (${userId}, ${name}, ${icon}, ${bg}) ON CONFLICT DO NOTHING`;
      }
      const updatedCRes = await sql`SELECT * FROM categories WHERE user_id = ${userId} ORDER BY name ASC`;
      categories = updatedCRes as any[];
    } else {
      categories = cRes as any[];
    }

    let fetchedTransactions = tRes as Transaction[];
    transactions = fetchedTransactions.flatMap(t => {
      if (t.frequency === 'one-time') return [t];
      
      const tDateStr = typeof t.date === 'string' ? t.date : (t.date as Date).toISOString();
      const [yearStr, monthStr, dayStr] = tDateStr.split('T')[0].split('-');
      const originalYear = parseInt(yearStr);
      const originalMonth = parseInt(monthStr);
      const originalDay = parseInt(dayStr);
      
      const targetYear = parseInt(currentYear);
      const targetMonth = parseInt(currentMonth);

      if (t.frequency === 'monthly') {
        if (originalMonth !== targetMonth || originalYear !== targetYear) {
          const maxDays = new Date(targetYear, targetMonth, 0).getDate();
          const safeDay = Math.min(originalDay, maxDays);
          const newDateStr = `${targetYear}-${targetMonth.toString().padStart(2, '0')}-${safeDay.toString().padStart(2, '0')}T00:00:00.000Z`;
          return [{ ...t, date: newDateStr }] as Transaction[];
        }
      } else if (t.frequency === 'yearly') {
        if (originalMonth === targetMonth) {
          const maxDays = new Date(targetYear, targetMonth, 0).getDate();
          const safeDay = Math.min(originalDay, maxDays);
          const newDateStr = `${targetYear}-${targetMonth.toString().padStart(2, '0')}-${safeDay.toString().padStart(2, '0')}T00:00:00.000Z`;
          return [{ ...t, date: newDateStr }] as Transaction[];
        }
        return []; // Don't show yearly in other months
      }
      return [t];
    }).sort((a, b) => {
      const aDate = typeof a.date === 'string' ? a.date : (a.date as Date).toISOString();
      const bDate = typeof b.date === 'string' ? b.date : (b.date as Date).toISOString();
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

    (gRes as any[]).forEach(g => { goalsMap[g.type as keyof GoalsMap] = Number(g.amount); });
    accountBalances = bRes as any[];

  } catch (e) {
    console.error('Main Page Error:', e);
    apiKey = 'FEL: ' + (e as Error).message;
  }

  const totalSpending = transactions.filter(t => t.flow_type === 'expense' && t.category !== 'Transfer').reduce((acc, t) => acc + Number(t.amount), 0);
  const totalIncome = transactions.filter(t => t.flow_type === 'income' && t.category !== 'Transfer').reduce((acc, t) => acc + Number(t.amount), 0);
  const netSavings = totalIncome - totalSpending;
  const categoryTotals = transactions.filter(t => t.flow_type === 'expense' && t.category !== 'Transfer').reduce((acc: Record<string, number>, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
    return acc;
  }, {});

  return (
    <>
      {accountBalances.length === 0 && <Onboarding />}
      <MainShell 
        initialTab={currentTab}
        month={currentMonth}
        year={currentYear}
        monthKey={monthKey}
        transactions={transactions}
        goalsMap={goalsMap}
        accountBalances={accountBalances}
        categories={categories}
        username={username}
        apiKey={apiKey}
        totalSpending={totalSpending}
        totalIncome={totalIncome}
        netSavings={netSavings}
        categoryTotals={categoryTotals}
        months={MONTHS}
        language={userLanguage}
        currency={userCurrency}
      />
    </>
  );
}
