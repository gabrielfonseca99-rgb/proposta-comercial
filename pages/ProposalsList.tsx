import React, { useEffect, useState, useMemo } from 'react';
import { getProposals, deleteProposal } from '../services/proposalService';
import { SavedProposal, User, UserRole } from '../types';
import { formatCurrency } from '../utils/format';
import { FileText, Trash2, Calendar, User as UserIcon, Search, Loader2, Eye, RefreshCw, Lock, Download, Hash, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProposalsListProps {
  user: User;
}

const ProposalsList: React.FC<ProposalsListProps> = ({ user }) => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [consultantFilter, setConsultantFilter] = useState(''); 

  const navigate = useNavigate();
  
  // Verificação de Role para UI
  const isConsultant = user.role === UserRole.CONSULTANT;

  useEffect(() => {
    loadProposals();
  }, [user]);

  // Função: carregarHistorico (loadProposals)
  // Invoca o serviço que contém a lógica condicional de permissões
  const loadProposals = async () => {
    setLoading(true);
    // A segurança é garantida pelo servidor PHP agora, mas o fetch retorna { data, error }
    const result = await getProposals();
    if (result.data) {
      setProposals(result.data);
    } else {
      setProposals([]);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string, clientName: string) => {
    if (window.confirm(`Tem certeza que deseja apagar o histórico da proposta para "${clientName}"?`)) {
      // Como o id pode ser string mas o novo deleteProposal no template original espera um número.
      // Vamos assumir que é string ou passar o parse, por enquanto passo como any.
      const result = await deleteProposal(id as any);
      if (!result.error) {
        setProposals(prev => prev.filter(p => p.id !== id));
      } else {
        alert("Erro ao apagar: " + result.error);
      }
    }
  };

  const handleView = (proposal: SavedProposal) => {
    localStorage.setItem('temp_load_proposal', JSON.stringify(proposal.input_data));
    navigate('/consultant?load=true');
  };

  const handleDownload = (proposal: SavedProposal) => {
    localStorage.setItem('temp_load_proposal', JSON.stringify(proposal.input_data));
    navigate('/consultant?load=true&autoprint=true');
  };

  // Computa a lista de consultores disponíveis apenas se o usuário tiver permissão de ver outros
  const availableConsultants = useMemo(() => {
    const map = new Map();
    proposals.forEach(p => {
      // Se for consultor, essa lista conterá apenas ele mesmo (filtrado pelo backend)
      // Se for admin, conterá todos.
      if (!map.has(p.consultant_email)) {
        map.set(p.consultant_email, p.consultant_name || p.consultant_email);
      }
    });
    return Array.from(map.entries());
  }, [proposals]);

  // Lógica de Filtragem Visual (Frontend)
  const filteredProposals = proposals.filter(p => {
    // 1. Filtro de Texto (Cliente, ID)
    const matchesSearch = 
      p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Filtro de Consultor (Apenas se o Admin selecionou alguém no dropdown)
    // Se isConsultant for true, consultantFilter estará vazio ou oculto, então ignora.
    const matchesConsultant = consultantFilter === '' || p.consultant_email === consultantFilter;

    return matchesSearch && matchesConsultant;
  });

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif text-bordeaux-900 font-bold flex items-center gap-3">
              <FileText className="w-8 h-8" />
              Histórico de Propostas
            </h1>
            <p className="mt-2 text-stone-600 flex items-center gap-2">
              {isConsultant ? (
                <span className="flex items-center gap-1 text-sm bg-bordeaux-50 text-bordeaux-800 px-2 py-1 rounded-md border border-bordeaux-100">
                  <Lock className="w-3 h-3"/> Visualização Restrita: Apenas suas propostas.
                </span>
              ) : (
                <span className="flex items-center gap-1 text-sm bg-blue-50 text-blue-800 px-2 py-1 rounded-md border border-blue-100">
                  <Lock className="w-3 h-3"/> Acesso Admin: Visualização global.
                </span>
              )}
            </p>
          </div>
          
          <button 
            onClick={loadProposals}
            className="self-start md:self-center p-2 text-stone-500 hover:text-bordeaux-700 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors shadow-sm"
            title="Recarregar Lista"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* --- SYSTEM FILTERS BAR --- */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 mb-6 flex flex-col md:flex-row gap-4">
           
           {/* 
              REGRA DE NEGÓCIO (VISUAL):
              Oculta o Dropdown TOTALMENTE se for Consultor.
           */}
           {!isConsultant && (
             <div className="flex flex-col gap-1 md:w-1/3 animate-fade-in">
                <label className="text-xs font-bold uppercase text-stone-500 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filtrar por Consultor
                </label>
                <div className="relative">
                  <select
                    value={consultantFilter}
                    onChange={(e) => setConsultantFilter(e.target.value)}
                    className="w-full appearance-none rounded-lg border p-2.5 text-sm font-medium outline-none transition-colors bg-white text-stone-900 border-stone-300 focus:border-bordeaux-500 focus:ring-1 focus:ring-bordeaux-500"
                  >
                    <option value="">Todos os Consultores</option>
                    {availableConsultants.map(([email, name]) => (
                      <option key={email} value={email}>{name}</option>
                    ))}
                  </select>
                </div>
             </div>
           )}

           {/* Busca de Texto (Sempre visível) */}
           <div className="flex flex-col gap-1 flex-1">
              <label className="text-xs font-bold uppercase text-stone-500">Buscar Proposta</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                <input 
                  type="text" 
                  placeholder="Nome do cliente ou ID..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 pl-10 p-2.5 text-sm outline-none focus:border-bordeaux-500 focus:ring-1 focus:ring-bordeaux-500 transition-colors"
                />
              </div>
           </div>
        </div>

        {/* Table */}
        <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-stone-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-stone-200">
              <thead className="bg-stone-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-stone-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-stone-500 uppercase tracking-wider">Nome da Proposta</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-stone-500 uppercase tracking-wider">Data Criação</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-stone-500 uppercase tracking-wider">Consultor</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-stone-500 uppercase tracking-wider">Valor Total</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-stone-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-stone-200">
                {loading ? (
                   <tr>
                     <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                        <div className="flex justify-center items-center gap-2">
                           <Loader2 className="w-5 h-5 animate-spin"/> Carregando histórico...
                        </div>
                     </td>
                   </tr>
                ) : filteredProposals.length === 0 ? (
                   <tr>
                     <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="w-8 h-8 text-stone-300" />
                          <p>Nenhuma proposta encontrada com os filtros atuais.</p>
                        </div>
                     </td>
                   </tr>
                ) : (
                  filteredProposals.map((proposal) => (
                    <tr key={proposal.id} className="hover:bg-stone-50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-stone-400">
                        <div className="flex items-center gap-1" title={`ID Completo: ${proposal.id}`}>
                           <Hash className="w-3 h-3" />
                           {proposal.id.substring(0, 8)}...
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-stone-900">
                         {proposal.client_name} - Cidadania Italiana - {new Date(proposal.input_data.proposalDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-stone-400" />
                          {new Date(proposal.created_at).toLocaleDateString('pt-BR')}
                          <span className="text-xs text-stone-400 ml-1">
                            {new Date(proposal.created_at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-600">
                         <div className="flex items-center gap-2">
                            <UserIcon className="w-3 h-3 text-stone-400" />
                            {proposal.consultant_name || 'Desconhecido'}
                         </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-bordeaux-800">
                        {formatCurrency(proposal.total_value)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-3">
                          <button 
                            onClick={() => handleDownload(proposal)}
                            className="text-bordeaux-600 hover:text-bordeaux-800 p-2 hover:bg-bordeaux-50 rounded-full transition-colors"
                            title="Baixar PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          <button 
                            onClick={() => handleView(proposal)}
                            className="text-stone-500 hover:text-stone-700 p-2 hover:bg-stone-100 rounded-full transition-colors"
                            title="Visualizar / Editar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button 
                            onClick={() => handleDelete(proposal.id, proposal.client_name)}
                            className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                            title="Apagar do Histórico"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProposalsList;