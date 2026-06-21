
import React, { useState, useEffect, useMemo } from 'react';
import { getProposals } from '../services/proposalService';
import { SavedProposal, ProposalInput } from '../types';
import { formatCurrency } from '../utils/format';
import { 
  TrendingUp, 
  Users, 
  Trophy, 
  DollarSign, 
  FileText,
  MapPin,
  Calendar as CalendarIcon,
  Search
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const AdminHome: React.FC = () => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<'month'|'week'|'day'>('week');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    const result = await getProposals();
    setProposals(result.data || []);
    setLoading(false);
  };

  const totalProposals = proposals.length;
  const totalRevenue = useMemo(() => proposals.reduce((acc, curr) => acc + Number(curr.total_value || 0), 0), [proposals]);
  const averageTicket = totalProposals > 0 ? totalRevenue / totalProposals : 0;

  // Chart Logic
  const dailyChartData = useMemo(() => {
    const dataMap = new Map<string, number>();
    const now = new Date();
    let daysToShow = chartView === 'day' ? 7 : chartView === 'week' ? 14 : 30;
    
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayStr = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}`;
      dataMap.set(dayStr, 0);
    }

    proposals.forEach(p => {
      let dateString = p.created_at || '';
      if (dateString) {
          // split by space or T, take date part, split by dash
          const datePart = dateString.split(/[\sT]/)[0];
          const parts = datePart.split('-');
          if (parts.length >= 3) {
             const proposalDayStr = `${parts[2]}/${parts[1]}`;
             if (dataMap.has(proposalDayStr)) {
               dataMap.set(proposalDayStr, (dataMap.get(proposalDayStr) || 0) + Number(p.total_value || 0));
             }
          }
      }
    });

    return Array.from(dataMap.entries()).map(([date, data]) => {
      return { name: date, total: data };
    });
  }, [proposals, chartView]);

  // Top Consultants
  const topConsultants = useMemo(() => {
    const counts: Record<string, { count: number, name: string }> = {};
    proposals.forEach(p => {
      const key = p.consultant_email;
      if (!counts[key]) counts[key] = { count: 0, name: p.consultant_name || p.consultant_email };
      counts[key].count += 1;
    });
    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [proposals]);

  // State Flow
  const stateFlow = useMemo(() => {
    const flows: Record<string, number> = {};
    proposals.forEach(p => {
      const state = p.input_data?.clientState || 'ND';
      flows[state] = (flows[state] || 0) + Number(p.total_value || 0);
    });
    return Object.entries(flows)
      .map(([state, total]) => ({ state, total }))
      .sort((a, b) => b.total - a.total);
  }, [proposals]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-stone-200 shadow-md rounded-lg dark:bg-stone-800 dark:border-stone-700">
          <p className="font-bold text-stone-800 text-sm mb-1 dark:text-stone-200">{label}</p>
          <p className="text-bordeaux-600 font-black text-base">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col mb-8">
        <h1 className="text-4xl font-serif font-medium text-stone-900 dark:text-white">Visão Geral</h1>
        <p className="text-stone-500 mt-2 dark:text-stone-400">Acompanhe as propostas globais e o volume financeiro gerado.</p>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-6">
           <div className="h-32 bg-stone-200 dark:bg-stone-800 rounded-3xl w-full"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Main Info Box */}
          <div className="md:col-span-8 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 flex flex-col justify-between">
            <div>
               <p className="text-stone-500 font-medium mb-1 dark:text-stone-400">Volume Financeiro Total</p>
               <h2 className="text-5xl font-black text-stone-900 dark:text-white tracking-tight">{formatCurrency(totalRevenue)}</h2>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mt-10">
              <div className="bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl">
                 <div className="flex items-center gap-2 text-stone-500 mb-2 dark:text-stone-400">
                    <FileText className="w-4 h-4"/>
                    <span className="text-sm font-semibold">Total Propostas</span>
                 </div>
                 <p className="text-2xl font-bold text-stone-800 dark:text-white">{totalProposals}</p>
              </div>
              <div className="bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl">
                 <div className="flex items-center gap-2 text-stone-500 mb-2 dark:text-stone-400">
                    <TrendingUp className="w-4 h-4"/>
                    <span className="text-sm font-semibold">Ticket Médio</span>
                 </div>
                 <p className="text-2xl font-bold text-stone-800 dark:text-white">{formatCurrency(averageTicket)}</p>
              </div>
            </div>
          </div>

          {/* Top Consultants */}
          <div className="md:col-span-4 bg-orange-500 dark:bg-orange-600 p-8 rounded-[2rem] text-white flex flex-col shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-lg flex items-center gap-2"><Trophy className="w-5 h-5"/> Top Produtividade</h3>
             </div>
             
             <div className="flex-1 space-y-4">
                {topConsultants.map((c, i) => (
                  <div key={i} className="flex justify-between items-center bg-white/10 p-3 rounded-2xl border border-white/20">
                     <span className="font-medium truncate max-w-[150px]">{i + 1}. {c.name}</span>
                     <span className="font-bold bg-white/20 px-2 py-1 rounded-lg text-sm">{c.count} props</span>
                  </div>
                ))}
                {topConsultants.length === 0 && <p className="opacity-70 text-sm">Sem dados recentes.</p>}
             </div>
          </div>

          {/* Chart Section */}
          <div className="md:col-span-8 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
             <div className="flex justify-between items-center mb-6">
               <h3 className="font-semibold text-lg text-stone-800 dark:text-white flex items-center gap-2">
                 Volume Gerado
               </h3>
               <div className="flex gap-2">
                 <button onClick={() => setChartView('day')} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${chartView === 'day' ? 'bg-bordeaux-100 text-bordeaux-800' : 'bg-stone-100 text-stone-500'}`}>Dia</button>
                 <button onClick={() => setChartView('week')} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${chartView === 'week' ? 'bg-bordeaux-100 text-bordeaux-800' : 'bg-stone-100 text-stone-500'}`}>Semana</button>
                 <button onClick={() => setChartView('month')} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${chartView === 'month' ? 'bg-bordeaux-100 text-bordeaux-800' : 'bg-stone-100 text-stone-500'}`}>Mês</button>
                 <button className="px-3 py-1.5 rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"><CalendarIcon className="w-4 h-4"/></button>
               </div>
             </div>
             
             <div className="h-[250px] w-full overflow-x-auto overflow-y-hidden">
                <div style={{ minWidth: '600px', height: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dailyChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#991b1b" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#991b1b" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} width={80} tickFormatter={(value) => {
                               if(!value || isNaN(value)) return '0';
                               return new Intl.NumberFormat('pt-BR', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(value);
                            }} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
                            <Area 
                                type="monotone"
                                dataKey="total" 
                                stroke="#991b1b" 
                                fillOpacity={1}
                                fill="url(#colorTotal)"
                                strokeWidth={4}
                                dot={{ fill: '#991b1b', r: 4 }}
                                activeDot={{ r: 8 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
             </div>
          </div>

          {/* State Flow */}
          <div className="md:col-span-4 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-lg text-stone-800 dark:text-white flex items-center gap-2"><MapPin className="w-5 h-5"/> Fluxo por Estado</h3>
             </div>
             
             <div className="space-y-4 max-h-[250px] overflow-y-auto pr-2">
                {stateFlow.map((s, i) => (
                  <div key={i} className="flex justify-between items-center bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl">
                     <span className="font-bold text-stone-800 dark:text-white text-lg">{s.state || 'ND'}</span>
                     <span className="font-medium text-stone-500 dark:text-stone-300">{formatCurrency(s.total)}</span>
                  </div>
                ))}
                {stateFlow.length === 0 && <p className="text-stone-400 text-sm">Sem dados estaduais.</p>}
             </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default AdminHome;
