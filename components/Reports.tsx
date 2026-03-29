
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area 
} from 'recharts';
import { LoanEntry } from '../types';
import { TrendingUp, Wallet, ArrowUpCircle, Clock } from 'lucide-react';
import { useTranslation } from '../src/translations';

interface ReportsProps {
  loans: LoanEntry[];
  language: string;
  currencySymbol: string;
}

const Reports: React.FC<ReportsProps> = ({ loans, language, currencySymbol }) => {
  const { t } = useTranslation(language);
  const chartData = useMemo(() => {
    const dailyMap: Record<string, { date: string; collected: number; credit: number }> = {};
    
    // Last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    last7Days.forEach(date => {
      dailyMap[date] = { date, collected: 0, credit: 0 };
    });

    loans.forEach(loan => {
      const dateKey = loan.date;
      if (dailyMap[dateKey]) {
        if (loan.status === 'paid') {
          dailyMap[dateKey].collected += loan.amount;
        } else {
          dailyMap[dateKey].credit += loan.amount;
        }
      }
    });

    return Object.values(dailyMap).map(item => ({
      ...item,
      displayDate: new Date(item.date).toLocaleDateString(language === 'Hindi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' })
    }));
  }, [loans, language]);

  const stats = useMemo(() => {
    const totalCredit = loans.reduce((acc, l) => l.status === 'pending' ? acc + l.amount : acc, 0);
    const totalCollected = loans.reduce((acc, l) => l.status === 'paid' ? acc + l.amount : acc, 0);
    const collectionRate = loans.length > 0 
      ? Math.round((loans.filter(l => l.status === 'paid').length / loans.length) * 100) 
      : 0;

    return { totalCredit, totalCollected, collectionRate };
  }, [loans]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Business Reports</h2>
        <p className="text-slate-500 dark:text-slate-400">Track your store's financial health and collection performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
          <TrendingUp className="text-indigo-600 mb-2" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Collection Rate</p>
          <div className="flex items-end gap-2">
            <h4 className="text-3xl font-bold text-slate-900 dark:text-white">{stats.collectionRate}%</h4>
            <span className="text-emerald-500 text-sm font-bold mb-1">↑ 5% this month</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
          <Wallet className="text-emerald-600 mb-2" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Cash Flowing In</p>
          <h4 className="text-3xl font-bold text-slate-900 dark:text-white">{currencySymbol}{stats.totalCollected.toLocaleString()}</h4>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
          <Clock className="text-amber-600 mb-2" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Total On Credit</p>
          <h4 className="text-3xl font-bold text-slate-900 dark:text-white">{currencySymbol}{stats.totalCredit.toLocaleString()}</h4>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="font-bold text-lg text-slate-800 mb-6">Collections vs Credits (Last 7 Days)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCredit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [`${currencySymbol}${value}`, '']}
              />
              <Area type="monotone" dataKey="collected" stroke="#10b981" fillOpacity={1} fill="url(#colorCollected)" strokeWidth={3} />
              <Area type="monotone" dataKey="credit" stroke="#6366f1" fillOpacity={1} fill="url(#colorCredit)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex gap-6 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Collected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Credit Given</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
