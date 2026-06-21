import React, { useState, useEffect, useMemo } from 'react';
import { getProposals } from '../services/proposalService';
import { SavedProposal, ProposalInput, User } from '../types';
import { formatCurrency } from '../utils/format';
import ProposalsList from './ProposalsList';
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

interface AdminHomeProps {
  user: User;
}

export const AdminHome: React.FC<AdminHomeProps> = ({ user }) => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper para obter fuso horário de São Paulo, SP - Brasil (GMT-3)
  const getBrasiliaDate = () => {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * -3));
  };

  // Filtro de início de data (Domingo da semana atual)
  const [startDate, setStartDate] = useState(() => {
    const now = getBrasiliaDate();
    const dayOfWeek = now.getDay(); // 0 is Sunday
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    const yyyy = startOfWeek.getFullYear();
    const mm = (startOfWeek.getMonth() + 1).toString().padStart(2, '0');
    const dd = startOfWeek.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  
  // Filtro de fim de data (Sábado da semana atual)
  const [endDate, setEndDate] = useState(() => {
    const now = getBrasiliaDate();
    const dayOfWeek = now.getDay();
    const endOfWeek = new Date(now);
    endOfWeek.setDate(now.getDate() + (6 - dayOfWeek));
    const yyyy = endOfWeek.getFullYear();
    const mm = (endOfWeek.getMonth() + 1).toString().padStart(2, '0');
    const dd = endOfWeek.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const result = await getProposals();
      setProposals(result.data || []);
    } catch (e) {
      console.error("Erro ao carregar propostas do Admin:", e);
      setProposals([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtragem local conforme fuso horário de São Paulo
  const filteredProposals = useMemo(() => {
    return proposals.filter(p => {
      const dateStr = p.created_at || p.input_data?.proposalDate;
      if (!dateStr) return false;
      const d = dateStr.split(' ')[0].split('T')[0];
      return d >= startDate && d <= endDate;
    });
  }, [proposals, startDate, endDate]);

  const totalProposals = filteredProposals.length;
  const totalRevenue = useMemo(() => filteredProposals.reduce((acc, curr) => acc + Number(curr.total_value || 0), 0), [filteredProposals]);
  const averageTicket = totalProposals > 0 ? totalRevenue / totalProposals : 0;

  // Lógica de agenciamento de dados do Gráfico
  const dailyChartData = useMemo(() => {
    const dataMap = new Map<string, { total: number, count: number, totalItalia: number, totalPortugal: number, dayName: string }>();
    if (!startDate || !endDate) return [];

    const start = new Date(startDate + 'T12:00:00');
    const end = new Date(endDate + 'T12:00:00');
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
    
    // Cria dias vazios
    let currentDay = new Date(start);
    while (currentDay <= end) {
      const yyyy = currentDay.getFullYear();
      const mm = (currentDay.getMonth() + 1).toString().padStart(2, '0');
      const dd = currentDay.getDate().toString().padStart(2, '0');
      const isoDate = `${yyyy}-${mm}-${dd}`;
      const dayStr = `${dd}/${mm}`;
      
      dataMap.set(isoDate, { total: 0, count: 0, totalItalia: 0, totalPortugal: 0, dayName: dayStr });
      currentDay.setDate(currentDay.getDate() + 1);
    }

    filteredProposals.forEach(p => {
      let dateString = p.created_at || p.input_data?.proposalDate || '';
      if (!dateString) return;

      // Pega apenas a data YYYY-MM-DD
      const date = dateString.split(' ')[0].split('T')[0]; 
      // Adiciona T12:00:00 para evitar que o fuso horário diminua o dia
      const d = new Date(date + 'T12:00:00'); 

      if (!isNaN(d.getTime())) {
         const yyyy = d.getFullYear();
         const mm = (d.getMonth() + 1).toString().padStart(2, '0');
         const dd = d.getDate().toString().padStart(2, '0');
         const isoDate = `${yyyy}-${mm}-${dd}`;

         if (dataMap.has(isoDate)) {
            const current = dataMap.get(isoDate)!;
            const val = Number(p.total_value || 0);
            const isPortugal = p.input_data?.companyContext === 'portugal' || p.input_data?.companyContext === 'cidadania_portuguesa';
                  
            dataMap.set(isoDate, {
               ...current,
               total: current.total + val,
               count: current.count + 1,
               totalItalia: current.totalItalia + (isPortugal ? 0 : val),
               totalPortugal: current.totalPortugal + (isPortugal ? val : 0)
            });
         }
      }
    });

    const result = Array.from(dataMap.values()).map(data => {
      return { 
        name: data.dayName, 
        totalItalia: data.totalItalia, 
        totalPortugal: data.totalPortugal,
        count: data.count 
      };
    });

    // Debug visual exigido pelas instruções para evitar Blank Rendering
    console.log('Dados do Gráfico:', result);
    return result;
  }, [filteredProposals, startDate, endDate]);

  // Top Consultants (Corrigido fuso e dependência do useMemo)
  const topConsultants = useMemo(() => {
    const counts: Record<string, { count: number, name: string }> = {};
    filteredProposals.forEach(p => {
      const key = p.consultant_email;
      if (!counts[key]) counts[key] = { count: 0, name: p.consultant_name || p.consultant_email };
      counts[key].count += 1;
    });
    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [filteredProposals]);

  // State Flow
  const stateFlow = useMemo(() => {
    const flows: Record<string, number> = {};
    filteredProposals.forEach(p => {
      const state = p.input_data?.clientState || 'ND';
      flows[state] = (flows[state] || 0) + Number(p.total_value || 0);
    });
    return Object.entries(flows)
      .map(([state, total]) => ({ state, total }))
      .sort((a, b) => b.total - a.total);
  }, [filteredProposals]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const hasItalia = payload.find((p:any) => p.dataKey === 'totalItalia');
      const hasPortugal = payload.find((p:any) => p.dataKey === 'totalPortugal');
        
      return (
        <div className="bg-white p-3 border border-stone-200 shadow-md rounded-lg dark:bg-stone-800 dark:border-stone-700 min-w-[200px]">
          <p className="font-bold text-stone-800 text-sm mb-2 dark:text-stone-200">{label}</p>
          
          {hasItalia && hasItalia.value > 0 && (
             <div className="flex justify-between items-center mb-1">
               <span className="text-emerald-700 font-semibold text-xs flex items-center gap-1">🇮🇹 Itália</span>
               <span className="text-emerald-700 font-black text-sm">{formatCurrency(hasItalia.value)}</span>
             </div>
          )}
          {hasPortugal && hasPortugal.value > 0 && (
             <div className="flex justify-between items-center mb-1">
               <span className="text-red-600 font-semibold text-xs flex items-center gap-1">🇵🇹 Portugal</span>
               <span className="text-red-600 font-black text-sm">{formatCurrency(hasPortugal.value)}</span>
             </div>
          )}
          
          <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-700">
             <p className="text-stone-500 font-medium text-xs">
               {payload[0].payload.count} Propostas no total
             </p>
          </div>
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
          <div className="md:col-span-12 bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
               <p className="text-stone-500 font-medium mb-1 dark:text-stone-400">Volume Financeiro Total</p>
               <h2 className="text-5xl font-black text-stone-900 dark:text-white tracking-tight">{formatCurrency(totalRevenue)}</h2>
            </div>
            
            <div className="flex flex-col items-end gap-4 mt-6 md:mt-0">
               <div className="flex items-center gap-2 bg-stone-50 dark:bg-stone-700 p-2 rounded-xl border border-stone-200 dark:border-stone-600">
                 <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-stone-500 px-2">De</span>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-white dark:bg-stone-800 text-sm border-none rounded-lg focus:ring-2 focus:ring-bordeaux-500 text-stone-700 dark:text-stone-300 py-1"
                    />
                 </div>
                 <div className="flex items-center gap-2 border-l border-stone-200 dark:border-stone-600 pl-2">
                    <span className="text-sm font-medium text-stone-500 px-2">Até</span>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-white dark:bg-stone-800 text-sm border-none rounded-lg focus:ring-2 focus:ring-bordeaux-500 text-stone-700 dark:text-stone-300 py-1"
                    />
                 </div>
               </div>

               <div className="flex gap-4">
                 <div className="bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl flex items-center gap-4">
                    <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
                       <FileText className="w-5 h-5"/>
                       <span className="text-sm font-semibold">Propostas</span>
                    </div>
                    <p className="text-2xl font-bold text-stone-800 dark:text-white">{totalProposals}</p>
                 </div>
                 <div className="bg-stone-50 dark:bg-stone-700 p-4 rounded-2xl flex items-center gap-4">
                    <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
                       <TrendingUp className="w-5 h-5"/>
                       <span className="text-sm font-semibold">Ticket Médio</span>
                    </div>
                    <p className="text-2xl font-bold text-stone-800 dark:text-white">{formatCurrency(averageTicket)}</p>
                 </div>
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
             </div>
             
             {totalProposals === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-stone-50 dark:bg-stone-900 rounded-2xl border border-dashed border-stone-200 dark:border-stone-700 min-h-[250px]">
                   <FileText className="w-12 h-12 text-stone-300 dark:text-stone-600 mb-3" />
                   <p className="text-stone-500 dark:text-stone-400 font-medium">Nenhuma proposta gerada neste período</p>
                </div>
             ) : (
                <div className="h-[250px] w-full overflow-x-auto overflow-y-hidden">
                   <div style={{ minWidth: '600px', height: '250px' }}>
                       <ResponsiveContainer width="100%" height="100%">
                           <AreaChart data={dailyChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                               <defs>
                                 <linearGradient id="colorItalia" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                                   <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                                 </linearGradient>
                                 <linearGradient id="colorPortugal" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                                   <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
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
                                   dataKey="totalItalia" 
                                   stroke="#059669" 
                                   fillOpacity={1}
                                   fill="url(#colorItalia)"
                                   strokeWidth={3}
                                   dot={{ fill: '#059669', r: 4 }}
                                   activeDot={{ r: 6 }}
                                   stackId="1"
                               />
                               <Area 
                                   type="monotone"
                                   dataKey="totalPortugal" 
                                   stroke="#dc2626" 
                                   fillOpacity={1}
                                   fill="url(#colorPortugal)"
                                   strokeWidth={3}
                                   dot={{ fill: '#dc2626', r: 4 }}
                                   activeDot={{ r: 6 }}
                                   stackId="1"
                               />
                           </AreaChart>
                       </ResponsiveContainer>
                   </div>
                </div>
             )}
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

          {/* Proposals Table for detailed review of the filtered period */}
          <div className="md:col-span-12 mt-4">
             <ProposalsList user={user} layout="embedded" startDate={startDate} endDate={endDate} />
          </div>

        </div>
      )}
    </div>
  );
};

export default AdminHome;
