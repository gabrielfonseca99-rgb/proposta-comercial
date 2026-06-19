import React, { useState, useEffect } from 'react';
import { configService } from '../services/configService'; // Serviço Global Supabase
import { PricingConfig, User } from '../types';
import { Settings, Save, DollarSign, Users, RefreshCw, Percent, Loader2, Database } from 'lucide-react';
import { DEFAULT_CONFIG } from '../constants';

interface AdminDashboardProps {
  user: User;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Carrega configurações do Banco ao montar
  useEffect(() => {
    loadGlobalConfig();
  }, []);

  const loadGlobalConfig = async () => {
    setLoading(true);
    const data = await configService.fetchConfig();
    setConfig(data);
    setLoading(false);
  };

  const handleChange = (field: keyof PricingConfig, value: any) => {
    if (config) {
      setConfig({ ...config, [field]: value });
      setStatusMessage('');
    }
  };

  const handleDiscountChange = (index: number, value: number) => {
    if (config) {
      const newDiscounts = [...config.applicantDiscounts];
      newDiscounts[index] = value;
      setConfig({ ...config, applicantDiscounts: newDiscounts });
      setStatusMessage('');
    }
  };

  const handleSave = async () => {
    if (config) {
      setSaving(true);
      const result = await configService.updateConfig(config);
      setSaving(false);
      
      setStatusMessage(result.message);
      
      // Limpa mensagem após 3s
      if (result.success) {
        setTimeout(() => setStatusMessage(''), 3000);
      }
    }
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza? Isso restaurará os valores padrão na tela (salve para aplicar ao banco).')) {
      setConfig(DEFAULT_CONFIG);
      setStatusMessage('Valores padrão carregados. Clique em Salvar para persistir.');
    }
  };

  if (loading) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-bordeaux-800" />
              <p className="text-stone-600">Carregando configurações globais...</p>
          </div>
      );
  }

  if (!config) return <div className="p-8">Erro ao carregar configurações.</div>;

  const renderPriceInput = (label: string, field: keyof PricingConfig) => (
    <div className="bg-white p-4 rounded-lg border border-stone-200">
      <label className="block text-sm font-medium text-stone-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-2 text-stone-400">R$</span>
        <input
          type="number"
          value={config[field] as number}
          onChange={(e) => handleChange(field, parseFloat(e.target.value) || 0)}
          className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-md focus:ring-bordeaux-500 focus:border-bordeaux-500"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-serif text-bordeaux-900 font-bold flex items-center gap-3">
              <Settings className="w-8 h-8" />
              Configurações do Sistema
            </h1>
            <p className="mt-2 text-stone-600 flex items-center gap-2">
               <Database className="w-4 h-4"/>
               As alterações aqui impactam todos os consultores instantaneamente.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={handleReset}
              className="px-4 py-3 md:py-2 border border-stone-300 rounded-lg text-stone-600 hover:bg-stone-100 flex items-center justify-center gap-2 w-full md:w-auto"
            >
              <RefreshCw className="w-4 h-4" /> Restaurar Padrão
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-3 md:py-2 bg-bordeaux-800 text-white rounded-lg hover:bg-bordeaux-900 flex items-center justify-center gap-2 shadow-lg w-full md:w-auto disabled:opacity-70"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4" />}
              {saving ? 'Salvando...' : 'Salvar Globalmente'}
            </button>
          </div>
        </div>

        {statusMessage && (
            <div className={`mb-6 p-4 rounded-lg text-center font-bold ${statusMessage.includes('sucesso') ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-blue-50 text-blue-800'}`}>
                {statusMessage}
            </div>
        )}

        <div className="space-y-6">
          
          {/* Seção 1: Valores Base */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-4 bg-stone-100 border-b border-stone-200">
              <h2 className="font-bold text-stone-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5" /> Parâmetros Globais
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Valor Base (Honorários 1 Pessoa)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-stone-400">R$</span>
                  <input
                    type="number"
                    value={config.baseValue}
                    onChange={(e) => handleChange('baseValue', parseFloat(e.target.value))}
                    className="w-full pl-10 pr-3 py-2 border border-stone-300 rounded-md focus:ring-bordeaux-500 focus:border-bordeaux-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Taxa de Juros (Parcelamento)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={config.interestRate}
                    onChange={(e) => handleChange('interestRate', parseFloat(e.target.value))}
                    className="w-full pl-3 pr-8 py-2 border border-stone-300 rounded-md focus:ring-bordeaux-500 focus:border-bordeaux-500"
                  />
                  <span className="absolute right-3 top-2 text-stone-400">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Seção 2: Tabela de Descontos por Requerente */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-4 bg-stone-100 border-b border-stone-200">
               <h2 className="font-bold text-stone-800 flex items-center gap-2">
                <Percent className="w-5 h-5" /> Descontos por Quantidade de Requerentes
               </h2>
               <p className="text-xs text-stone-500 mt-1">Define o desconto aplicado sobre o valor base total (Valor Base x Nº Pessoas).</p>
            </div>
            <div className="p-6">
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {/* Loop para até 20 requerentes */}
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => {
                      const val = config.applicantDiscounts[num] || 0;
                      return (
                        <div key={num} className="bg-stone-50 p-2 rounded border border-stone-200">
                           <label className="block text-xs font-bold text-stone-600 mb-1 text-center">{num} {num === 1 ? 'Pessoa' : 'Pessoas'}</label>
                           <div className="relative">
                              <input 
                                type="number" 
                                step="0.01"
                                value={val}
                                onChange={(e) => handleDiscountChange(num, parseFloat(e.target.value))}
                                className="w-full text-center p-1 rounded border-stone-300 text-sm focus:ring-bordeaux-500 focus:border-bordeaux-500"
                              />
                              <span className="absolute right-4 top-1 text-xs text-stone-400">%</span>
                           </div>
                        </div>
                      );
                  })}
               </div>
            </div>
          </div>

          {/* Seção 3: Documentação e Serviços */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-4 bg-stone-100 border-b border-stone-200">
              <h2 className="font-bold text-stone-800 flex items-center gap-2">
                <Settings className="w-5 h-5" /> Tabela de Preços de Serviços
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
               {renderPriceInput('Nascita (Certidão Nascimento Italiana)', 'priceItalianBirth')}
               {renderPriceInput('Certidão de Casamento Italiana', 'priceItalianMarriage')}
               
               {renderPriceInput('Certidões Brasileiras (Geral)', 'priceBrazilianDocs')}
               
               {renderPriceInput('Ata Notarial (Pasta Paterna)', 'priceNotaryAct')}
               {renderPriceInput('CNN (Certidão Negativa)', 'priceCNN')}
               
               {renderPriceInput('Tradução Juramentada', 'translationPrice')}
               {renderPriceInput('Apostilamento', 'apostillePrice')}
               
               {renderPriceInput('DHL (Envio Internacional)', 'shippingPrice')}
               {renderPriceInput('Procurações', 'pricePOA')}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;