
import React, { useState, useEffect } from 'react';
import { configService } from '../services/configService'; // Importa Serviço Global
import { ProposalInput, ProposalTotals, PricingConfig, User } from '../types';
import PreviewCard from '../components/PreviewCard';
import ProposalPreview from '../components/ProposalPreview';
import { formatCurrency } from '../utils/format';
import { Users, FileText, Stamp, Globe, Truck, DollarSign, Link as LinkIcon, Calendar, CreditCard, CheckCircle, FileCheck, Loader2, Wifi, WifiOff, Calculator, Edit3, ArrowRight, ArrowLeft, Eye, X } from 'lucide-react';
import { DEFAULT_CONFIG } from '../constants';
import { saveProposal } from '../services/proposalService';
import { useLocation, useNavigate } from 'react-router-dom';

interface ConsultantDashboardProps {
  user?: User; 
}

const ConsultantDashboard: React.FC<ConsultantDashboardProps> = ({ user }) => {
  // Estado para a config, iniciando vazia ou padrão
  const [multiConfig, setMultiConfig] = useState<Record<string, PricingConfig> | null>(null);
  const [config, setConfig] = useState<PricingConfig>(DEFAULT_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true); // Controle de carregamento inicial
  const [configSource, setConfigSource] = useState<'db' | 'local'>('local'); // Rastreia origem dos dados

  const location = useLocation();
  const navigate = useNavigate();
  
  // State for Navigation: Form vs Preview
  const [step, setStep] = useState<1 | 2>(2);
  const [selectedCompany, setSelectedCompany] = useState<string>('cidadania_italiana');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const companyParam = params.get('company');
    if (companyParam) {
      const companyMap: Record<string, string> = {
        'italia': 'cidadania_italiana',
        'portugal': 'cidadania_portuguesa'
      };
      if (companyMap[companyParam]) {
        setSelectedCompany(companyMap[companyParam]);
        return;
      }
    }
    // Default to first company of user if none defined
    if (user?.companies && user.companies.length > 0) {
       setSelectedCompany(user.companies[0] === 'italia' ? 'cidadania_italiana' : 'cidadania_portuguesa');
    }
  }, [location.search, user]);

  const [showPreview, setShowPreview] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoPrint, setAutoPrint] = useState(false); 
  const [validationError, setValidationError] = useState<string | null>(null);

  const companies = [
    { id: 'cidadania_italiana', name: 'Cidadania Italiana', icon: '🇮🇹' },
    { id: 'cidadania_portuguesa', name: 'Cidadania Portuguesa', icon: '🇵🇹' }
  ];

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
    clientState: '',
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
          setMultiConfig(globalConfig);
          setConfigSource('db');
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
    if (multiConfig) {
       // map cidadania_italiana to italia, etc
       const contextMap: Record<string, string> = {
         'cidadania_italiana': 'italia',
         'cidadania_portuguesa': 'portugal'
       };
       const ctx = contextMap[selectedCompany] || 'italia';
       setConfig(multiConfig[ctx] || DEFAULT_CONFIG);
    }
  }, [selectedCompany, multiConfig]);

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
            setSelectedCompany('cidadania_italiana'); // DEFAULT to bypass select
            setShowPreview(true);
            setAutoPrint(true);
          } else {
            setStep(2);
            setSelectedCompany('cidadania_italiana');
          }
          
          navigate('/consultant', { replace: true });
        } catch (e) {
          console.error("Erro ao carregar proposta", e);
        }
      } else if (params.get('autoprint') === 'true') {
        // No saved data but wants to print
        setShowPreview(true);
        setAutoPrint(true);
      }
    } else if (params.get('autoprint') === 'true') {
      setShowPreview(true);
      setAutoPrint(true);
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

  const proceedToForm = () => {
    if (!selectedCompany) {
      setValidationError("Por favor, selecione uma empresa.");
      setTimeout(() => setValidationError(null), 3000);
      return;
    }
    setStep(2);
  };

  const handleGenerate = async () => {
    if (!input.clientName) {
      setValidationError("Por favor, preencha o nome do cliente.");
      setTimeout(() => setValidationError(null), 3000);
      return;
    }

    const contextMap: Record<string, string> = {
         'cidadania_italiana': 'italia',
         'cidadania_portuguesa': 'portugal'
    };
    const ctx = contextMap[selectedCompany] || 'italia';
    
    // Anexamos a companyContext aqui implicitamente
    const inputWithCompany = { ...input, companyContext: ctx };

    if (user) {
      setIsGenerating(true);
      const proposalData = {
        input_data: inputWithCompany,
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
          <div className="min-h-screen flex flex-col items-center justify-center p-20 dark:text-white dark:bg-stone-900 bg-stone-50">
              <Loader2 className="w-12 h-12 animate-spin text-bordeaux-800 dark:text-bordeaux-400 mb-4" />
              <h2 className="text-xl font-serif text-bordeaux-900 dark:text-bordeaux-400">Sincronizando Preços...</h2>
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
      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1 truncate" title={label}>{label}</label>
      <div className="relative">
        <input 
          type="number" 
          min="0"
          value={input[field] as number}
          onChange={(e) => handleInputChange(field, parseInt(e.target.value) || 0)}
          className="w-full pl-9 rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-stone-900 dark:text-white transition-colors"
        />
        <div className="absolute left-3 top-3 text-stone-400 dark:text-stone-500">
           {icon}
        </div>
      </div>
      <p className="text-xs text-stone-500 mt-1 text-right font-medium">
        {price === 0 ? 'Sem custo' : formatCurrency(price)}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
      {/* PROPOSAL FORM STEP */}
      {step === 2 && (
        <div className="fade-in">
          
          <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="text-4xl font-serif text-stone-900 font-bold dark:text-white">
                   Nova Proposta
                </h1>
                
                {/* Company Selector Buttons */}
                <div className="flex bg-stone-100 dark:bg-stone-800 p-1.5 rounded-2xl border border-stone-200 dark:border-stone-700">
                  {companies.filter(c => !user?.companies || user.companies.includes(c.id === 'cidadania_italiana' ? 'italia' : 'portugal')).map(comp => (
                    <button 
                      key={comp.id}
                      onClick={() => setSelectedCompany(comp.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                        selectedCompany === comp.id 
                          ? 'bg-white dark:bg-stone-700 text-bordeaux-800 dark:text-bordeaux-400 shadow-sm border border-stone-200 dark:border-stone-600' 
                          : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'
                      }`}
                    >
                      <span className="text-lg">{comp.icon}</span>
                      {comp.name}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                 <p className="text-stone-500 dark:text-stone-400 text-sm">Logado como: <strong className="text-bordeaux-800 dark:text-bordeaux-400">{user?.name}</strong></p>
                 {/* INDICADOR DE STATUS DA TABELA */}
                 {configSource === 'db' ? (
                   <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold border border-green-200 dark:border-green-800" title="Preços carregados do Banco de Dados">
                     <Wifi className="w-3 h-3" /> Tabela Sincronizada
                   </span>
                 ) : (
                   <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 text-xs font-bold border border-stone-300 dark:border-stone-700" title="Usando tabela padrão (offline)">
                     <WifiOff className="w-3 h-3" /> Modo Offline
                   </span>
                 )}
              </div>
            </div>

            {/* TOGGLE MODO DE CÁLCULO (Discreto) */}
            <div className="flex items-center gap-3 bg-stone-50 dark:bg-stone-800 p-2 rounded-2xl border border-stone-200 dark:border-stone-700" title={input.calculationMode === 'auto' ? "Cálculo Automático (Honorários baseados na tabela)" : "Cálculo Manual (Você define os honorários e valor total)"}>
               <span className={`text-xs font-bold ${input.calculationMode === 'auto' ? 'text-stone-800 dark:text-stone-200' : 'text-stone-400 dark:text-stone-500'}`}>
                 <Calculator className="w-4 h-4" />
               </span>
               <button
                  onClick={() => handleInputChange('calculationMode', input.calculationMode === 'auto' ? 'manual' : 'auto')}
                  className="w-10 h-6 bg-stone-200 dark:bg-stone-700 rounded-full relative transition-colors focus:outline-none"
               >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white dark:bg-stone-300 shadow transition-transform ${input.calculationMode === 'manual' ? 'left-5' : 'left-1'}`} />
               </button>
               <span className={`text-xs font-bold ${input.calculationMode === 'manual' ? 'text-stone-800 dark:text-stone-200' : 'text-stone-400 dark:text-stone-500'}`}>
                 <Edit3 className="w-4 h-4" />
               </span>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* LEFT: Inputs */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* General Info */}
              <div className="bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 space-y-6">
                <h3 className="text-xl font-bold text-stone-800 dark:text-white border-b border-stone-100 dark:border-stone-700 pb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-bordeaux-600" />
                  {lbl.sectionClient}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">{lbl.inputClientName}</label>
                    <input 
                      type="text" 
                      value={input.clientName}
                      onChange={(e) => handleInputChange('clientName', e.target.value)}
                      className="w-full rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-stone-900 dark:text-white transition-colors placeholder:text-stone-400 dark:placeholder:text-stone-600"
                      placeholder="Ex: Gabriel Silva"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Estado (UF)</label>
                    <select 
                      value={input.clientState || ''}
                      onChange={(e) => handleInputChange('clientState', e.target.value)}
                      className="w-full rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-stone-900 dark:text-white transition-colors appearance-none"
                    >
                      <option value="">Selecione o Estado</option>
                      <option value="AC">Acre</option>
                      <option value="AL">Alagoas</option>
                      <option value="AP">Amapá</option>
                      <option value="AM">Amazonas</option>
                      <option value="BA">Bahia</option>
                      <option value="CE">Ceará</option>
                      <option value="DF">Distrito Federal</option>
                      <option value="ES">Espírito Santo</option>
                      <option value="GO">Goiás</option>
                      <option value="MA">Maranhão</option>
                      <option value="MT">Mato Grosso</option>
                      <option value="MS">Mato Grosso do Sul</option>
                      <option value="MG">Minas Gerais</option>
                      <option value="PA">Pará</option>
                      <option value="PB">Paraíba</option>
                      <option value="PR">Paraná</option>
                      <option value="PE">Pernambuco</option>
                      <option value="PI">Piauí</option>
                      <option value="RJ">Rio de Janeiro</option>
                      <option value="RN">Rio Grande do Norte</option>
                      <option value="RS">Rio Grande do Sul</option>
                      <option value="RO">Rondônia</option>
                      <option value="RR">Roraima</option>
                      <option value="SC">Santa Catarina</option>
                      <option value="SP">São Paulo</option>
                      <option value="SE">Sergipe</option>
                      <option value="TO">Tocantins</option>
                      <option value="EX">Exterior</option>
                    </select>
                  </div>

                  <div>
                     <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Data da Proposta</label>
                     <div className="relative">
                      <input 
                        type="date" 
                        value={input.proposalDate}
                        onChange={(e) => handleInputChange('proposalDate', e.target.value)}
                        className="w-full rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 pl-11 border text-stone-900 dark:text-white transition-colors"
                      />
                      <Calendar className="w-5 h-5 text-stone-400 absolute left-3 top-3.5" />
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Nº Requerentes</label>
                     <input 
                      type="number" 
                      min="1"
                      max="40"
                      value={input.numberOfApplicants}
                      onChange={(e) => handleInputChange('numberOfApplicants', parseInt(e.target.value) || 1)}
                      className="w-full rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-stone-900 dark:text-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Docs & Services - NEW GRID */}
              <div className="bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 space-y-6">
                <div className="flex justify-between items-center border-b border-stone-100 dark:border-stone-700 pb-4">
                  <h3 className="text-xl font-bold text-stone-800 dark:text-white flex items-center gap-2">
                      <FileText className="w-6 h-6 text-bordeaux-600" />
                      {lbl.sectionDocs}
                  </h3>
                  {input.calculationMode === 'manual' && (
                      <span className="text-xs bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wide">
                          Soma automática ativa
                      </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                  {renderQtyInput('qtyItalianBirth', selectedCompany === 'cidadania_italiana' ? 'Nascita (Nascimento Italiano)' : 'Assento de Nascimento (PT)', config.priceItalianBirth, <FileCheck className="w-5 h-5"/>)}
                  {renderQtyInput('qtyItalianMarriage', selectedCompany === 'cidadania_italiana' ? 'Certidão de Casamento Italiana' : 'Assento de Casamento (PT)', config.priceItalianMarriage, <FileCheck className="w-5 h-5"/>)}
                  
                  {renderQtyInput('qtyBrazilianDocs', 'Certidões Brasileiras (Geral)', config.priceBrazilianDocs, <FileText className="w-5 h-5"/>)}
                  
                  {renderQtyInput('qtyNotaryAct', selectedCompany === 'cidadania_italiana' ? 'Ata Notarial (Pasta Paterna)' : 'Ata Notarial / Processos', config.priceNotaryAct, <Stamp className="w-5 h-5"/>)}
                  {renderQtyInput('qtyCNN', selectedCompany === 'cidadania_italiana' ? 'CNN (Certidão Negativa)' : 'Outras Certidões', config.priceCNN, <FileText className="w-5 h-5"/>)}
                  
                  {renderQtyInput('qtyTranslation', 'Traduções Juramentadas', config.translationPrice, <Globe className="w-5 h-5"/>)}
                  {renderQtyInput('qtyApostille', 'Apostilamentos', config.apostillePrice, <Stamp className="w-5 h-5"/>)}

                  {renderQtyInput('qtyShipping', 'DHL (Envio Internacional)', config.shippingPrice, <Truck className="w-5 h-5"/>)}
                  {renderQtyInput('qtyPOA', 'Procurações (Maiores)', config.pricePOA, <FileText className="w-5 h-5"/>)}
                </div>
              </div>

              {/* Commercial Conditions */}
              <div className="bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 space-y-6">
                <h3 className="text-xl font-bold text-stone-800 dark:text-white border-b border-stone-100 dark:border-stone-700 pb-4 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-bordeaux-600" />
                  {lbl.sectionCommercial}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* CONDICIONAL: MODO AUTOMÁTICO vs MANUAL */}
                  {input.calculationMode === 'manual' ? (
                      <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30 md:col-span-2">
                          <label className="block text-sm font-bold text-blue-900 dark:text-blue-400 mb-2">Valor Honorários Base (Manual)</label>
                          <div className="relative">
                              <span className="absolute left-4 top-3.5 text-blue-700 dark:text-blue-500 font-bold text-lg">R$</span>
                              <input 
                              type="number" 
                              min="0" 
                              step="100"
                              value={input.manualCashValue}
                              onChange={(e) => handleInputChange('manualCashValue', parseFloat(e.target.value) || 0)}
                              className="w-full pl-12 rounded-xl border-blue-200 dark:border-blue-800/50 bg-white dark:bg-stone-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 border text-blue-900 dark:text-white font-bold text-xl transition-colors"
                              placeholder="0.00"
                              />
                          </div>
                      </div>
                  ) : (
                      <div>
                          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">{lbl.inputDiscount}</label>
                          <div className="relative">
                              <span className="absolute left-4 top-3.5 text-stone-500 dark:text-stone-400 font-bold">R$</span>
                              <input 
                              type="number" 
                              min="0" 
                              step="100"
                              value={input.discount}
                              onChange={(e) => handleInputChange('discount', parseFloat(e.target.value) || 0)}
                              className="w-full pl-11 rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-red-600 dark:text-red-400 font-bold transition-colors"
                              />
                          </div>
                      </div>
                  )}

                  <div className={input.calculationMode === 'manual' ? 'md:col-span-2' : ''}>
                    <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">{lbl.inputPaymentLink}</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={input.paymentLink}
                        onChange={(e) => handleInputChange('paymentLink', e.target.value)}
                        placeholder="https://..."
                        className="w-full pl-11 rounded-xl border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 shadow-sm focus:border-bordeaux-500 focus:ring-bordeaux-500 p-3 border text-stone-900 dark:text-white transition-colors"
                      />
                      <LinkIcon className="w-5 h-5 text-stone-400 absolute left-3 top-3.5" />
                    </div>
                  </div>
                </div>
              </div>

               <div className="bg-white dark:bg-stone-800 p-8 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-700 space-y-6">
                <h3 className="text-xl font-bold text-stone-800 dark:text-white border-b border-stone-100 dark:border-stone-700 pb-4 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-bordeaux-600" />
                  Opções de Parcelamento Adicionais
                </h3>
                
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 p-4 border rounded-2xl bg-stone-50 dark:bg-stone-900 dark:border-stone-700 border-stone-200 transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="flex items-center justify-center w-6 h-6 rounded-full bg-bordeaux-100 dark:bg-bordeaux-900/40 text-bordeaux-700 dark:text-bordeaux-400">
                         <CheckCircle className="w-4 h-4" />
                       </div>
                      <div className="flex-1">
                        <label className="font-bold text-stone-900 dark:text-white">12x Parcelas (Padrão)</label>
                        <p className="text-sm font-bold text-bordeaux-700 dark:text-bordeaux-400 mt-1">{input.payment12x.value || "Calculando..."}</p>
                      </div>
                    </div>

                    <div className="ml-10 p-4 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700">
                        <label className="block text-xs font-bold uppercase text-stone-500 dark:text-stone-400 mb-2 tracking-wider">Valor de Entrada (R$)</label>
                        <input 
                            type="number" 
                            value={input.payment12xDownPayment}
                            onChange={(e) => handleInputChange('payment12xDownPayment', parseFloat(e.target.value) || 0)}
                            className="w-full rounded-lg border-stone-200 dark:border-stone-700 focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-sm text-stone-900 dark:text-white font-medium bg-stone-50 dark:bg-stone-900 transition-colors"
                            placeholder="0,00"
                        />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 p-4 border rounded-2xl bg-stone-50 dark:bg-stone-900 dark:border-stone-700 border-stone-200 transition-colors hover:border-stone-300 dark:hover:border-stone-600 cursor-pointer" onClick={(e) => {
                       if((e.target as HTMLElement).tagName !== 'INPUT') handlePaymentOptionActive('payment24x', !input.payment24x.active)
                  }}>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center h-5">
                        <input
                          id="opt-24x"
                          type="checkbox"
                          checked={input.payment24x.active}
                          onChange={(e) => handlePaymentOptionActive('payment24x', e.target.checked)}
                          className="w-5 h-5 text-bordeaux-600 border-stone-300 rounded focus:ring-bordeaux-500"
                        />
                      </div>
                      <div className="flex-1">
                        <label htmlFor="opt-24x" className="font-bold text-stone-900 dark:text-white cursor-pointer">24x Parcelas (Cartão)</label>
                        <p className="text-sm font-bold text-bordeaux-700 dark:text-bordeaux-400 mt-1">{input.payment24x.value || "Calculando..."}</p>
                      </div>
                    </div>

                    {input.payment24x.active && (
                      <div className="ml-9 p-4 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700" onClick={(e) => e.stopPropagation()}>
                          <label className="block text-xs font-bold uppercase text-stone-500 dark:text-stone-400 mb-2 tracking-wider">Valor de Entrada (R$)</label>
                          <input 
                              type="number" 
                              value={input.payment24xDownPayment}
                              onChange={(e) => handleInputChange('payment24xDownPayment', parseFloat(e.target.value) || 0)}
                              className="w-full rounded-lg border-stone-200 dark:border-stone-700 focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-sm text-stone-900 dark:text-white font-medium bg-stone-50 dark:bg-stone-900 transition-colors"
                              placeholder="0,00"
                          />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 p-4 border rounded-2xl bg-stone-50 dark:bg-stone-900 dark:border-stone-700 border-stone-200 transition-colors hover:border-stone-300 dark:hover:border-stone-600 cursor-pointer" onClick={(e) => {
                       if((e.target as HTMLElement).tagName !== 'INPUT') handlePaymentOptionActive('payment36x', !input.payment36x.active)
                  }}>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center h-5">
                        <input
                          id="opt-36x"
                          type="checkbox"
                          checked={input.payment36x.active}
                          onChange={(e) => handlePaymentOptionActive('payment36x', e.target.checked)}
                          className="w-5 h-5 text-bordeaux-600 border-stone-300 rounded focus:ring-bordeaux-500"
                        />
                      </div>
                      <div className="flex-1">
                        <label htmlFor="opt-36x" className="font-bold text-stone-900 dark:text-white cursor-pointer">36x Parcelas (Cartão)</label>
                        <p className="text-sm font-bold text-bordeaux-700 dark:text-bordeaux-400 mt-1">{input.payment36x.value || "Calculando..."}</p>
                      </div>
                    </div>
                    
                    {input.payment36x.active && (
                      <div className="ml-9 p-4 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700" onClick={(e) => e.stopPropagation()}>
                          <label className="block text-xs font-bold uppercase text-stone-500 dark:text-stone-400 mb-2 tracking-wider">Valor de Entrada (R$)</label>
                          <input 
                              type="number" 
                              value={input.payment36xDownPayment}
                              onChange={(e) => handleInputChange('payment36xDownPayment', parseFloat(e.target.value) || 0)}
                              className="w-full rounded-lg border-stone-200 dark:border-stone-700 focus:border-bordeaux-500 focus:ring-bordeaux-500 p-2.5 border text-sm text-stone-900 dark:text-white font-medium bg-stone-50 dark:bg-stone-900 transition-colors"
                              placeholder="0,00"
                          />
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT: Preview */}
            <div className="lg:col-span-5 flex flex-col gap-4">
               {validationError && (
                 <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700 shadow-sm rounded-r-lg">
                   <p className="font-medium">{validationError}</p>
                 </div>
               )}
               <div className="sticky top-24">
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
      )}
      </div>
      
      {/* VIEW PROPOSAL MODAL */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md animate-fade-in p-4 overflow-y-auto">
           <div className="relative w-full max-w-6xl my-auto animate-slide-up-fade">
             {/* Close button */}
             <button 
               onClick={() => setShowTemplateModal(false)}
               className="absolute -top-12 right-0 md:-right-12 text-white/50 hover:text-white bg-stone-800/20 hover:bg-stone-800/50 rounded-full p-2 backdrop-blur-sm transition-all shadow-xl"
             >
               <X className="w-6 h-6" />
             </button>
             
             {/* Content: reuses ProposalPreview */}
             <div className="h-[85vh] overflow-y-auto bg-stone-50 rounded-[2rem] shadow-2xl">
               <ProposalPreview 
                 input={input} 
                 totals={totals} 
                 onBack={() => setShowTemplateModal(false)} 
               />
             </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default ConsultantDashboard;
