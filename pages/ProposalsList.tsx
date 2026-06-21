import React, { useEffect, useState, useMemo } from 'react';
import { getProposals, deleteProposal } from '../services/proposalService';
import { SavedProposal, User, UserRole } from '../types';
import { formatCurrency } from '../utils/format';
import { FileText, Trash2, Calendar, User as UserIcon, Search, Loader2, Eye, RefreshCw, Lock, Download, Hash, Filter, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProposalPreview from '../components/ProposalPreview';

interface ProposalsListProps {
  user: User;
  layout?: 'page' | 'embedded';
  startDate?: string;
  endDate?: string;
}

const ProposalsList: React.FC<ProposalsListProps> = ({ user, layout = 'page', startDate, endDate }) => {
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingProposal, setViewingProposal] = useState<SavedProposal | null>(null);
  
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
  const [itemToDelete, setItemToDelete] = useState<{ id: string, name: string } | null>(null);

  // Invoca o serviço que contém a lógica condicional de permissões
  const loadProposals = async () => {
    setLoading(true);
    const result = await getProposals();
    if (result.data) {
      setProposals(result.data);
    } else {
      setProposals([]);
    }
    setLoading(false);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    const result = await deleteProposal(itemToDelete.id as any);
    if (!result.error) {
      setProposals(prev => prev.filter(p => p.id !== itemToDelete.id));
    } else {
      // Usar console ou um estado de erro, como preferir. Por enquanto, se falhar loga no console.
      console.error("Erro ao apagar:", result.error);
    }
    setItemToDelete(null);
  };

  const handleDelete = (id: string, clientName: string) => {
    // Agora usamos nosso modal em vez de window.confirm
    setItemToDelete({ id, name: clientName });
  };

  const handleView = (proposal: SavedProposal) => {
    setViewingProposal(proposal);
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
    // Se for consultor, força o filtro por si mesmo
    if (isConsultant && p.consultant_email !== user.email) {
      return false;
    }

    // 1. Filtro de Texto (Cliente, ID)
    const matchesSearch = 
      p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Filtro de Consultor (Apenas se o Admin selecionou alguém no dropdown)
    // Se isConsultant for true, consultantFilter estará vazio ou oculto, então ignora.
    const matchesConsultant = consultantFilter === '' || p.consultant_email === consultantFilter;

    // 3. Filtro por data do dashboard (opcional se fornecido externamente)
    if (startDate && endDate) {
      const dateStr = p.created_at || p.input_data?.proposalDate;
      if (!dateStr) {
        return false;
      }
      const d = dateStr.split(' ')[0].split('T')[0];
      if (d < startDate || d > endDate) {
        return false;
      }
    }

    return matchesSearch && matchesConsultant;
  });

  return (
    <div className={layout === 'page' ? "min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8 dark:bg-stone-900 transition-colors" : "w-full"}>
      <div className={layout === 'page' ? "max-w-6xl mx-auto" : "w-full"}>
        
        {layout === 'page' && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-serif text-stone-900 dark:text-white font-bold flex items-center gap-3">
                <FileText className="w-8 h-8 text-bordeaux-800 dark:text-bordeaux-400" />
                Histórico de Propostas
              </h1>
              <div className="mt-4 flex items-center gap-2">
                {isConsultant ? (
                  <span className="flex items-center gap-1 text-sm bg-bordeaux-50 dark:bg-bordeaux-900/30 text-bordeaux-800 dark:text-bordeaux-400 px-3 py-1.5 rounded-full border border-bordeaux-100 dark:border-bordeaux-800/50 font-medium">
                    <Lock className="w-4 h-4"/> Visualização Restrita: Apenas suas propostas.
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-800/50 font-medium">
                    <Lock className="w-4 h-4"/> Acesso Admin: Visualização global.
                  </span>
                )}
              </div>
            </div>
            
            <button 
              onClick={loadProposals}
              className="self-start md:self-center p-3 text-stone-500 dark:text-stone-400 hover:text-bordeaux-700 dark:hover:text-bordeaux-400 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors shadow-sm"
              title="Recarregar Lista"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}

        {/* --- SYSTEM FILTERS BAR --- */}
        <div className="bg-white dark:bg-stone-800 p-4 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 mb-6 flex flex-col md:flex-row gap-4">
           
           {/* 
              REGRA DE NEGÓCIO (VISUAL):
              Oculta o Dropdown TOTALMENTE se for Consultor.
           */}
           {!isConsultant && (
             <div className="flex flex-col gap-1 md:w-1/3 animate-fade-in">
                <label className="text-xs font-bold uppercase text-stone-500 dark:text-stone-400 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filtrar por Consultor
                </label>
                <div className="relative">
                  <select
                    value={consultantFilter}
                    onChange={(e) => setConsultantFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border p-2.5 text-sm font-medium outline-none transition-colors bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white border-stone-200 dark:border-stone-700 focus:border-bordeaux-500 focus:ring-1 focus:ring-bordeaux-500"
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
           <div className="flex flex-col gap-2 flex-1">
              <label className="text-xs font-bold uppercase text-stone-500 dark:text-stone-400 tracking-wider">Buscar Proposta</label>
              <div className="relative">
                <Search className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
                <input 
                  type="text" 
                  placeholder="Nome do cliente ou ID..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 pl-11 p-3 text-sm outline-none focus:border-bordeaux-500 focus:ring-1 focus:ring-bordeaux-500 transition-colors text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 font-medium"
                />
              </div>
           </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-stone-800 shadow-sm rounded-[2rem] overflow-hidden border border-stone-100 dark:border-stone-700 pb-2">
          <div className="overflow-x-auto overflow-y-auto max-h-[380px] custom-scrollbar">
            <table className="min-w-full divide-y divide-stone-100 dark:divide-stone-700">
              <thead className="bg-stone-50/50 dark:bg-stone-900/50 sticky top-0 z-10">
                <tr>
                  <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">ID</th>
                  <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">Nome da Proposta</th>
                  <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">Data Criação</th>
                  <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">Consultor</th>
                  <th className="px-8 py-5 text-left text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">Valor Total</th>
                  <th className="px-8 py-5 text-right text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider backdrop-blur-md bg-stone-50/90 dark:bg-stone-900/90">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-stone-800 divide-y divide-stone-100 dark:divide-stone-700/50">
                {loading ? (
                   <tr>
                     <td colSpan={6} className="px-8 py-16 text-center text-stone-500 dark:text-stone-400">
                        <div className="flex justify-center items-center gap-3">
                           <Loader2 className="w-5 h-5 animate-spin"/> Carregando histórico...
                        </div>
                     </td>
                   </tr>
                ) : filteredProposals.length === 0 ? (
                   <tr>
                     <td colSpan={6} className="px-8 py-16 text-center text-stone-500 dark:text-stone-400">
                        <div className="flex flex-col items-center gap-3">
                          <FileText className="w-8 h-8 text-stone-300 dark:text-stone-600" />
                          <p>Nenhuma proposta encontrada com os filtros atuais.</p>
                        </div>
                     </td>
                   </tr>
                ) : (
                  filteredProposals.map((proposal) => (
                    <tr key={proposal.id} className="hover:bg-stone-50 dark:hover:bg-stone-700/30 transition-colors group">
                      <td className="px-8 py-5 whitespace-nowrap text-xs font-mono text-stone-400 dark:text-stone-500">
                        <div className="flex items-center gap-1" title={`ID Completo: ${proposal.id}`}>
                           <Hash className="w-3 h-3 text-stone-300 dark:text-stone-600" />
                           {proposal.id.substring(0, 8)}...
                        </div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-stone-900 dark:text-white">
                         {proposal.client_name} - Cidadania Italiana - {new Date(proposal.input_data.proposalDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-stone-600 dark:text-stone-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                          {new Date(proposal.created_at).toLocaleDateString('pt-BR')}
                          <span className="text-xs text-stone-400 dark:text-stone-500 ml-1">
                            {new Date(proposal.created_at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-stone-600 dark:text-stone-400">
                         <div className="flex items-center gap-2">
                            <UserIcon className="w-3 h-3 text-stone-400 dark:text-stone-500" />
                            {proposal.consultant_name || 'Desconhecido'}
                         </div>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm font-black text-bordeaux-800 dark:text-bordeaux-400">
                        {formatCurrency(proposal.total_value)}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleDownload(proposal)}
                            className="text-bordeaux-600 dark:text-bordeaux-400 hover:text-bordeaux-800 dark:hover:text-bordeaux-300 p-2 hover:bg-bordeaux-50 dark:hover:bg-bordeaux-900/30 rounded-xl transition-colors"
                            title="Baixar PDF"
                          >
                            <Download className="w-5 h-5" />
                          </button>

                          <button 
                            onClick={() => handleView(proposal)}
                            className="text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-white p-2 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-xl transition-colors"
                            title="Visualizar / Editar"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          
                          <button 
                            onClick={() => handleDelete(proposal.id, proposal.client_name)}
                            className="text-stone-400 dark:text-stone-500 hover:text-red-600 dark:hover:text-red-400 p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-colors"
                            title="Apagar do Histórico"
                          >
                            <Trash2 className="w-5 h-5" />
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

      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-xl p-8 max-w-sm w-full border border-stone-100 dark:border-stone-700 mx-auto" onClick={(e) => e.stopPropagation()}>
             <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 mb-4 mx-auto">
                <Trash2 className="w-6 h-6" />
             </div>
             
             <h3 className="text-xl font-serif font-bold text-stone-900 dark:text-white text-center mb-2">Excluir Proposta</h3>
             <p className="text-stone-500 dark:text-stone-400 text-center mb-6">
                Deseja apagar a proposta de <br/>
                <strong className="text-stone-800 dark:text-white">{itemToDelete.name}</strong>?
             </p>
             <div className="flex flex-col gap-3">
               <button 
                 onClick={confirmDelete}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors w-full"
               >
                 Excluir
               </button>
               <button 
                 onClick={() => setItemToDelete(null)}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 transition-colors w-full"
               >
                 Cancelar
               </button>
             </div>
          </div>
        </div>
      )}

      {/* VIEW PROPOSAL MODAL */}
      {viewingProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md animate-fade-in p-4 overflow-y-auto">
           <div className="relative w-full max-w-6xl my-auto animate-slide-up-fade">
             {/* Close button */}
             <button 
               onClick={() => setViewingProposal(null)}
               className="absolute -top-12 right-0 md:-right-12 text-white/50 hover:text-white bg-stone-800/20 hover:bg-stone-800/50 rounded-full p-2 backdrop-blur-sm transition-all shadow-xl"
             >
               <X className="w-6 h-6" />
             </button>
             
             {/* Content: reuses ProposalPreview */}
             <div className="h-[85vh] overflow-y-auto bg-stone-50 rounded-[2rem] shadow-2xl">
               <ProposalPreview 
                 input={viewingProposal.input_data} 
                 totals={viewingProposal.totals_data} 
                 onBack={() => setViewingProposal(null)} 
               />
             </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default ProposalsList;