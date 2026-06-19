
import React, { useState, useEffect, useMemo } from 'react';
import { getProposals } from '../services/proposalService';
import { SavedProposal } from '../types';
import { formatCurrency } from '../utils/format';
import { 
  LayoutDashboard, 
  Calendar, 
  TrendingUp, 
  Users, 
  Trophy, 
  DollarSign, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Loader2,
  FileText,
  RefreshCw,
  BarChart as BarChartIcon
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminHome: React.FC = () => {
  // Inicializa com a semana atual (Domingo a Sábado)
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    const day = now.getDay(); // 0 (Dom) - 6 (Sab)
    const diff = now.getDate() - day; // Subtrai dias para chegar no domingo
    const sunday = new Date(now.setDate(diff));
    return sunday.toISOString().split('T')[0];
  });

  const [endDate, setEndDate] = useState(() => {
    const start = new Date(startDate); // Começa do domingo calculado acima
    const saturday = new Date(start.setDate(start.getDate() + 6));
    return saturday.toISOString().split('T')[0];
  });
  
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para ordenação da tabela financeira
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Carrega dados sempre que as datas mudam
  useEffect(() => {
    fetchDashboardData();
  }, [startDate, endDate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    const result = await getProposals();
    let data = result.data || [];
    
    // Filter by date range locally if the API doesn't support it yet
    if (startDate && endDate) {
      data = data.filter((p: any) => {
        const date = p.created_at.split('T')[0];
        return date >= startDate && date <= endDate;
      });
    }

    setProposals(data);
    setLoading(false);
  };

  // --- CÁLCULOS E LÓGICA DE DADOS ---

  // 1. KPIs Gerais
  const totalProposals = proposals.length;
  
  const averageApplicants = useMemo(() => {
    if (totalProposals === 0) return 0;
    const totalApplicants = proposals.reduce((acc, curr) => acc + (curr.input_data.numberOfApplicants || 1), 0);
    return (totalApplicants / totalProposals).toFixed(1);
  }, [proposals, totalProposals]);

  const totalRevenue = useMemo(() => {
    return proposals.reduce((acc, curr) => acc + curr.total_value, 0);
  }, [proposals]);

  // 2. Dados do Gráfico de Barras (Diário)
  const dailyChartData = useMemo(() => {
    const dataMap = new Map<string, number>();
    
    // Preenche com 0 todos os dias do intervalo selecionado (para o gráfico não ficar buracado)
    const start = new Date(startDate);
    const end = new Date(endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const isoDate = d.toISOString().split('T')[0];
        dataMap.set(isoDate, 0);
    }

    // Soma os valores
    proposals.forEach(p => {
        const date = p.created_at.split('T')[0];
        if (dataMap.has(date)) {
            dataMap.set(date, (dataMap.get(date) || 0) + p.total_value);
        }
    });

    // Converte para array do Recharts
    return Array.from(dataMap.entries()).map(([date, total]) => {
        const d = new Date(date + 'T12:00:00'); // Força meio dia para evitar timezone shift
        // Formato: "Dom 12/05"
        const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' });
        const dayNum = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        
        return {
            name: `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} ${dayNum}`,
            fullDate: date,
            total: total
        };
    });
  }, [proposals, startDate, endDate]);


  // 3. Ranking de Produtividade (Top 5)
  const topConsultants = useMemo(() => {
    const counts: Record<string, { count: number, name: string }> = {};

    proposals.forEach(p => {
        const key = p.consultant_email;
        if (!counts[key]) {
            counts[key] = { count: 0, name: p.consultant_name || p.consultant_email };
        }
        counts[key].count += 1;
    });

    return Object.values(counts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
  }, [proposals]);

  // 4. Tabela Financeira Ordenada
  const sortedFinancialProposals = useMemo(() => {
    return [...proposals].sort((a, b) => {
        if (sortOrder === 'desc') {
            return b.total_value - a.total_value;
        } else {
            return a.total_value - b.total_value;
        }
    });
  }, [proposals, sortOrder]);

  // Custom Tooltip para o Gráfico
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-stone-200 shadow-lg rounded-lg">
          <p className="font-bold text-stone-800 text-sm mb-1">{label}</p>
          <p className="text-bordeaux-800 font-black text-base">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-stone-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header e Filtros */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-6 rounded-xl shadow-sm border border-stone-200">
            <div>
                <h1 className="text-3xl font-serif text-bordeaux-900 font-bold flex items-center gap-3">
                    <LayoutDashboard className="w-8 h-8" />
                    Dashboard Gerencial
                    <button 
                      onClick={fetchDashboardData}
                      className="p-2 ml-2 rounded-full hover:bg-stone-100 text-stone-500 hover:text-bordeaux-700 transition-colors"
                      title="Atualizar em tempo real"
                    >
                      <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </h1>
                <p className="mt-2 text-stone-600">Acompanhamento de performance e propostas em tempo real.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase text-stone-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3"/> Data Inicial (Dom)
                    </label>
                    <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="rounded-lg border-stone-300 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 text-sm py-2"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase text-stone-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3"/> Data Final (Sáb)
                    </label>
                    <input 
                        type="date" 
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="rounded-lg border-stone-300 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 text-sm py-2"
                    />
                </div>
            </div>
        </div>

        {loading ? (
             <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-bordeaux-800" />
             </div>
        ) : (
            <>
                {/* KPIs Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Card Total Propostas */}
                    <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-bordeaux-700 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider">Total de Propostas</p>
                            <p className="text-4xl font-black text-bordeaux-900 mt-2">{totalProposals}</p>
                        </div>
                        <div className="bg-bordeaux-50 p-4 rounded-full text-bordeaux-700">
                            <FileText className="w-8 h-8" />
                        </div>
                    </div>

                    {/* Card Média Requerentes */}
                    <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-500 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider">Média de Requerentes</p>
                            <div className="flex items-baseline gap-2 mt-2">
                                <p className="text-4xl font-black text-stone-800">{averageApplicants}</p>
                                <span className="text-xs text-stone-400 font-medium">por proposta</span>
                            </div>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-full text-yellow-600">
                            <Users className="w-8 h-8" />
                        </div>
                    </div>

                     {/* Card Faturamento Estimado */}
                     <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-600 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-stone-500 uppercase tracking-wider">Volume Financeiro</p>
                            <p className="text-2xl md:text-3xl font-black text-stone-800 mt-2 truncate max-w-[200px]" title={formatCurrency(totalRevenue)}>
                                {formatCurrency(totalRevenue)}
                            </p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-full text-green-700">
                            <TrendingUp className="w-8 h-8" />
                        </div>
                    </div>
                </div>

                {/* --- GRÁFICO DE EVOLUÇÃO DIÁRIA --- */}
                <div className="bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden">
                    <div className="p-5 bg-stone-50 border-b border-stone-200 flex justify-between items-center">
                        <h2 className="font-bold text-stone-800 flex items-center gap-2">
                            <BarChartIcon className="w-5 h-5 text-bordeaux-800" />
                            Evolução Diária de Propostas Geradas
                        </h2>
                        <span className="text-xs text-stone-500 font-medium bg-white px-2 py-1 rounded border border-stone-200">
                           {new Date(startDate + 'T12:00:00').toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'})} até {new Date(endDate + 'T12:00:00').toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'})}
                        </span>
                    </div>
                    <div className="p-6 h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dailyChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                                    tickFormatter={(val) => `R$ ${(val/1000).toFixed(0)}k`}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
                                <Bar 
                                    dataKey="total" 
                                    fill="#9b1c1c" 
                                    radius={[4, 4, 0, 0]} 
                                    barSize={40}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* RANKING CONSULTORES */}
                    <div className="lg:col-span-1 bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden flex flex-col">
                        <div className="p-5 bg-stone-50 border-b border-stone-200">
                            <h2 className="font-bold text-stone-800 flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-yellow-600" />
                                Top 5 Produtividade
                            </h2>
                        </div>
                        <div className="p-0 flex-1">
                            {topConsultants.length === 0 ? (
                                <div className="p-8 text-center text-stone-400">Nenhum dado no período.</div>
                            ) : (
                                <div className="divide-y divide-stone-100">
                                    {topConsultants.map((consultant, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`
                                                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                                                    ${index === 0 ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-400' : 
                                                      index === 1 ? 'bg-stone-200 text-stone-600' : 
                                                      index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-400'}
                                                `}>
                                                    {index + 1}º
                                                </div>
                                                <p className="font-medium text-stone-800 text-sm truncate max-w-[150px]" title={consultant.name}>
                                                    {consultant.name}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className="inline-block bg-bordeaux-100 text-bordeaux-800 text-xs font-bold px-2 py-1 rounded-full">
                                                    {consultant.count} Props.
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* TABELA FINANCEIRA */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden flex flex-col">
                        <div className="p-4 bg-stone-50 border-b border-stone-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <h2 className="font-bold text-stone-800 flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-green-600" />
                                Ranking Financeiro
                            </h2>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setSortOrder('desc')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${sortOrder === 'desc' ? 'bg-green-100 text-green-800' : 'bg-white border text-stone-500'}`}
                                >
                                    <ArrowUpCircle className="w-3 h-3" /> Maior Valor
                                </button>
                                <button 
                                    onClick={() => setSortOrder('asc')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${sortOrder === 'asc' ? 'bg-red-100 text-red-800' : 'bg-white border text-stone-500'}`}
                                >
                                    <ArrowDownCircle className="w-3 h-3" /> Menor Valor
                                </button>
                            </div>
                        </div>
                        
                        <div className="overflow-x-auto flex-1 max-h-[400px] overflow-y-auto">
                            <table className="min-w-full divide-y divide-stone-200">
                                <thead className="bg-stone-50 sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Consultor</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Data</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wider">Valor Total</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-stone-200">
                                    {sortedFinancialProposals.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-stone-500">
                                                Nenhuma proposta encontrada.
                                            </td>
                                        </tr>
                                    ) : (
                                        sortedFinancialProposals.map((p) => (
                                            <tr key={p.id} className="hover:bg-stone-50">
                                                <td className="px-6 py-3 whitespace-nowrap text-xs font-mono text-stone-400">
                                                    {p.id.substring(0, 8)}...
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap text-sm text-stone-800 font-medium">
                                                    {p.consultant_name || 'Desconhecido'}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap text-sm text-stone-500">
                                                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-bold text-bordeaux-800">
                                                    {formatCurrency(p.total_value)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </>
        )}
      </div>
    </div>
  );
};

export default AdminHome;
