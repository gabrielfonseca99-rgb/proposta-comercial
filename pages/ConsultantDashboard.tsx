
import React, { useState, useEffect } from 'react';
import { configService } from '../services/configService'; // Importa Serviço Global
import { ProposalInput, ProposalTotals, PricingConfig, User } from '../types';
import PreviewCard from '../components/PreviewCard';
import ProposalPreview from '../components/ProposalPreview';
import { formatCurrency } from '../utils/format';
import { Users, FileText, Stamp, Globe, Truck, DollarSign, Link as LinkIcon, Calendar, CreditCard, CheckCircle, FileCheck, Loader2, Wifi, WifiOff, Calculator, Edit3 } from 'lucide-react';
import { DEFAULT_CONFIG } from '../constants';
import { saveProposal } from '../services/proposalService';
import { useLocation, useNavigate } from 'react-router-dom';

interface ConsultantDashboardProps {
  user?: User; 
}

const ConsultantDashboard: React.FC<ConsultantDashboardProps> = ({ user }) => {
  // Estado para a config, iniciando vazia ou padrão
  const [config, setConfig] = useState<PricingConfig>(DEFAULT_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true); // Controle de carregamento inicial
  const [configSource, setConfigSource] = useState<'db' | 'local'>('local'); // Rastreia origem dos dados

  const location = useLocation();
  const navigate = useNavigate();
  
  // State for Navigation: Form vs Preview
  const [showPreview, setShowPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoPrint, setAutoPrint] = useState(false); 

  // Função para obter a data atual no fuso de Brasília (UTC-3)
  const getBrasiliaDate = () => {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const brDate = new Date(utc + (3600000 * -3));
    return brDate.toISOString().split('T')[0];
  };

  // Form Data State
  const [input, setInput] = useState<ProposalInput>({
    clientName: '',
    proposalDate: getBrasiliaDate(),
    consultantName: user?.name || '', 
    numberOfApplicants: 1,
    
    // Configuração de Modo
    calculationMode: 'auto',
    manualCashValue: 0,

    // Novos campos zerados
    qtyItalianBirth: 0,
    qtyItalianMarriage: 0,
    qtyBrazilianDocs: 0,
    qtyNotaryAct: 0,
    qtyCNN: 0,
    qtyPOA: 0,
    qtyApostille: 0,
    qtyTranslation: 0,
    qtyShipping: 0,
    
    discount: 0,
    paymentLink: '',
    payment12x: { active: true, value: '' }, 
    payment24x: { active: false, value: '' },
    payment36x: { active: false, value: '' },
    payment12xDownPayment: 0,
    payment24xDownPayment: 0,
    payment36xDownPayment: 0 
  });

  const [totals, setTotals] = useState<ProposalTotals>({
    grossTotal: 0,
    displayedGrossTotal: 0,
    cashTotal: 0,
    installmentTotal: 0
  });

  // Efeito 1: Carrega Configurações Globais ao montar o componente
  useEffect(() => {
    const initConfig = async () => {
        setLoadingConfig(true);
        try {
          const globalConfig = await configService.fetchConfig();
          // Verifica se carregou valores diferentes do padrão (indica sucesso do DB)
          if (JSON.stringify(globalConfig) !== JSON.stringify(DEFAULT_CONFIG)) {
             setConfigSource('db');
          }
          setConfig(globalConfig);
        } catch (e) {
          console.error("Falha ao carregar config, usando padrão", e);
          setConfig(DEFAULT_CONFIG);
          setConfigSource('local');
        } finally {
          setLoadingConfig(false);
        }
    };
    initConfig();
  }, []);

  useEffect(() => {
    if (user?.name && !input.consultantName) {
      handleInputChange('consultantName', user.name);
    }
  }, [user]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('load') === 'true') {
      const savedData = localStorage.getItem('temp_load_proposal');
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          setInput({
            ...parsed,
            consultantName: user?.name || parsed.consultantName,
            // Mantém compatibilidade com propostas antigas
            calculationMode: parsed.calculationMode || 'auto',
            manualCashValue: parsed.manualCashValue || 0,
            qtyItalianBirth: parsed.qtyItalianBirth || 0,
            qtyItalianMarriage: parsed.qtyItalianMarriage || 0,
            qtyBrazilianDocs: parsed.qtyBrazilianDocs || 0,
            qtyNotaryAct: parsed.qtyNotaryAct || 0,
            qtyCNN: parsed.qtyCNN || 0,
            qtyPOA: parsed.qtyPOA || 0,
          });
          localStorage.removeItem('temp_load_proposal');
          
          if (params.get('autoprint') === 'true') {
            setShowPreview(true);
            setAutoPrint(true);
          }
          
          navigate('/consultant', { replace: true });
        } catch (e) {
          console.error("Erro ao carregar proposta", e);
        }
      }
    }
  }, [location, navigate, user]);

  useEffect(() => {
    // Só calcula se a config já foi carregada
    if(loadingConfig) return;

    let cash = 0;
    let gross = 0;

    // --- CÁLCULO DE SERVIÇOS (COMUM A AMBOS OS MODOS AGORA) ---
    // A soma das documentações acontece independente do modo
    const servicesTotal = 
      (Number(input.qtyItalianBirth) * Number(config.priceItalianBirth)) +
      (Number(input.qtyItalianMarriage) * Number(config.priceItalianMarriage)) +
      (Number(input.qtyBrazilianDocs) * Number(config.priceBrazilianDocs)) +
      (Number(input.qtyNotaryAct) * Number(config.priceNotaryAct)) +
      (Number(input.qtyCNN) * Number(config.priceCNN)) +
      (Number(input.qtyPOA) * Number(config.pricePOA)) +
      (Number(input.qtyApostille) * Number(config.apostillePrice)) +
      (Number(input.qtyTranslation) * Number(config.translationPrice)) +
      (Number(input.qtyShipping) * Number(config.shippingPrice));

    // --- LÓGICA DE CÁLCULO ---
    if (input.calculationMode === 'manual') {
        // MODO MANUAL:
        // O input 'manualCashValue' agora representa os HONORÁRIOS BASE.
        // O valor Total será: Honorários Manuais + Serviços Calculados.
        const manualBase = Number(input.manualCashValue) || 0;
        
        cash = manualBase + servicesTotal;
        gross = cash; // Simplificação para manter coerência no manual
    } else {
        // MODO AUTOMÁTICO (Lógica Original)
        const count = Number(input.numberOfApplicants) || 1;
        const discounts = config.applicantDiscounts || DEFAULT_CONFIG.applicantDiscounts;
        
        const discountPercent = Number(discounts[count] !== undefined 
        ? discounts[count] 
        : (discounts[discounts.length - 1] || 0));

        const honoraryTotal = Number(config.baseValue) * count * (1 - (discountPercent / 100));

        gross = Number(honoraryTotal) + Number(servicesTotal);
        
        // Valor à vista real
        cash = gross - Number(input.discount);
    }

    // --- LÓGICA COMUM (Parcelamento e Exibição) ---
    // O Valor "De" (Bruto Exibido) é SEMPRE 20% maior que o valor à vista final
    const displayedGross = cash * 1.20; 
    
    const installmentTotalFull = cash * (1 + (Number(config.interestRate) / 100));

    setTotals({
      grossTotal: Math.max(0, gross),
      displayedGrossTotal: Math.max(0, displayedGross),
      cashTotal: Math.max(0, cash),
      installmentTotal: Math.max(0, installmentTotalFull)
    });

    // Cálculos de Parcelamento
    const downPayment12 = Number(input.payment12xDownPayment);
    const amountToFinance12 = Math.max(0, cash - downPayment12);
    const totalWithInterest12 = amountToFinance12 * (1 + (Number(config.interestRate) / 100));
    const val12 = totalWithInterest12 / 12;

    const downPayment24 = Number(input.payment24xDownPayment);
    const amountToFinance24 = Math.max(0, cash - downPayment24);
    const totalWithInterest24 = amountToFinance24 * (1 + (Number(config.interestRate) / 100));
    const val24 = totalWithInterest24 / 24;

    const downPayment36 = Number(input.payment36xDownPayment);
    const amountToFinance36 = Math.max(0, cash - downPayment36);
    const totalWithInterest36 = amountToFinance36 * (1 + (Number(config.interestRate) / 100));
    const val36 = totalWithInterest36 / 36;
    
    const str12 = downPayment12 > 0
      ? `Entrada de ${formatCurrency(downPayment12)} + 12x de ${formatCurrency(val12)}`
      : `12x de ${formatCurrency(val12)}`;

    const str24 = downPayment24 > 0
      ? `Entrada de ${formatCurrency(downPayment24)} + 24x de ${formatCurrency(val24)}`
      : `24x de ${formatCurrency(val24)}`;

    const str36 = downPayment36 > 0 
      ? `Entrada de ${formatCurrency(downPayment36)} + 36x de ${formatCurrency(val36)}`
      : `36x de ${formatCurrency(val36)}`;

    setInput(prev => {
        if (
            prev.payment12x.value === str12 && 
            prev.payment24x.value === str24 && 
            prev.payment36x.value === str36
        ) return prev;

        return {
            ...prev,
            payment12x: { ...prev.payment12x, value: str12 },
            payment24x: { ...prev.payment24x, value: str24 },
            payment36x: { ...prev.payment36x, value: str36 }
        }
    });

  }, [
    input.qtyItalianBirth, input.qtyItalianMarriage, input.qtyBrazilianDocs, 
    input.qtyNotaryAct, input.qtyCNN, input.qtyPOA,
    input.qtyApostille, input.qtyTranslation, input.qtyShipping,
    input.discount, input.payment12xDownPayment, input.payment24xDownPayment, input.payment36xDownPayment, 
    input.numberOfApplicants,
    input.calculationMode, // Dependência adicionada
    input.manualCashValue, // Dependência adicionada
    config,
    loadingConfig
  ]);

  const handleInputChange = (field: keyof ProposalInput, value: any) => {
    setInput(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentOptionActive = (option: 'payment24x' | 'payment36x', checked: boolean) => {
    setInput(prev => ({
      ...prev,
      [option]: { ...prev[option], active: checked }
    }));
  };

  const handleGenerate = async () => {
    if (!input.clientName) {
      alert("Por favor, preencha o nome do cliente.");
      return;
    }

    if (user) {
      setIsGenerating(true);
      const proposalData = {
        input_data: input,
        totals_data: totals,
        consultant_email: user.email,
        consultant_name: user.name,
        client_name: input.clientName,
        total_value: totals.cashTotal
      };
      const result = await saveProposal(proposalData);
      setIsGenerating(false);

      if (result.error) {
        console.error("Erro ao salvar histórico automaticamente:", result.error);
      }
    }

    window.scrollTo(0, 0);
    setShowPreview(true);
    setAutoPrint(false);
  };

  // Loader de Bloqueio enquanto busca config
  if (loadingConfig) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
              <Loader2 className="w-12 h-12 animate-spin text-bordeaux-800 mb-4" />
              <h2 className="text-xl font-serif text-bordeaux-900">Sincronizando Preços...</h2>
              <p className="text-stone-500">Buscando tabela atualizada do sistema.</p>
          </div>
      );
  }

  if (showPreview) {
    return (
      <ProposalPreview 
        input={input} 
        totals={totals} 
        onBack={() => setShowPreview(false)} 
        autoPrint={autoPrint} 
      />
    );
  }

  const activeInstallments: string[] = [];
  activeInstallments.push(input.payment12x.value);
  if (input.payment24x.active) activeInstallments.push(input.payment24x.value);
  if (input.payment36x.active) activeInstallments.push(input.payment36x.value);

  const lbl = config.labels;

  // Helper para renderizar campos de quantidade
  const renderQtyInput = (
    field: keyof ProposalInput, 
    label: string, 
    price: number,
    icon: React.ReactNode
  ) => (
    <div className="flex flex-col">
      <label className="block text-sm font-medium text-stone-700 mb-1 truncate" title={label}>{label}</label>
      <div className="relative">
        <input 
          type="number" 
          min="0"
          value={input[field] as number}
          onChange={(e) => handleInputChange(field, parseInt(e.target.value) || 0)}
          className="w-full pl-9 rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-stone-900"
        />
        <div className="absolute left-2.5 top-2.5 text-stone-400">
           {icon}
        </div>
      </div>
      <p className="text-xs text-stone-500 mt-1 text-right">
        {price === 0 ? 'Sem custo' : formatCurrency(price)}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif text-bordeaux-900 font-bold">Nova Proposta</h1>
            <div className="flex items-center gap-4 mt-1">
               <p className="text-stone-500 text-sm">Logado como: <strong className="text-bordeaux-800">{user?.name}</strong></p>
               
               {/* INDICADOR DE STATUS DA TABELA */}
               {configSource === 'db' ? (
                 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-bold border border-green-200" title="Preços carregados do Banco de Dados">
                   <Wifi className="w-3 h-3" /> Tabela Sincronizada
                 </span>
               ) : (
                 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-xs font-bold border border-stone-300" title="Usando tabela padrão (offline)">
                   <WifiOff className="w-3 h-3" /> Modo Offline
                 </span>
               )}
            </div>
          </div>

          {/* TOGGLE MODO DE CÁLCULO */}
          <div className="bg-white p-1 rounded-xl shadow-sm border border-stone-200 flex items-center">
             <button
                onClick={() => handleInputChange('calculationMode', 'auto')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${input.calculationMode === 'auto' ? 'bg-bordeaux-100 text-bordeaux-900 shadow-sm' : 'text-stone-500 hover:bg-stone-50'}`}
             >
                <Calculator className="w-4 h-4" /> Automático
             </button>
             <button
                onClick={() => handleInputChange('calculationMode', 'manual')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${input.calculationMode === 'manual' ? 'bg-blue-100 text-blue-900 shadow-sm' : 'text-stone-500 hover:bg-stone-50'}`}
             >
                <Edit3 className="w-4 h-4" /> Manual
             </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT: Inputs */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* General Info */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 space-y-6">
              <h3 className="text-lg font-bold text-stone-800 border-b pb-2 flex items-center gap-2">
                <Users className="w-5 h-5 text-bordeaux-600" />
                {lbl.sectionClient}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">{lbl.inputClientName}</label>
                  <input 
                    type="text" 
                    value={input.clientName}
                    onChange={(e) => handleInputChange('clientName', e.target.value)}
                    className="w-full rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-stone-900"
                    placeholder="Ex: Gabriel Silva"
                  />
                </div>

                <div>
                   <label className="block text-sm font-medium text-stone-700 mb-1">Data da Proposta</label>
                   <div className="relative">
                    <input 
                      type="date" 
                      value={input.proposalDate}
                      onChange={(e) => handleInputChange('proposalDate', e.target.value)}
                      className="w-full rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 pl-10 border text-stone-900"
                    />
                    <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                   </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-stone-700 mb-1">Nº Requerentes</label>
                   <input 
                    type="number" 
                    min="1"
                    max="40"
                    value={input.numberOfApplicants}
                    onChange={(e) => handleInputChange('numberOfApplicants', parseInt(e.target.value) || 1)}
                    className="w-full rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Docs & Services - NEW GRID */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 space-y-6">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-bordeaux-600" />
                    {lbl.sectionDocs}
                </h3>
                {input.calculationMode === 'manual' && (
                    <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100 font-semibold">
                        Soma automática também no modo manual
                    </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
                {renderQtyInput('qtyItalianBirth', 'Nascita (Nascimento Italiano)', config.priceItalianBirth, <FileCheck className="w-4 h-4"/>)}
                {renderQtyInput('qtyItalianMarriage', 'Certidão de Casamento Italiana', config.priceItalianMarriage, <FileCheck className="w-4 h-4"/>)}
                
                {renderQtyInput('qtyBrazilianDocs', 'Certidões Brasileiras (Geral)', config.priceBrazilianDocs, <FileText className="w-4 h-4"/>)}
                
                {renderQtyInput('qtyNotaryAct', 'Ata Notarial (Pasta Paterna)', config.priceNotaryAct, <Stamp className="w-4 h-4"/>)}
                {renderQtyInput('qtyCNN', 'CNN (Certidão Negativa)', config.priceCNN, <FileText className="w-4 h-4"/>)}
                
                {renderQtyInput('qtyTranslation', 'Traduções Juramentadas', config.translationPrice, <Globe className="w-4 h-4"/>)}
                {renderQtyInput('qtyApostille', 'Apostilamentos', config.apostillePrice, <Stamp className="w-4 h-4"/>)}

                {renderQtyInput('qtyShipping', 'DHL (Envio Internacional)', config.shippingPrice, <Truck className="w-4 h-4"/>)}
                {renderQtyInput('qtyPOA', 'Procurações (Maiores)', config.pricePOA, <FileText className="w-4 h-4"/>)}
              </div>
            </div>

            {/* Commercial Conditions */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 space-y-6">
              <h3 className="text-lg font-bold text-stone-800 border-b pb-2 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-bordeaux-600" />
                {lbl.sectionCommercial}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* CONDICIONAL: MODO AUTOMÁTICO vs MANUAL */}
                {input.calculationMode === 'manual' ? (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 md:col-span-2">
                        <label className="block text-sm font-bold text-blue-900 mb-1">Valor Honorários (Manual)</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-blue-700 font-bold">R$</span>
                            <input 
                            type="number" 
                            min="0" 
                            step="100"
                            value={input.manualCashValue}
                            onChange={(e) => handleInputChange('manualCashValue', parseFloat(e.target.value) || 0)}
                            className="w-full pl-10 rounded-lg border-blue-300 bg-white shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 border text-blue-900 font-bold text-lg"
                            placeholder="0.00"
                            />
                        </div>
                        <p className="text-xs text-blue-600 mt-2">
                            A este valor serão somadas as taxas de documentos preenchidas acima.
                        </p>
                    </div>
                ) : (
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">{lbl.inputDiscount}</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-stone-500">R$</span>
                            <input 
                            type="number" 
                            min="0" 
                            step="100"
                            value={input.discount}
                            onChange={(e) => handleInputChange('discount', parseFloat(e.target.value) || 0)}
                            className="w-full pl-10 rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-red-600 font-medium"
                            />
                        </div>
                    </div>
                )}

                <div className={input.calculationMode === 'manual' ? 'md:col-span-2' : ''}>
                  <label className="block text-sm font-medium text-stone-700 mb-1">{lbl.inputPaymentLink}</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={input.paymentLink}
                      onChange={(e) => handleInputChange('paymentLink', e.target.value)}
                      placeholder="https://..."
                      className="w-full pl-10 rounded-lg border-stone-300 bg-stone-50 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-stone-900"
                    />
                    <LinkIcon className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Options (Auto Calculated) */}
             <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 space-y-6">
              <h3 className="text-lg font-bold text-stone-800 border-b pb-2 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-bordeaux-600" />
                Opções de Parcelamento
              </h3>
              
              <div className="space-y-4">
                
                {/* 12x - FIXED / MANDATORY */}
                <div className="flex flex-col gap-3 p-3 border rounded-lg bg-stone-50 border-stone-200">
                  <div className="flex items-center gap-4">
                     <div className="flex items-center justify-center w-5 h-5 rounded-full bg-bordeaux-100 text-bordeaux-700">
                       <CheckCircle className="w-4 h-4" />
                     </div>
                    <div className="flex-1">
                      <label className="font-medium text-stone-900">12x Parcelas (Padrão)</label>
                      <p className="text-sm font-bold text-bordeaux-800 mt-1">{input.payment12x.value || "Calculando..."}</p>
                    </div>
                  </div>

                  {/* Always Show Down Payment Input for 12x */}
                  <div className="ml-9 p-3 bg-white rounded border border-stone-200">
                      <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">Valor de Entrada (R$)</label>
                      <input 
                          type="number" 
                          value={input.payment12xDownPayment}
                          onChange={(e) => handleInputChange('payment12xDownPayment', parseFloat(e.target.value) || 0)}
                          className="w-full rounded-md border-stone-300 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-sm text-stone-900 bg-stone-50"
                          placeholder="0,00"
                      />
                  </div>
                </div>

                {/* 24x - Optional */}
                <div className="flex flex-col gap-3 p-3 border rounded-lg bg-stone-50 border-stone-200">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center h-5">
                      <input
                        id="opt-24x"
                        type="checkbox"
                        checked={input.payment24x.active}
                        onChange={(e) => handlePaymentOptionActive('payment24x', e.target.checked)}
                        className="w-5 h-5 text-bordeaux-600 border-gray-300 rounded focus:ring-bordeaux-500"
                      />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="opt-24x" className="font-medium text-stone-900">24x Parcelas (Cartão)</label>
                      <p className="text-sm font-bold text-bordeaux-800 mt-1">{input.payment24x.value || "Calculando..."}</p>
                    </div>
                  </div>

                  {input.payment24x.active && (
                    <div className="ml-9 p-3 bg-white rounded border border-stone-200">
                        <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">Valor de Entrada (R$)</label>
                        <input 
                            type="number" 
                            value={input.payment24xDownPayment}
                            onChange={(e) => handleInputChange('payment24xDownPayment', parseFloat(e.target.value) || 0)}
                            className="w-full rounded-md border-stone-300 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-sm text-stone-900 bg-stone-50"
                            placeholder="0,00"
                        />
                    </div>
                  )}
                </div>

                {/* 36x - Optional */}
                <div className="flex flex-col gap-3 p-3 border rounded-lg bg-stone-50 border-stone-200">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center h-5">
                      <input
                        id="opt-36x"
                        type="checkbox"
                        checked={input.payment36x.active}
                        onChange={(e) => handlePaymentOptionActive('payment36x', e.target.checked)}
                        className="w-5 h-5 text-bordeaux-600 border-gray-300 rounded focus:ring-bordeaux-500"
                      />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="opt-36x" className="font-medium text-stone-900">36x Parcelas (Cartão)</label>
                      <p className="text-sm font-bold text-bordeaux-800 mt-1">{input.payment36x.value || "Calculando..."}</p>
                    </div>
                  </div>
                  
                  {input.payment36x.active && (
                    <div className="ml-9 p-3 bg-white rounded border border-stone-200">
                        <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">Valor de Entrada (R$)</label>
                        <input 
                            type="number" 
                            value={input.payment36xDownPayment}
                            onChange={(e) => handleInputChange('payment36xDownPayment', parseFloat(e.target.value) || 0)}
                            className="w-full rounded-md border-stone-300 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2 border text-sm text-stone-900 bg-stone-50"
                            placeholder="0,00"
                        />
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: Preview */}
          <div className="lg:col-span-5">
             <PreviewCard 
               totals={totals}
               numberOfApplicants={input.numberOfApplicants}
               onGenerate={handleGenerate}
               isGenerating={isGenerating}
               selectedInstallments={activeInstallments}
             />
          </div>

        </div>
      </div>
    </div>
  );
};

export default ConsultantDashboard;
