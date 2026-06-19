
import React, { useEffect, useState, useRef } from 'react';
import { ProposalInput, ProposalTotals } from '../types';
import { formatCurrency } from '../utils/format';
import { 
  ArrowDownToLine, 
  ArrowLeft, 
  Instagram, 
  Facebook, 
  Youtube, 
  Linkedin,
  Users,
  ShieldCheck,
  Scale,
  Briefcase,
  Award,
  CheckCircle,
  Gavel,
  MessageSquare
} from 'lucide-react';
import { ASSETS_BASE_URL } from '../constants';

interface ProposalPreviewProps {
  input: ProposalInput;
  totals: ProposalTotals;
  onBack: () => void;
  autoPrint?: boolean;
}

const ProposalPreview: React.FC<ProposalPreviewProps> = ({ input, totals, onBack, autoPrint = false }) => {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Lógica de Escala para Visualização em TELA (Responsividade)
  useEffect(() => {
    const handleResize = () => {
      const standardWidth = 794; // Largura A4 em pixels (96dpi)
      const availableWidth = window.innerWidth - 30; // Margem de segurança
      
      const newScale = availableWidth < standardWidth ? availableWidth / standardWidth : 1;
      setScale(newScale);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- FUNÇÃO DE IMPRESSÃO NATIVA ---
  const handleNativePrint = () => {
    window.print();
  };

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        handleNativePrint();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  // Helper para garantir link absoluto
  const getSafeUrl = (url: string) => {
    if (!url) return '#';
    // Remove espaços em branco
    const cleanUrl = url.trim();
    // Se já tem protocolo, retorna
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
      return cleanUrl;
    }
    // Se não tem, adiciona https://
    return `https://${cleanUrl}`;
  };

  const formattedProposalDate = new Date(input.proposalDate + 'T12:00:00').toLocaleDateString('pt-BR');

  const includedItems = [
    { label: 'Honorários de Assessoria Jurídica', qty: input.numberOfApplicants > 0 },
    { label: 'Nascita (Cert. Nascimento Italiana)', qty: input.qtyItalianBirth },
    { label: 'Certidões de Casamento Italianas', qty: input.qtyItalianMarriage },
    { label: 'Certidões Brasileiras (Geral)', qty: input.qtyBrazilianDocs },
    { label: 'Atas Notariais', qty: input.qtyNotaryAct },
    { label: 'CNN (Certidão Negativa)', qty: input.qtyCNN },
    { label: 'Traduções Juramentadas', qty: input.qtyTranslation },
    { label: 'Apostilamentos', qty: input.qtyApostille },
    { label: 'Envio Internacional (DHL)', qty: input.qtyShipping },
    { label: 'Procurações', qty: input.qtyPOA }
  ].filter(item => (typeof item.qty === 'number' && item.qty > 0) || (typeof item.qty === 'boolean' && item.qty));

  const UniversalFooter = ({ dark = false }: { dark?: boolean }) => (
    <div className={`mt-auto px-12 pb-6 pt-4 ${dark ? 'text-white/60' : 'text-stone-400'}`}>
      <div className={`flex justify-between items-end gap-4 border-t ${dark ? 'border-white/10' : 'border-stone-100'} pt-2`}>
        <div className="leading-tight max-w-xs font-lato uppercase tracking-wider">
          <p className="font-black mb-0.5" style={{ fontSize: '8px', lineHeight: '1.2' }}>Gioppo & Conti cidadania europeia</p>
          <p className="opacity-90" style={{ fontSize: '8px', lineHeight: '1.2' }}>Av. Conselheiro Nébias, 444 - conj. 1705, Boqueirão, Santos/SP</p>
          <p className="opacity-90 font-bold" style={{ fontSize: '8px', lineHeight: '1.2' }}>CNPJ: 46.848.899/0001-06 • Proposta válida por 15 dias.</p>
        </div>
        
        <div className="flex gap-2.5 opacity-50 relative z-50">
          <a href="https://www.instagram.com/gioppoeconti/" target="_blank" rel="noopener noreferrer">
            <Instagram size={12} />
          </a>
          <a href="https://www.facebook.com/gioppoitaliana/" target="_blank" rel="noopener noreferrer">
            <Facebook size={12} />
          </a>
          <a href="https://www.youtube.com/@gioppoeconti.cidadania" target="_blank" rel="noopener noreferrer">
            <Youtube size={12} />
          </a>
          <a href="https://br.linkedin.com/company/gioppo-e-conti" target="_blank" rel="noopener noreferrer">
            <Linkedin size={12} />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-stone-700 min-h-screen py-8 font-lato text-stone-900 flex flex-col items-center w-full overflow-x-hidden">
      
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap');

          .font-lato { font-family: 'Lato', sans-serif; }

          @media print {
            @page {
                size: A4 portrait;
                margin: 0;
            }

            html, body {
                width: 794px !important;
                min-width: 794px !important;
                margin: 0 !important;
                padding: 0 !important;
                background: white !important;
                zoom: 1 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }

            body * {
                visibility: hidden;
            }

            #printable-proposal-container, 
            #printable-proposal-container * {
                visibility: visible;
                overflow: visible !important;
            }

            #printable-proposal-container {
                position: absolute;
                left: 0;
                top: 0;
                width: 794px !important;
                margin: 0 !important;
                padding: 0 !important;
                transform: none !important;
            }

            .print-page {
                page-break-after: always !important;
                break-after: page !important;
                margin: 0 !important;
                box-shadow: none !important;
                width: 794px !important;
                height: 1123px !important;
                border: none !important;
                print-color-adjust: exact !important;
                -webkit-print-color-adjust: exact !important;
            }
            
            .no-print {
                display: none !important;
            }
          }

          .print-page {
            width: 794px;
            height: 1123px;
            margin: 0 auto 30px;
            background: white;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            position: relative;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            flex-shrink: 0;
            transform: translateZ(0); 
          }

          h1 {
            font-family: 'Lato', sans-serif !important;
            font-size: 4rem;
            font-weight: 900;
            line-height: 1.1;
            margin-bottom: 1.5rem;
            text-transform: uppercase;
          }

          h2 {
            font-family: 'Lato', sans-serif !important;
            font-size: 2.5rem;
            font-weight: 700;
            line-height: 1.2;
            margin-bottom: 1rem;
          }

          p {
            font-size: 1rem;
            line-height: 1.6;
            margin-bottom: 1rem;
          }
          
          .red-header-block {
            background-color: #9e1b22;
            height: 60%;
            width: 100%;
            border-bottom-left-radius: 120px;
            display: flex;
            flex-direction: column;
            align-items: center;
            color: white;
            padding-top: 40px;
            position: relative;
            z-index: 10;
          }

          .mission-box {
            margin-top: 20px;
            padding: 24px;
            background-color: #fcebeb;
            border-left: 5px solid #9e1b22;
            border-radius: 0 12px 12px 0;
          }

          .title-deco-white::after {
            content: '';
            display: block;
            width: 60px;
            height: 4px;
            background-color: #fff;
            margin: 15px auto 0;
          }

          .stat-image {
            width: 100%;
            max-width: 280px;
            height: auto;
            display: block;
            margin: 0 auto;
          }

          .world-map-overlay {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 45%;
            background-repeat: no-repeat;
            background-position: bottom center;
            background-size: contain;
            opacity: 0.15;
            pointer-events: none;
            z-index: 1;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .z-above-map {
            position: relative;
            z-index: 10;
          }

          .mosaic-grid {
            display: flex;
            flex-direction: column;
            gap: 15px;
            width: 100%;
            height: 100%;
            padding: 30px;
          }
          .mosaic-img-card {
            flex: 1;
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 25px;
            box-shadow: 0 8px 20px rgba(0,0,0,0.1);
          }

          .process-card {
            flex: 1;
            background-color: #fcfcfc;
            border-radius: 20px;
            padding: 0 0 40px 0;
            box-shadow: 0 5px 15px rgba(0,0,0,0.05);
            border: 1px solid #eee;
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
          }
          .process-card-header {
            width: 100%;
            height: 200px;
            margin-bottom: 25px;
            object-fit: cover;
            border-bottom-left-radius: 30% 20px;
            border-bottom-right-radius: 30% 20px;
          }
          .process-list-item {
            position: relative;
            padding-left: 35px;
            margin-bottom: 12px;
            font-size: 1rem;
            line-height: 1.4;
            color: #444;
          }
          .process-list-item::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #fff;
            background-color: #9e1b22;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            font-size: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            top: 1px;
          }

          .merged-timeline-container {
            background-color: transparent;
            border-radius: 0;
            padding: 40px 0;
            margin-top: 10px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: space-between;
            overflow: visible;
          }
          .merged-timeline-track {
            position: absolute;
            top: 50%;
            left: 50px;
            right: 50px;
            height: 4px;
            background-color: #f0f0f0;
            transform: translateY(-50%);
            z-index: 1;
          }
          .merged-timeline-step {
            position: relative;
            z-index: 2;
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .merged-timeline-dot {
            width: 18px;
            height: 18px;
            background-color: #9e1b22;
            border: 3px solid #fff;
            border-radius: 50%;
            margin-top: 10px;
            margin-bottom: 10px;
            box-shadow: 0 0 0 1px #9e1b22;
          }
          .merged-timeline-card {
            background-color: #9e1b22;
            padding: 12px 14px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 15px rgba(158, 27, 34, 0.2);
            width: 100%;
            max-width: 160px;
            position: relative;
          }
          .merged-timeline-card p {
            font-size: 11px;
            font-weight: 700;
            color: #ffffff;
            line-height: 1.2;
            margin: 0;
          }
          .merged-timeline-card span {
            display: block;
            font-size: 10px;
            color: rgba(255,255,255,0.8);
            font-weight: 900;
            margin-top: 4px;
            text-transform: uppercase;
          }

          .comp-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0;
            border-radius: 15px;
            overflow: hidden;
            border: 1px solid #eee;
          }
          .comp-table th {
            padding: 15px;
            text-transform: uppercase;
            font-size: 0.85rem;
            font-weight: 900;
          }
          .comp-table td {
            padding: 10px 15px;
            border-bottom: 1px solid #eee;
            font-size: 0.9rem;
          }
          .th-gioppo-active {
            background-color: #9e1b22;
            color: #fff;
            position: relative;
          }
          .th-gioppo-active::after {
            content: '';
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            border-left: 8px solid transparent;
            border-right: 8px solid transparent;
            border-top: 8px solid #9e1b22;
          }
          .td-gioppo-active {
            background-color: #fff5f5;
            border-left: 2px solid #9e1b22;
            border-right: 2px solid #9e1b22;
            font-weight: 700;
            color: #9e1b22;
            text-align: center;
          }
          .td-feature-name {
            background-color: #fcfcfc;
            color: #444;
            font-weight: 700;
          }
          .td-competitor-val {
            text-align: center;
            color: #888;
            background-color: #fcfcfc;
          }
          .icon-check-v {
            background-color: #28a745;
            color: white;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            font-size: 11px;
            font-weight: bold;
          }
          .icon-cross-v {
            background-color: #dc3545;
            color: white;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            font-size: 9px;
            font-weight: bold;
          }

          .testimonials-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            padding: 0 60px;
            flex: 1;
            align-items: start;
          }
          .testimonial-img-block {
            width: 100%;
            height: auto;
            border-radius: 20px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.05);
            border: 1px solid #f2f2f2;
            object-fit: contain;
            background-color: #fff;
          }

          .dream-section {
            display: flex;
            flex: 1;
            padding: 60px;
            flex-direction: column;
            position: relative;
            background-color: #fff;
          }
          .dream-text-content {
            width: 100%;
            text-align: center;
            margin-bottom: 40px;
          }
          .dream-highlight {
            color: #333;
            font-weight: 300;
            display: block;
            margin-top: 10px;
            font-size: 2.2rem;
            text-transform: none;
          }
          .dream-image-content {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
            width: 100%;
          }
          .dream-image-bg {
            position: absolute;
            width: 450px;
            height: 450px;
            background-color: #9e1b22;
            border-radius: 50%;
            z-index: 1;
          }
          .dream-passport {
            width: 100%;
            max-width: 380px;
            z-index: 2;
            filter: drop-shadow(0 20px 40px rgba(0,0,0,0.3));
            transform: rotate(-5deg);
          }
        `}
      </style>

      {/* Toolbar Fixa */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 flex gap-4 no-print p-2 bg-stone-800/80 backdrop-blur-md rounded-full shadow-2xl border border-stone-700">
        <button onClick={onBack} className="bg-white text-stone-900 px-5 py-3 rounded-full shadow-md font-bold flex items-center gap-2 hover:bg-stone-200 transition-all text-sm">
          <ArrowLeft className="w-4 h-4" /> Editar
        </button>
        <button 
          onClick={handleNativePrint} 
          className="bg-[#9e1b22] text-white px-5 py-3 rounded-full shadow-md font-bold flex items-center gap-2 hover:bg-red-800 transition-all text-sm"
        >
          <ArrowDownToLine className="w-4 h-4" /> Baixar PDF
        </button>
      </div>

      <div className="w-full flex justify-center overflow-x-hidden pb-24">
        <div 
          ref={containerRef}
          id="printable-proposal-container" 
          className="scaling-container"
          style={{ 
            transform: `scale(${scale})`, 
            transformOrigin: 'top center',
            width: '794px',
            flexShrink: 0 
          }}
        >

          {/* --- PAGE 1: CAPA --- */}
          <section className="print-page relative">
            <div className="absolute inset-0 z-0 bg-stone-100" style={{ width: '100%', height: '100%' }}>
              <img 
                src={ASSETS_BASE_URL + 'capa_fundo.jpg'} 
                alt="Fundo Coliseu" 
                loading="eager"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'bottom',
                }}
                onError={(e) => {
                  e.currentTarget.style.opacity = '0.5';
                }}
              />
            </div>

            <div className="red-header-block">
              <div className="flex flex-col items-center text-center mb-6 px-12">
                  <img 
                    src={ASSETS_BASE_URL + 'icon_proposta.webp'} 
                    alt="Ícone Empresa" 
                    loading="eager"
                    className="h-12 w-auto object-contain mb-4" 
                  />
              </div>

              <div className="flex-1 flex flex-col justify-center items-center text-center px-12">
                  <h1 className="text-white">
                    Proposta de<br/>investimento
                  </h1>
                  <p className="text-3xl font-light mb-12 opacity-90 leading-tight text-white m-0">
                    Reconhecimento da cidadania<br/>italiana via judicial
                  </p>
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-black uppercase tracking-[3px] border-t border-white/20 pt-8 text-white/80 m-0">
                      SEJA BEM-VINDO(A), <span className="text-white">{input.clientName || '[NOME DO CLIENTE]'}</span>
                    </p>
                    <div className="mt-6 text-[10px] uppercase tracking-[2px] opacity-70 text-white/90 font-bold border-t border-white/10 pt-4">
                      Emissão: {formattedProposalDate} • Consultor: {input.consultantName || 'Não informado'}
                    </div>
                  </div>
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 2: QUEM SOMOS --- */}
          <section className="print-page bg-white" style={{ borderTop: '8px solid #9e1b22' }}>
            <div className="flex flex-1 overflow-hidden">
              <div className="flex-1 relative bg-stone-100">
                <img 
                  src={ASSETS_BASE_URL + 'socios.webp'} 
                  className="w-full h-full object-cover object-top" 
                  alt="Sócios"
                />
              </div>
              
              <div className="flex-[1.2] p-16 flex flex-col justify-center">
                <h2 className="text-[#9e1b22] leading-tight mb-8">
                  Por que a Gioppo & Conti é a empresa certa para você
                </h2>
                
                <div className="space-y-5 text-stone-600 leading-relaxed">
                    <p>
                      A Gioppo & Conti é um escritório boutique especializado em cidadania europeia. O conceito de escritório boutique traz consigo a dedicação, carinho e responsabilidade de tornar seu processo único, isso porque, existem muitas peculiaridades no processo de cidadania italiana via judicial, que necessitam de muita expertise jurídica.
                    </p>
                    <p>
                      Constituída por sócios que são cidadãos europeus, a Gioppo e Conti nasceu por causa da dificuldade, complexidade e burocracia no caminho de quem busca o reconhecimento da sua cidadania europeia.
                    </p>
                    <p>
                      Aqui nós garantimos que você e sua família serão atendidos e assessorados de forma personalizada e principalmente com muita capacitação profissional.
                    </p>
                    
                    <div className="mission-box">
                      <p className="italic text-stone-800 m-0 leading-relaxed font-bold">
                        "A nossa missão é fazer você se tornar um cidadão do mundo de forma prática, SEGURA e muito mais econômica."
                      </p>
                    </div>
                </div>
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 3: RESULTADOS EM NÚMEROS --- */}
          <section className="print-page bg-force-black relative" style={{ borderTop: '8px solid #9e1b22', backgroundColor: "#000000" }}>
            <div className="world-map-overlay"></div>
            
            <div className="flex-1 p-16 flex flex-col z-above-map">
              <header className="text-center mb-12">
                  <h2 className="text-white tracking-wider title-deco-white lowercase">
                    <span className="font-black text-white">NOSSOS RESULTADOS</span> EM NÚMEROS
                  </h2>
              </header>

              <div className="flex-1 flex flex-col justify-center">
                  <div className="grid grid-cols-2 gap-x-12 gap-y-16 items-center justify-items-center px-12">
                    <img src={ASSETS_BASE_URL + 'stat_700.png'} alt="700 processos ativos" className="stat-image" />
                    <img src={ASSETS_BASE_URL + 'stat_3000.png'} alt="3000 clientes ativos" className="stat-image" />
                    
                    <img src={ASSETS_BASE_URL + 'stat_100.png'} alt="100% favoráveis" className="stat-image" />
                    <img src={ASSETS_BASE_URL + 'stat_350.png'} alt="350 protocolados" className="stat-image" />
                    
                    <div className="col-span-2 flex justify-center w-full">
                        <img src={ASSETS_BASE_URL + 'stat_8.png'} alt="8 anos de atuação" className="stat-image" />
                    </div>
                  </div>
              </div>
            </div>
            <UniversalFooter dark={true} />
          </section>

          {/* --- PAGE 4: VALORES --- */}
          <section className="print-page p-16 bg-white pb-0">
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-6 mb-12">
                <div className="bg-[#9e1b22] w-full h-1 rounded-full"></div>
                <h2 className="text-[#9e1b22] flex-shrink-0 uppercase tracking-tighter m-0">Nossos Valores</h2>
              </div>
              <div className="grid grid-cols-2 gap-6 flex-1">
                {[
                  { icon: <Users size={24}/>, title: 'Família em primeiro lugar', desc: 'Cada processo que conduzimos tem processos, histórias e gerações. Respeitamos isso.' },
                  { icon: <Scale size={24}/>, title: 'Justiça como pilar', desc: 'Atuamos com base na legalidade e no respeito à constituição italiana.' },
                  { icon: <Briefcase size={24}/>, title: 'Transparência e confiança', desc: 'Nossa comunicação é clara e responsável.' },
                  { icon: <Award size={24}/>, title: 'Excelência jurídica', desc: 'Trabalhamos com um corpo jurídico experiente e comprometido com resultados seguros e sustentáveis.' },
                  { icon: <ShieldCheck size={24}/>, title: 'Pertencimento como direito', desc: 'A cidadania é mais do que um passaporte é um elo com quem fomos e com quem queremos ser.' },
                ].map((v, i) => (
                  <div key={i} className="bg-stone-900 text-white p-8 rounded-[40px] flex flex-col justify-center border-b-4 border-[#9e1b22]">
                      <div className="mb-4 text-red-400">{v.icon}</div>
                      <h3 className="font-black text-xl mb-3 uppercase tracking-tight">{v.title}</h3>
                      <p className="text-sm text-white/70 leading-relaxed m-0">{v.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 5: GC NA MÍDIA --- */}
          <section className="print-page p-12 bg-white flex flex-col" style={{ borderTop: '8px solid #9e1b22' }}>
            <header className="flex justify-center mb-8">
                <img 
                  src={ASSETS_BASE_URL + 'gc_na_midia_titulo.png'} 
                  alt="GC na Mídia" 
                  className="max-h-24 w-auto object-contain"
                />
            </header>

            <div className="grid grid-cols-3 gap-6 mb-12">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <div key={num} className="bg-stone-50 rounded-2xl overflow-hidden shadow-sm border border-stone-100 aspect-video flex flex-col">
                      <img 
                        src={ASSETS_BASE_URL + 'noticia_' + num + '.webp'} 
                        className="w-full h-full object-cover" 
                        alt={'Notícia ' + num}
                      />
                  </div>
                ))}
            </div>

            <div className="mt-auto pt-8 border-t border-stone-100">
                <div className="grid grid-cols-4 gap-x-12 gap-y-8 px-8 items-center justify-items-center">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <img 
                        key={num}
                        src={ASSETS_BASE_URL + 'logo_midia_' + num + '.webp'} 
                        className="max-h-12 w-auto object-contain grayscale opacity-60" 
                        alt={'Logo Parceiro ' + num}
                      />
                  ))}
                </div>
            </div>

            <UniversalFooter />
          </section>

          {/* --- PAGE 6: POR QUE INICIAR --- */}
          <section className="print-page p-12 pb-0 bg-white flex flex-col">
            <div className="flex-1">
              <div className="grid grid-cols-2 gap-10 items-center mb-10 border-b border-stone-50 pb-10">
                <div className="space-y-6">
                    <h2 className="text-[#9e1b22] leading-tight uppercase m-0">Por que você deve iniciar agora:</h2>
                    <ul className="space-y-3">
                      {['Acesso livre a mais de 170 países sem precisar de visto;', 'Morar, estudar e trabalhar legalmente na UE;', 'Faculdade na Europa com valores acessíveis;', 'Investimentos no exterior facilitados;', 'Visto de trabalho simplificado para Austrália;'].map((item, i) => (
                        <li key={i} className="flex gap-3 text-stone-700 text-sm font-bold">
                          <CheckCircle className="text-[#9e1b22] flex-shrink-0" size={18} /> {item}
                        </li>
                      ))}
                    </ul>
                    <div className="bg-[#9e1b22] text-white p-4 rounded-r-full -ml-12 pr-12 shadow-lg">
                      <p className="font-black uppercase tracking-tight text-sm m-0">O planejamento é o primeiro passo para sua liberdade!</p>
                    </div>
                </div>
                <div className="relative">
                    <img src={ASSETS_BASE_URL + 'por_que_iniciar.jpg'} className="rounded-3xl shadow-xl w-full h-[450px] object-cover" />
                    <div className="absolute -bottom-4 -left-4 bg-white p-3 rounded-xl shadow-md border border-stone-50">
                      <p className="text-[#9e1b22] font-black text-lg italic m-0">Cidadania 🇮🇹</p>
                    </div>
                </div>
              </div>

              <div className="mt-6">
                  <h2 className="text-[#9e1b22] leading-tight uppercase mb-4">Linha do Tempo estimada:</h2>
                  <div className="merged-timeline-container">
                    <div className="merged-timeline-track"></div>

                      <div className="merged-timeline-step">
                        <div className="merged-timeline-card">
                            <p>Busca da<br/>documentação</p>
                            <span>(1 a 4 meses)</span>
                        </div>
                        <div className="merged-timeline-dot"></div>
                      </div>

                      <div className="merged-timeline-step">
                        <div className="merged-timeline-card" style={{ marginTop: 'auto', marginBottom: '0' }}>
                            <p>Preparo da<br/>documentação</p>
                            <span>(1 a 4 meses)</span>
                        </div>
                        <div className="merged-timeline-dot" style={{ order: -1 }}></div>
                      </div>

                      <div className="merged-timeline-step">
                        <div className="merged-timeline-card">
                            <p>Protocolamento<br/>na Itália</p>
                            <span>(15 a 30 dias)</span>
                        </div>
                        <div className="merged-timeline-dot"></div>
                      </div>

                      <div className="merged-timeline-step">
                        <div className="merged-timeline-card" style={{ marginTop: 'auto', marginBottom: '0' }}>
                            <p>Deferimento<br/>do processo</p>
                            <span>(12 a 30 meses)</span>
                        </div>
                        <div className="merged-timeline-dot" style={{ order: -1 }}></div>
                      </div>
                  </div>
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 7: POR QUE A VIA JUDICIAL --- */}
          <section className="print-page bg-white relative">
            <div className="flex-1 flex overflow-hidden">
              <div className="flex-1 bg-stone-50">
                  <div className="mosaic-grid">
                    <img src={ASSETS_BASE_URL + 'porque_1_1x.webp'} alt="Amalfi" className="mosaic-img-card" />
                    <img src={ASSETS_BASE_URL + 'porque_2_1x.webp'} alt="Rome" className="mosaic-img-card" />
                    <img src={ASSETS_BASE_URL + 'porque_3_1x.webp'} alt="Venice" className="mosaic-img-card" />
                    <img src={ASSETS_BASE_URL + 'porque_4_1x.webp'} alt="Pisa" className="mosaic-img-card" />
                  </div>
              </div>
              <div className="flex-[1.1] p-16 flex flex-col justify-center">
                  <h2 className="text-[#9e1b22] uppercase leading-tight mb-8">
                    Via judicial: a <br/> única escolha inteligente
                  </h2>
                  <div className="space-y-4 text-stone-600 leading-relaxed text-justify">
                    <p>A via judicial é atualmente a <strong>única forma possível</strong> de reconhecimento da cidadania italiana para casos onde há "filas" intermináveis nos consulados ou impedimentos maternos (lei de 1948).</p>
                    <p>É a opção <strong>mais segura</strong>, com uma sentença oficial emitida por um juiz italiano, garantindo legitimidade e tranquilidade em cada etapa do seu processo de reconhecimento.</p>
                    <p>É também a <strong>mais prática</strong>, pois você não precisa viajar ou morar na Itália durante o processo. Nossa equipe especializada em solo italiano cuida de toda a burocracia judicial por você.</p>
                    <p>E ainda é a <strong>mais vantajosa</strong> financeiramente, permitindo incluir vários familiares no mesmo processo e dividir o investimento, tornando o sonho da cidadania muito mais acessível e real.</p>
                    <div className="mt-8 font-black text-stone-900 border-l-4 border-[#9e1b22] pl-4 text-lg italic">
                        "O caminho legítimo, eficiente e definitivo para conquistar sua cidadania com total confiança."
                    </div>
                  </div>
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 8: COMO FUNCIONA O PROCESSO --- */}
          <section className="print-page p-16 pb-0 bg-white flex flex-col" style={{ borderTop: '10px solid #9e1b22' }}>
            <header className="text-center mb-10">
                <h2 className="text-[#9e1b22] uppercase tracking-wide mb-2 m-0">Como funciona o processo</h2>
                <p className="text-xl text-stone-500 font-light m-0">O processo via judicial é dividido em 2 grandes fases:</p>
            </header>
            <div className="flex gap-10 flex-1">
                {/* FASE BRASIL */}
                <div className="process-card">
                  <img src={ASSETS_BASE_URL + 'brasil_proposta.webp'} className="process-card-header" alt="Bandeira do Brasil" />
                  <div className="px-8 flex-1 flex flex-col">
                      <h3 className="text-2xl font-black text-[#9e1b22] uppercase text-center border-b border-stone-100 pb-3 mb-6">Fase Brasil:</h3>
                      <ul className="space-y-3 p-0 list-none">
                          <li className="process-list-item">Pesquisa e busca das certidões italianas;</li>
                          <li className="process-list-item">Pesquisa e busca das certidões brasileiras;</li>
                          <li className="process-list-item">Análise das certidões;</li>
                          <li className="process-list-item font-black text-stone-900">Retificações (se necessário);</li>
                          <li className="process-list-item font-black text-stone-900">Tradução juramentada;</li>
                          <li className="process-list-item">Apostilamento;</li>
                          <li className="process-list-item">Envio para a Itália.</li>
                      </ul>
                  </div>
                </div>
                {/* FASE ITÁLIA (CORRIGIDO PARA IGUALAR ESTRUTURA) */}
                <div className="process-card">
                  <img src={ASSETS_BASE_URL + 'italia_proposta.webp'} className="process-card-header" alt="Itália Cinque Terre" />
                  <div className="px-8 flex-1 flex flex-col">
                      <h3 className="text-2xl font-black text-[#9e1b22] uppercase text-center border-b border-stone-100 pb-3 mb-6">Fase Itália:</h3>
                      <ul className="space-y-3 p-0 list-none">
                          <li className="process-list-item">Protocolamento do processo;</li>
                          <li className="process-list-item">Marcação da Audiência;</li>
                          <li className="process-list-item">Audiência;</li>
                          <li className="process-list-item font-black text-stone-900">Sentença Favorável.</li>
                      </ul>
                  </div>
                </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 9: DIFERENCIAIS --- */}
          <section className="print-page bg-force-red relative" style={{ borderTop: '8px solid #9e1b22', backgroundColor: "#9e1b22" }}>
            <div className="flex-1 flex flex-col p-16">
              <header className="mb-12 border-b border-white/20 pb-8 text-center">
                  <h2 className="text-white uppercase tracking-tight leading-none mb-2 m-0 font-lato font-black">Por que somos diferentes?</h2>
                  <p className="text-lg text-white/80 font-lato italic m-0">Excelência jurídica e transparência familiar em cada detalhe.</p>
              </header>

              <div className="flex-1 grid grid-cols-1 gap-6">
                  
                  {/* Card 1 */}
                  <div className="bg-white rounded-[35px] p-8 flex gap-8 items-start shadow-xl">
                    <div className="bg-[#9e1b22] text-white p-5 rounded-2xl shadow-lg flex-shrink-0">
                        <Gavel size={32} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-2xl font-black uppercase tracking-wide mb-3 flex items-center gap-3 text-black m-0 font-lato">
                          <span className="text-4xl text-stone-300 font-black">01</span> Assessoria Jurídica Especializada
                        </h3>
                        <p className="text-base leading-relaxed text-black text-justify m-0 font-lato">
                          Atuamos em todas as fases do processo com um time jurídico experiente no Brasil e na Itália. Somos a <span className="font-black border-b-2 border-[#9e1b22]/20">única assessoria verdadeiramente jurídica</span>, garantindo que seu direito seja defendido por profissionais habilitados do início ao fim.
                        </p>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-white rounded-[35px] p-8 flex gap-8 items-start shadow-xl">
                    <div className="bg-[#9e1b22] text-white p-5 rounded-2xl shadow-lg flex-shrink-0">
                        <Award size={32} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-2xl font-black uppercase tracking-wide mb-3 flex items-center gap-3 text-black m-0 font-lato">
                          <span className="text-4xl text-stone-300 font-black">02</span> 100% de Sentenças Favoráveis
                        </h3>
                        <p className="text-base leading-relaxed text-black text-justify m-0 font-lato">
                          Seu processo passa por 3 níveis de auditoria técnica. Contamos com advogados italianos com mais de 8 anos de atuação exclusiva em cidadania, mantendo um <span className="font-black border-b-2 border-[#9e1b22]/20">histórico impecável de vitórias judiciais</span>, o que traduz segurança máxima para o seu investimento.
                        </p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-white rounded-[35px] p-8 flex gap-8 items-start shadow-xl">
                    <div className="bg-[#9e1b22] text-white p-5 rounded-2xl shadow-lg flex-shrink-0">
                        <MessageSquare size={32} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-2xl font-black uppercase tracking-wide mb-3 flex items-center gap-3 text-black m-0 font-lato">
                          <span className="text-4xl text-stone-300 font-black">03</span> Transparência e Proximidade
                        </h3>
                        <p className="text-base leading-relaxed text-black text-justify m-0 font-lato">
                          Não somos apenas um escritório, somos parceiros da sua família. Criamos um <span className="font-black border-b-2 border-[#9e1b22]/20">grupo exclusivo de acompanhamento</span> para atualizações periódicas, onde o advogado gerente responde diretamente às suas dúvidas, eliminando intermediários.
                        </p>
                    </div>
                  </div>

              </div>
            </div>
            <UniversalFooter dark={true} />
          </section>

          {/* --- PAGE 10: COMPARATIVO --- */}
          <section className="print-page p-12 pb-0 bg-white flex flex-col" style={{ borderTop: '10px solid #9e1b22' }}>
            <header className="text-center mb-8">
                <h2 className="text-[#9e1b22] uppercase tracking-wide m-0">Comparativo de Serviços</h2>
            </header>

            <div className="flex-1 overflow-hidden">
                <table className="comp-table">
                  <thead>
                      <tr>
                        <th className="td-feature-name text-left">Benefícios / Características</th>
                        <th className="th-gioppo-active text-center">Gioppo & Conti</th>
                        <th className="bg-stone-500 text-white text-center font-black">Concorrência</th>
                      </tr>
                  </thead>
                  <tbody>
                      {[
                        { name: 'Buscas de certidões em território brasileiro?', gioppo: true, other: true },
                        { name: 'Buscas e taxas em território italiano?', gioppo: true, other: true },
                        { name: 'Custos inclusos com documentação', gioppo: true, other: false, bold: true },
                        { name: 'Apostilamento e traduções inclusas?', gioppo: true, other: true },
                        { name: 'Montagem da pasta documental?', gioppo: true, other: true },
                        { name: 'Atualizações no grupo familiar WhatsApp', gioppo: true, other: false },
                        { name: 'Escritório Físico próprio', gioppo: true, other: false },
                        { name: 'Advogado cuida do início ao fim', gioppo: true, other: false, bold: true },
                        { name: 'Segurança técnica (OAB)', gioppo: true, other: false },
                        { name: 'Parcelamento em Boleto bancário', gioppo: true, other: false },
                        { name: 'Equipe própria dedicada ao processo?', gioppo: true, other: false, bold: true },
                        { name: 'Retificações Judiciais', gioppo: 'Gratuito', other: 'R$ 5 a 7 mil', bold: true, isLast: true }
                      ].map((row, i) => (
                        <tr key={i} className={i % 2 === 1 ? 'bg-stone-50' : 'bg-white'}>
                            <td className={`td-feature-name ${row.bold ? 'font-black text-stone-900' : 'font-normal'}`}>{row.name}</td>
                            <td className="td-gioppo-active">
                              {typeof row.gioppo === 'boolean' ? (
                                row.gioppo ? <span className="icon-check-v">✓</span> : <span className="icon-cross-v">✕</span>
                              ) : row.gioppo}
                            </td>
                            <td className={`td-competitor-val ${row.isLast ? 'font-black text-stone-900' : 'font-normal'}`}>
                              {typeof row.other === 'boolean' ? (
                                row.other ? <span className="icon-check-v">✓</span> : <span className="icon-cross-v">✕</span>
                              ) : row.other}
                            </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
            </div>

            <UniversalFooter />
          </section>

          {/* --- PAGE 11: DEPOIMENTOS --- */}
          <section className="print-page p-12 pb-0 bg-white flex flex-col" style={{ borderTop: '10px solid #9e1b22' }}>
            <header className="text-center mb-8">
                <h2 className="text-[#9e1b22] uppercase tracking-wide m-0">Nossos clientes dizem</h2>
            </header>

            <div className="testimonials-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <img 
                    key={num}
                    src={ASSETS_BASE_URL + 'depoimento_' + num + '.webp'} 
                    className="testimonial-img-block" 
                    alt={'Depoimento ' + num}
                  />
                ))}
            </div>

            <UniversalFooter />
          </section>

          {/* --- PAGE 12: INVESTIMENTO --- */}
          <section className="print-page relative bg-white flex flex-col p-0">
            <div className="bg-force-red text-white p-12 pb-24 rounded-b-[60px] shadow-lg relative" style={{ backgroundColor: "#9e1b22" }}>
              <div className="relative z-10 flex justify-between items-end">
                  <div>
                    <h2 className="text-white m-0">Investimento</h2>
                    <p className="text-white/60 uppercase tracking-widest text-sm font-black m-0">Resumo Comercial</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80 text-white uppercase font-black tracking-widest m-0">Requerentes</p>
                    <p className="text-5xl font-black text-white leading-none m-0">{input.numberOfApplicants}</p>
                  </div>
              </div>
            </div>
            <div className="px-12 -mt-16 relative z-20 flex-1">
              <div className="bg-white rounded-[40px] shadow-2xl border border-stone-100 p-10 mb-8">
                  
                  {includedItems.length > 0 && (
                    <div className="mb-10 animate-fade-in">
                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 m-0">Serviços Inclusos nesta Proposta</p>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                          {includedItems.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-xs text-stone-600 font-bold border-b border-stone-50 pb-1">
                                <CheckCircle size={12} className="text-[#9e1b22]" /> 
                                <span className="flex-1">
                                    {item.label} 
                                    {typeof item.qty === 'number' && item.qty > 0 && (
                                        <span className="ml-1 text-[#9e1b22] font-black text-sm">
                                            x{item.qty}
                                        </span>
                                    )}
                                </span>
                              </div>
                          ))}
                        </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-stone-100 pt-10 mb-10 items-end">
                    <div className="text-left">
                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1 m-0">Valor Bruto</p>
                        <p className="text-xl text-stone-400 line-through opacity-60 m-0">{formatCurrency(totals.displayedGrossTotal)}</p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                        <p className="text-[10px] font-black text-[#9e1b22] uppercase tracking-widest mb-1 m-0">Valor Final à Vista</p>
                        <p className="text-4xl md:text-5xl font-black text-[#9e1b22] tracking-tighter m-0 leading-tight">
                          {formatCurrency(totals.cashTotal)}
                        </p>
                    </div>
                  </div>
                  <div className="bg-stone-900 text-white rounded-[35px] p-10 relative overflow-hidden shadow-2xl">
                    <h3 className="text-2xl font-black mb-8 text-white border-b border-white/10 pb-4 uppercase m-0">Formas de Pagamento</h3>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-white/5 pb-5">
                          <div><p className="font-black text-lg text-yellow-500 m-0">Parcelamento em 12x</p></div>
                          <div className="text-right"><p className="font-black text-2xl text-white tracking-tighter m-0">{input.payment12x.value}</p></div>
                        </div>
                        {input.payment24x.active && (
                          <div className="flex items-center justify-between border-b border-white/5 pb-5">
                              <div><p className="font-bold text-white/70 m-0">24x Parcelas</p></div>
                              <div className="text-right"><p className="font-black text-xl text-white tracking-tighter m-0">{input.payment24x.value}</p></div>
                          </div>
                        )}
                        {input.payment36x.active && (
                          <div className="flex items-center justify-between">
                              <div><p className="font-bold text-white/70 m-0">36x Parcelas</p></div>
                              <div className="text-right"><p className="font-black text-xl text-white tracking-tighter m-0">{input.payment36x.value}</p></div>
                          </div>
                        )}
                    </div>
                  </div>
                  
                  {/* BOTÃO DE PAGAMENTO NOVO */}
                  {input.paymentLink && (
                    <div className="mt-6 mb-2">
                        <a 
                          href={getSafeUrl(input.paymentLink)}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="block w-full bg-green-600 text-white text-center py-4 rounded-xl font-black uppercase tracking-widest hover:bg-green-700 transition-colors no-underline"
                          style={{ textDecoration: 'none' }}
                        >
                          CLIQUE AQUI PARA INICIAR O PAGAMENTO
                        </a>
                    </div>
                  )}

                  <div className="mt-8 pt-6 border-t border-stone-100 flex justify-between text-[10px] uppercase tracking-widest text-stone-400 font-bold">
                    <span>Responsável: {input.consultantName || 'Não informado'}</span>
                    <span>Data: {formattedProposalDate}</span>
                  </div>
              </div>
            </div>
            <UniversalFooter />
          </section>

          {/* --- PAGE 13: O SONHO DA CIDADANIA --- */}
          <section className="print-page bg-white flex flex-col" style={{ borderTop: '10px solid #9e1b22' }}>
            <div className="dream-section">
              <div className="dream-text-content">
                  <h1 className="text-[#9e1b22] mb-0" style={{ fontSize: '3rem' }}>
                    O Sonho da Cidadania
                  </h1>
                  <h2 className="dream-highlight m-0 mb-8" style={{ fontSize: '2rem' }}>feito realidade.</h2>
                  
                  <div className="px-16 text-stone-700 leading-relaxed text-center">
                    <p>
                        Ter o passaporte bordô em mãos é muito mais do que um documento de viagem. É o resgate de uma herança, a honra aos seus antepassados e a abertura de um mundo de oportunidades para você e as próximas gerações.
                    </p>
                    <p>
                        Na <span className="font-black text-stone-900">Gioppo & Conti</span>, entendemos que cada processo carrega uma história familiar única. Nossa missão é guiar você com a segurança de quem já realizou este sonho para centenas de famílias.
                    </p>
                    <p className="font-black text-stone-900 text-lg mt-6">
                        O seu legado europeu começa aqui. Sinta o orgulho de pertencer à sua história.
                    </p>
                  </div>
              </div>
              <div className="dream-image-content">
                  <div className="dream-image-bg"></div>
                  <img 
                    src={ASSETS_BASE_URL + 'passaport_final_1.webp'} 
                    className="dream-passport" 
                    alt="Passaporte Italiano" 
                  />
              </div>
            </div>
            
            <UniversalFooter />
          </section>

        </div>
      </div>
    </div>
  );
};

export default ProposalPreview;
