import React, { useState, useEffect, useMemo } from 'react';
import { getProposals } from '../services/proposalService';
import { SavedProposal, User } from '../types';
import { formatCurrency } from '../utils/format';
import { TrendingUp, Users, Building, BarChart2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

interface DirectorDashboardProps {
  user: User;
}

const DirectorDashboard: React.FC<DirectorDashboardProps> = ({ user }) => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const result = await getProposals();
    setProposals(result.data || []);
    setLoading(false);
  };

  const totalRevenue = useMemo(() => proposals.reduce((acc, curr) => acc + Number(curr.total_value || 0), 0), [proposals]);

  // For now, company logic is simplified: default all to 'cidadania_italiana' in current schema,
  // but if we had different companies in proposal data, we could map it.
  const companyStats = useMemo(() => {
    // Simulando divisão se houvesse no banco, como ainda não gravamos explicitamente no backend a empresa da proposta,
    // colocamos todas em Cidadania Italiana para não quebrar a lógica.
    return [
      { name: 'Cidadania Italiana', total: totalRevenue, count: proposals.length },
      { name: 'Cidadania Portuguesa', total: 0, count: 0 }
    ];
  }, [proposals, totalRevenue]);

  const topConsultants = useMemo(() => {
    const map = new Map<string, { name: string, total: number, count: number }>();
    proposals.forEach(p => {
      const c = map.get(p.consultant_email) || { name: p.consultant_name || p.consultant_email, total: 0, count: 0 };
      c.total += Number(p.total_value || 0);
      c.count += 1;
      map.set(p.consultant_email, c);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [proposals]);

  const chartData = useMemo(() => {
    const months = new Map<string, any>();
    proposals.forEach(p => {
      let dateString = p.created_at || p.input_data?.proposalDate || '';
      if (!dateString) return;

      let monthStr = "";
      try {
        const d = new Date(dateString.replace(' ', 'T'));
        if (!isNaN(d.getTime())) {
           monthStr = `${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear().toString().substring(2)}`;
        }
      } catch(e) {
      }

      if (monthStr) {
         if (!months.has(monthStr)) months.set(monthStr, { name: monthStr, 'Cidadania Italiana': 0, 'Cidadania Portuguesa': 0 });
         const obj = months.get(monthStr);
         const isPortugal = p.input_data?.companyContext === 'portugal' || p.input_data?.companyContext === 'cidadania_portuguesa';
         if (isPortugal) {
           obj['Cidadania Portuguesa'] += Number(p.total_value || 0);
         } else {
           obj['Cidadania Italiana'] += Number(p.total_value || 0);
         }
         months.set(monthStr, obj);
      }
    });

    // Generate last 6 months to ensure chart has axes
    const last6Months = new Map<string, any>();
    const now = new Date();
    for(let i=5; i>=0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = `${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear().toString().substring(2)}`;
      last6Months.set(m, { name: m, 'Cidadania Italiana': 0, 'Cidadania Portuguesa': 0 });
    }

    // Merge actual data into the last 6 months template
    Array.from(months.entries()).forEach(([m, data]) => {
      if(last6Months.has(m)) {
         last6Months.set(m, data);
      } else {
         last6Months.set(m, data);
      }
    });

    return Array.from(last6Months.values());
  }, [proposals]);

  if (loading) {
    return <div className="p-8 text-stone-500 animate-pulse text-xl">Sincronizando Dashboard GCR Group...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-4xl font-serif text-stone-900 dark:text-white font-bold flex items-center gap-3">
          <Building className="w-8 h-8 text-bordeaux-800 dark:text-bordeaux-400" />
          Dashboard GCR Group
        </h1>
        <p className="mt-2 text-stone-600 dark:text-stone-400">Visão Executiva do Grupo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 col-span-1 lg:col-span-2 flex flex-col justify-center">
            <p className="text-stone-500 dark:text-stone-400 font-medium mb-2 uppercase text-xs tracking-wider">Volume Financeiro Total</p>
            <h2 className="text-5xl font-black text-stone-900 dark:text-white tracking-tight">{formatCurrency(totalRevenue)}</h2>
        </div>

        {companyStats.slice(0, 2).map(c => (
           <div key={c.name} className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-700">
              <p className="text-stone-500 dark:text-stone-400 font-medium text-xs mb-1 uppercase tracking-wider">{c.name}</p>
              <p className="text-2xl font-bold text-stone-800 dark:text-stone-200">{formatCurrency(c.total)}</p>
              <p className="text-xs text-stone-400 mt-2">{c.count} propostas geradas</p>
           </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         <div className="lg:col-span-8 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
            <h3 className="text-xl font-bold text-stone-800 dark:text-white mb-6 flex items-center gap-2">
               <TrendingUp className="w-5 h-5 text-stone-400" />
               Evolução Mensal por Empresa
            </h3>
             <div className="h-[300px] w-full overflow-x-auto overflow-y-hidden">
                <div style={{ minWidth: '600px', height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorIt" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorPt" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} width={80} tickFormatter={(value) => {
                               if(!value || isNaN(value)) return '0';
                               return new Intl.NumberFormat('pt-BR', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(value);
                            }} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => formatCurrency(value)}
                            />
                            <Legend />
                            <Area type="monotone" dataKey="Cidadania Italiana" stroke="#059669" fill="url(#colorIt)" fillOpacity={1} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            <Area type="monotone" dataKey="Cidadania Portuguesa" stroke="#dc2626" fill="url(#colorPt)" fillOpacity={1} strokeWidth={3} dot={{ r: 4 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
             </div>
         </div>

         <div className="lg:col-span-4 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
            <h3 className="text-xl font-bold text-stone-800 dark:text-white mb-6 flex items-center gap-2">
               <Users className="w-5 h-5 text-stone-400" />
               Top Consultores
            </h3>
            <div className="space-y-4">
               {topConsultants.map((c, i) => (
                  <div key={i} className="flex items-center gap-4 bg-stone-50 dark:bg-stone-700/50 p-4 rounded-2xl">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-stone-200 text-stone-600 dark:bg-stone-600 dark:text-stone-300'}`}>
                        {i + 1}
                     </div>
                     <div className="flex-1">
                        <p className="font-bold text-stone-900 dark:text-white text-sm">{c.name}</p>
                        <p className="text-xs text-stone-500 dark:text-stone-400">{c.count} propostas</p>
                     </div>
                     <div className="font-bold text-bordeaux-700 dark:text-bordeaux-400">
                        {formatCurrency(c.total)}
                     </div>
                  </div>
               ))}
               {topConsultants.length === 0 && <p className="text-stone-400 text-sm">Nenhum dado.</p>}
            </div>
         </div>
      </div>

    </div>
  );
};

export default DirectorDashboard;
