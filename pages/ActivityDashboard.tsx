import React, { useState, useEffect, useMemo } from 'react';
import { getProposals } from '../services/proposalService';
import { SavedProposal, User } from '../types';
import { formatCurrency } from '../utils/format';
import ProposalsList from './ProposalsList';
import { 
  TrendingUp, 
  FileText,
  MapPin,
  Calendar as CalendarIcon
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface ActivityDashboardProps {
  user: User;
}

export const ActivityDashboard: React.FC<ActivityDashboardProps> = ({ user }) => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<'month'|'week'|'day'>('week');

  useEffect(() => {
    fetchDashboardData();
  }, [user.email]);

  const fetchDashboardData = async () => {
    setLoading(true);
    const result = await getProposals();
    const allProposals = result.data || [];
    // Filtrar apenas propostas deste usuário
    const userProposals = allProposals.filter((p: SavedProposal) => p.consultant_email === user.email);
    setProposals(userProposals);
    setLoading(false);
  };

  const totalProposals = proposals.length;
  const totalRevenue = useMemo(() => proposals.reduce((acc, curr) => acc + Number(curr.total_value || 0), 0), [proposals]);
  const averageTicket = totalProposals > 0 ? totalRevenue / totalProposals : 0;

  // Chart Logic
  const dailyChartData = useMemo(() => {
    const dataMap = new Map<string, {total: number, count: number}>();
    const now = new Date();
    let daysToShow = chartView === 'day' ? 7 : chartView === 'week' ? 14 : 30;
    
    // Format DD/MM string
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayStr = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}`;
      dataMap.set(dayStr, {total: 0, count: 0});
    }

    proposals.forEach(p => {
      let dateString = p.created_at || '';
      if (dateString) {
          const datePart = dateString.split(/[\sT]/)[0];
          const parts = datePart.split('-');
          if (parts.length >= 3) {
             const proposalDayStr = `${parts[2]}/${parts[1]}`;
             if (dataMap.has(proposalDayStr)) {
               const current = dataMap.get(proposalDayStr)!;
               dataMap.set(proposalDayStr, {
                 total: current.total + Number(p.total_value || 0),
                 count: current.count + 1
               });
             }
          }
      }
    });

    return Array.from(dataMap.entries()).map(([date, data]) => {
      return { name: date, total: data.total, count: data.count };
    });
  }, [proposals, chartView]);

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
          <p className="text-bordeaux-600 font-black text-base mb-1">
            {formatCurrency(payload[0].value)}
          </p>
          {payload[1] && (
            <p className="text-stone-500 font-medium text-xs">
              {payload[1].value} Propostas
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col mb-8">
        <h1 className="text-4xl font-serif font-medium text-stone-900 dark:text-white">Minhas Atividades</h1>
        <p className="text-stone-500 mt-2 dark:text-stone-400">Acompanhe seu desempenho e histórico de propostas.</p>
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
               <p className="text-stone-500 font-medium mb-1 dark:text-stone-400">Meu Volume Financeiro (Estimado)</p>
               <h2 className="text-5xl font-black text-stone-900 dark:text-white tracking-tight">{formatCurrency(totalRevenue)}</h2>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mt-10">
              <div className="bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl">
                 <div className="flex items-center gap-2 text-stone-500 mb-2 dark:text-stone-400">
                    <FileText className="w-4 h-4"/>
                    <span className="text-sm font-semibold">Minhas Propostas</span>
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

          {/* State Flow */}
          <div className="md:col-span-4 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-lg text-stone-800 dark:text-white flex items-center gap-2"><MapPin className="w-5 h-5"/> Meu Fluxo por Estado</h3>
             </div>
             
             <div className="space-y-4 max-h-[250px] overflow-y-auto pr-2">
                {stateFlow.map((s, i) => (
                  <div key={i} className="flex justify-between items-center bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl">
                     <span className="font-bold text-stone-800 dark:text-white text-lg">{s.state || 'ND'}</span>
                     <span className="font-medium text-stone-500 dark:text-stone-300">{formatCurrency(s.total)}</span>
                  </div>
                ))}
                {stateFlow.length === 0 && <p className="text-stone-400 text-sm">Nenhum dado cadastrado ainda.</p>}
             </div>
          </div>

          {/* Chart Section */}
          <div className="md:col-span-12 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700">
             <div className="flex justify-between items-center mb-6">
               <h3 className="font-semibold text-lg text-stone-800 dark:text-white flex items-center gap-2">
                 Minha Evolução 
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
                              <linearGradient id="colorTotalAct" x1="0" y1="0" x2="0" y2="1">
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
                                fill="url(#colorTotalAct)"
                                strokeWidth={4}
                                dot={{ fill: '#991b1b', r: 4 }}
                                activeDot={{ r: 8 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
             </div>
          </div>

          <div className="md:col-span-12 mt-4">
             <ProposalsList user={user} layout="embedded" />
          </div>

        </div>
      )}
    </div>
  );
};

export default ActivityDashboard;
