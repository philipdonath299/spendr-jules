'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTranslation, Language } from '@/lib/i18n';

export default function CSVImportModal({ language = 'sv' }: { language?: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [result, setResult] = useState<{ imported: number, skipped: number } | null>(null);
  const router = useRouter();
  const t = getTranslation(language as Language);

  useEffect(() => {
    if (open) {
      fetch('/api/v1/accounts')
        .then(res => res.json())
        .then(data => {
          setAccounts(data);
          if (data.length > 0) setSelectedAccount(data[0].name);
        });
    }
  }, [open]);

  const handleImport = async () => {
    if (!csvText || !selectedAccount) return;
    setLoading(true);
    
    try {
      // Very basic CSV parsing (assuming Date;Description;Amount)
      const lines = csvText.split('\n');
      const transactions = lines.map(line => {
        const parts = line.split(/[;,]/); // Support both comma and semicolon
        if (parts.length < 3) return null;
        
        const date = parts[0].trim();
        const description = parts[1].trim();
        const amountStr = parts[2].trim().replace(',', '.').replace(/[^\d.-]/g, '');
        const amount = parseFloat(amountStr);

        if (isNaN(amount) || !date || !description) return null;

        return {
          date,
          description,
          amount: Math.abs(amount),
          flowType: amount < 0 ? 'expense' : 'income',
          category: 'Other'
        };
      }).filter(Boolean);

      const res = await fetch('/api/v1/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions, accountName: selectedAccount })
      });

      if (res.ok) {
        const data = await res.json();
        setResult({ imported: data.importedCount, skipped: data.skippedCount });
        setTimeout(() => {
          setOpen(false);
          setResult(null);
          setCsvText('');
          router.refresh();
        }, 3000);
      }
    } catch (e) {
      alert(t.error_import);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-10 h-10 rounded-full bg-[#32ADE6] text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform"
        title={t.import}
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1C1C1E] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-fade-up">
            <div className="px-4 py-4 border-b border-[#38383A] flex justify-between items-center">
              <h2 className="text-[17px] font-semibold text-white">{t.bank_import_csv}</h2>
              <button onClick={() => setOpen(false)} className="text-[#0A84FF]">{t.cancel}</button>
            </div>

            <div className="p-4 space-y-4">
              {result ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-[#30D158]/20 text-[#30D158] rounded-full flex items-center justify-center mx-auto text-2xl"></div>
                  <p className="text-white font-medium">{t.import_done}</p>
                  <p className="text-[#8E8E93] text-sm">
                    {result.imported} {t.imported_txs}<br/>
                    {result.skipped} {t.skipped_txs}
                  </p>
                </div>
              ) : (
                <>
                  <div className="ios-card bg-black p-3 text-[13px] text-[#8E8E93]">
                    {t.paste_csv_instructions}
                  </div>

                  <div className="ios-card">
                    <div className="ios-list-row justify-between">
                      <span className="text-[17px]">{t.to_account}</span>
                      <select 
                        className="input-field"
                        value={selectedAccount}
                        onChange={(e) => setSelectedAccount(e.target.value)}
                      >
                        {accounts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <textarea
                    className="w-full h-40 bg-[#2C2C2E] border-none rounded-xl p-3 text-white text-[15px] outline-none focus:ring-1 ring-[#0A84FF]"
                    placeholder="2024-05-01;ICA Supermarket;-245.50&#10;2024-05-02;Lön;32000"
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                  />

                  <button
                    onClick={handleImport}
                    disabled={loading || !csvText}
                    className="btn-primary disabled:opacity-50"
                  >
                    {loading ? t.importing : t.start_import}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
