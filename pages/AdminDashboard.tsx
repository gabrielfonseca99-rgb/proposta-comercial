import React, { useState, useEffect } from 'react';
import { configService, MultiCompanyConfig } from '../services/configService'; // Serviço Global Supabase
import { PricingConfig, User, CompanyContext } from '../types';
import { Settings, Save, DollarSign, Users, RefreshCw, Percent, Loader2, Database, Building2 } from 'lucide-react';
import { DEFAULT_CONFIG } from '../constants';

interface AdminDashboardProps {
  user: User;
}

const companies = [
  { id: 'cidadania_italiana', context: 'italia', name: 'Cidadania Italiana', icon: '🇮🇹' },
  { id: 'cidadania_portuguesa', context: 'portugal', name: 'Cidadania Portuguesa', icon: '🇵🇹' }
];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [multiConfig, setMultiConfig] = useState<MultiCompanyConfig | null>(null);
  const [selectedContext, setSelectedContext] = useState<CompanyContext>('italia');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  // Carrega configurações do Banco ao montar
  useEffect(() => {
    loadGlobalConfig();
  }, []);

  const loadGlobalConfig = async () => {
    setLoading(true);
    const data = await configService.fetchConfig();
    setMultiConfig(data);
    setLoading(false);
  };

  const handleChange = (field: keyof PricingConfig, value: any) => {
    if (multiConfig) {
      setMultiConfig({ 
        ...multiConfig, 
        [selectedContext]: { ...multiConfig[selectedContext], [field]: value }
      });
      setStatusMessage('');
    }
  };

  const handleDiscountChange = (index: number, value: number) => {
    if (multiConfig) {
      const newDiscounts = [...multiConfig[selectedContext].applicantDiscounts];
      newDiscounts[index] = value;
      setMultiConfig({ 
        ...multiConfig, 
        [selectedContext]: { ...multiConfig[selectedContext], applicantDiscounts: newDiscounts } 
      });
      setStatusMessage('');
    }
  };

  const handleSave = async () => {
    if (multiConfig) {
      setSaving(true);
      const result = await configService.updateConfig(multiConfig);
      setSaving(false);
      
      setStatusMessage(result.message);
      
      // Limpa mensagem após 3s
      if (result.success) {
        setTimeout(() => setStatusMessage(''), 3000);
      }
    }
  };

  const confirmReset = () => {
    if(multiConfig) {
        setMultiConfig({
            ...multiConfig,
            [selectedContext]: { ...DEFAULT_CONFIG }
        });
        setStatusMessage('Valores padrão carregados para esta empresa. Clique em Salvar para persistir.');
        setShowResetModal(false);
    }
  };

  if (loading) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-bordeaux-800" />
              <p className="text-stone-600">Carregando configurações das empresas...</p>
          </div>
      );
  }

  if (!multiConfig) return <div className="p-8">Erro ao carregar configurações.</div>;

  const config = multiConfig[selectedContext];

  const renderPriceInput = (label: string, field: keyof PricingConfig) => (
    <div className="bg-white dark:bg-stone-800 p-4 rounded-xl border border-stone-200 dark:border-stone-700 shadow-sm transition-colors hover:border-bordeaux-200 dark:hover:border-bordeaux-800">
      <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-3">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-3 text-stone-400 font-medium">R$</span>
        <input
          type="number"
          value={config[field] as number}
          onChange={(e) => handleChange(field, parseFloat(e.target.value) || 0)}
          className="w-full pl-12 pr-4 py-3 border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white rounded-xl focus:ring-bordeaux-500 focus:border-bordeaux-500 transition-colors font-medium shadow-inner"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-4xl font-serif text-stone-900 dark:text-white font-bold flex items-center gap-3">
              <Settings className="w-8 h-8 text-bordeaux-800 dark:text-bordeaux-400" />
              Configurações do Sistema
            </h1>
            <p className="mt-2 text-stone-600 dark:text-stone-400 flex items-center gap-2 font-medium">
               <Database className="w-4 h-4"/>
               Ajuste valores base e honorários para {companies.find(c => c.context === selectedContext)?.name}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowResetModal(true)}
              className="px-6 py-3 border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl text-stone-600 dark:text-stone-300 font-bold hover:bg-stone-100 dark:hover:bg-stone-700 flex items-center justify-center gap-2 w-full md:w-auto transition-colors shadow-sm"
            >
              <RefreshCw className="w-5 h-5" /> Restaurar Padrão
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-bordeaux-800 text-white font-bold rounded-xl hover:bg-bordeaux-900 flex items-center justify-center gap-2 shadow-md w-full md:w-auto disabled:opacity-70 transition-colors"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin"/> : <Save className="w-5 h-5" />}
              {saving ? 'Salvando...' : 'Salvar Globalmente'}
            </button>
          </div>
        </div>

        {/* Company Selector */}
        <div className="mb-8 flex overflow-x-auto pb-4 gap-2 no-scrollbar">
          {companies.map(comp => (
             <button 
               key={comp.context}
               onClick={() => setSelectedContext(comp.context as CompanyContext)}
               className={`flex-shrink-0 flex items-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all ${
                 selectedContext === comp.context 
                   ? 'bg-white dark:bg-stone-800 text-bordeaux-800 dark:text-bordeaux-400 shadow-md border-b-4 border-bordeaux-600 dark:border-bordeaux-500 translate-y-[-2px]' 
                   : 'bg-stone-200 dark:bg-stone-800/50 text-stone-500 dark:text-stone-400 hover:bg-stone-300 dark:hover:bg-stone-700'
               }`}
             >
               <span className="text-xl">{comp.icon}</span>
               {comp.name}
             </button>
          ))}
        </div>

        {statusMessage && (
            <div className={`mb-8 p-4 rounded-xl text-center font-bold shadow-sm ${statusMessage.includes('sucesso') ? 'bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800/50' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50'}`}>
                {statusMessage}
            </div>
        )}

        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Seção 1: Valores Base */}
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 overflow-hidden">
            <div className="p-6 bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-700">
              <h2 className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" /> Parâmetros Globais
              </h2>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Valor Base (Honorários 1 Pessoa)</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-stone-400 font-medium">R$</span>
                  <input
                    type="number"
                    value={config.baseValue}
                    onChange={(e) => handleChange('baseValue', parseFloat(e.target.value))}
                    className="w-full pl-12 pr-4 py-3 border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white rounded-xl focus:ring-bordeaux-500 focus:border-bordeaux-500 transition-colors font-medium shadow-sm"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">Taxa de Juros (Parcelamento)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={config.interestRate}
                    onChange={(e) => handleChange('interestRate', parseFloat(e.target.value))}
                    className="w-full pl-4 pr-10 py-3 border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white rounded-xl focus:ring-bordeaux-500 focus:border-bordeaux-500 transition-colors font-medium shadow-sm"
                  />
                  <span className="absolute right-4 top-3 text-stone-400 font-medium">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Seção 2: Tabela de Descontos por Requerente */}
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 overflow-hidden">
            <div className="p-6 bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-700">
               <h2 className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Percent className="w-6 h-6 text-bordeaux-800 dark:text-bordeaux-400" /> Descontos por Quantidade de Requerentes
               </h2>
               <p className="text-sm text-stone-500 dark:text-stone-400 mt-2 font-medium">Define o desconto aplicado sobre o valor base total (Valor Base x Nº Pessoas).</p>
            </div>
            <div className="p-8">
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {/* Loop para até 20 requerentes */}
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => {
                      const val = config.applicantDiscounts[num] || 0;
                      return (
                        <div key={num} className="bg-stone-50 dark:bg-stone-900 p-3 rounded-xl border border-stone-200 dark:border-stone-700 shadow-sm">
                           <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 mb-2 text-center uppercase tracking-wider">{num} {num === 1 ? 'Pessoa' : 'Pessoas'}</label>
                           <div className="relative">
                              <input 
                                type="number" 
                                step="0.01"
                                value={val}
                                onChange={(e) => handleDiscountChange(num, parseFloat(e.target.value))}
                                className="w-full text-center p-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white text-sm font-bold focus:ring-bordeaux-500 focus:border-bordeaux-500 transition-colors"
                              />
                              <span className="absolute right-3 top-2 text-xs text-stone-400 font-bold">%</span>
                           </div>
                        </div>
                      );
                  })}
               </div>
            </div>
          </div>

          {/* Seção 3: Documentação e Serviços */}
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 overflow-hidden">
            <div className="p-6 bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-700">
              <h2 className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Settings className="w-6 h-6 text-stone-500 dark:text-stone-400" /> Tabela de Preços de Serviços
              </h2>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
               {renderPriceInput(selectedContext === 'italia' ? 'Nascita (Certidão Nascimento Italiana)' : 'Assento de Nascimento (PT)', 'priceItalianBirth')}
               {renderPriceInput(selectedContext === 'italia' ? 'Certidão de Casamento Italiana' : 'Assento de Casamento (PT)', 'priceItalianMarriage')}
               
               {renderPriceInput('Certidões Brasileiras (Geral)', 'priceBrazilianDocs')}
               
               {renderPriceInput(selectedContext === 'italia' ? 'Ata Notarial (Pasta Paterna)' : 'Ata Notarial / Processos', 'priceNotaryAct')}
               {renderPriceInput(selectedContext === 'italia' ? 'CNN (Certidão Negativa)' : 'Outras Certidões Específicas', 'priceCNN')}
               
               {renderPriceInput('Tradução Juramentada', 'translationPrice')}
               {renderPriceInput('Apostilamento', 'apostillePrice')}
               
               {renderPriceInput('DHL (Envio Internacional)', 'shippingPrice')}
               {renderPriceInput('Procurações', 'pricePOA')}
            </div>
          </div>

        </div>
      </div>

      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-stone-800 rounded-[2rem] shadow-xl p-8 max-w-sm w-full border border-stone-100 dark:border-stone-700 text-center">
             <div className="flex items-center justify-center w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-700 text-stone-600 dark:text-stone-300 mb-4 mx-auto">
                <RefreshCw className="w-6 h-6" />
             </div>
             <h3 className="text-xl font-serif font-bold text-stone-900 dark:text-white mb-2">Restaurar Padrão</h3>
             <p className="text-stone-500 dark:text-stone-400 mb-8 font-medium">
                Tem certeza? Isso restaurará os valores padrão na tela (basta salvar para aplicar ao banco).
             </p>
             <div className="flex flex-col gap-3">
               <button 
                 onClick={confirmReset}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-white bg-bordeaux-600 hover:bg-bordeaux-700 transition-colors w-full shadow-md"
               >
                 Restaurar
               </button>
               <button 
                 onClick={() => setShowResetModal(false)}
                 className="px-4 py-3 rounded-2xl text-sm font-bold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 transition-colors w-full"
               >
                 Cancelar
               </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;