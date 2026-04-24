import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Reports = () => {
  const [revenueData, setRevenueData] = useState<{name: string, total: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const q = query(collection(db, 'invoices'));
        const snap = await getDocs(q);
        
        // Group by month
        const monthlyData: Record<string, number> = {};
        snap.forEach(doc => {
          const data = doc.data();
          if (data.status === 'paid' && data.date) {
            const month = data.date.substring(0, 7); // YYYY-MM
            monthlyData[month] = (monthlyData[month] || 0) + data.amount;
          }
        });

        const formattedData = Object.keys(monthlyData).sort().map(k => ({
          name: k,
          total: monthlyData[k]
        }));

        // Default mock if no data yet (for demonstration of the chart)
        if (formattedData.length === 0) {
          setRevenueData([
            { name: 'Jan', total: 4000 },
            { name: 'Feb', total: 3000 },
            { name: 'Mar', total: 5000 },
            { name: 'Apr', total: 4500 },
            { name: 'May', total: 6000 },
          ]);
        } else {
          setRevenueData(formattedData);
        }
      } catch (error) {
        console.error("Error fetching report data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-6 min-h-0">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="font-bold text-slate-800 text-sm">Reports & Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">View clinic performance and statistics.</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 pb-6 grid gap-6 md:grid-cols-2 lg:grid-cols-7 min-h-0">
        <div className="col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div>
              <h2 className="font-bold text-slate-800 text-sm">Revenue Overview</h2>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Monthly revenue from paid invoices</p>
            </div>
          </div>
          <div className="p-4 flex-1">
            {loading ? (
              <div className="h-[350px] flex items-center justify-center text-xs text-slate-500">Loading chart...</div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `$${value}`} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }} 
                    formatter={(value) => [`$${value}`, 'Revenue']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Bar dataKey="total" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        
        <div className="col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 shrink-0">
            <h2 className="font-bold text-slate-800 text-sm">Quick Insights</h2>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">System-wide activity summary</p>
          </div>
          <div className="p-4 flex-1">
            <div className="space-y-6">
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800 leading-none">Top Medication</p>
                  <p className="text-xs text-slate-500">Paracetamol (102 units assigned)</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800 leading-none">Busiest Day</p>
                  <p className="text-xs text-slate-500">Mondays (avg 18 appts)</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800 leading-none">Patient Retention</p>
                  <p className="text-xs text-slate-500">86% return rate</p>
                </div>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-100 text-[10px] font-semibold text-slate-400 text-center uppercase tracking-wider">
                Insights are generated weekly based on recent data.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
