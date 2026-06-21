import React, { useEffect, useState, useRef } from 'react';
import { ProposalInput, ProposalTotals, CustomSlide, CompanyContext } from '../types';
import { formatCurrency } from '../utils/format';
import { 
  ArrowLeft, 
  Instagram, 
  Facebook, 
  Youtube, 
  Linkedin,
  CheckCircle,
} from 'lucide-react';
import { ASSETS_BASE_URL } from '../constants';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ProposalPreviewProps {
  input: ProposalInput;
  totals: ProposalTotals;
  onBack: () => void;
  autoPrint?: boolean;
}

const ProposalPreview: React.FC<ProposalPreviewProps> = ({ input, totals, onBack, autoPrint = false }) => {
  const [scale, setScale] = useState(1);
  const [slides, setSlides] = useState<CustomSlide[]>([]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load custom slides 
  useEffect(() => {
    const fetchSlides = async () => {
      const { getSlidesData } = await import('../services/slidesService');
      const loadedSlides = await getSlidesData();
      
      // Using companyContext from input if available, else fallback to search param or 'italia'
      const searchComp = new URLSearchParams(window.location.search).get('company');
      const comp = (input.companyContext as CompanyContext) || (searchComp as CompanyContext) || 'italia';
      let companySlides = (Array.isArray(loadedSlides) ? loadedSlides : []).filter((s:any) => s.company === comp).sort((a:any,b:any) => a.order - b.order);
      
      const hasCapa = companySlides.some(s => s.type === 'fixed_capa');
      const hasResumo = companySlides.some(s => s.type === 'fixed_resumo');
      
      if (!hasCapa || !hasResumo) {
        const newSlides = [...companySlides];
        if (!hasCapa) {
          newSlides.unshift({
            id: `fixed-capa-${comp}`,
            order: -1,
            company: comp,
            type: 'fixed_capa'
          });
        }
        if (!hasResumo) {
          newSlides.push({
            id: `fixed-resumo-${comp}`,
            order: 999,
            company: comp,
            type: 'fixed_resumo'
          });
        }
        companySlides = newSlides.sort((a,b) => a.order - b.order);
      }
      
      setSlides(companySlides);
    };

    fetchSlides();
  }, []);

  // Responsive scaling for preview on desktop
  useEffect(() => {
    const handleResize = () => {
      const standardWidth = 1920; 
      const availableWidth = window.innerWidth - 64; 
      
      const newScale = availableWidth < standardWidth ? availableWidth / standardWidth : 1;
      setScale(newScale);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNativePrint = async () => {
    if (!containerRef.current) return;
    
    setIsGeneratingPdf(true);
    
    try {
      // Create new PDF (landscape, pixels format)
      // 1920x1080 at 72dpi = 508x285.75 mm, but jsPDF supports 'pt' or we can just map 1920x1080
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1920, 1080]
      });

      // Get all slides inside the container
      const slideElements = containerRef.current.querySelectorAll('.print-slide');
      
      for (let i = 0; i < slideElements.length; i++) {
        const slide = slideElements[i] as HTMLElement;
        
        // Render slide to canvas
        const canvas = await html2canvas(slide, {
          scale: 2, // High resolution
          useCORS: true, 
          allowTaint: true,
          windowWidth: 1920,
          windowHeight: 1080
        });
        
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        
        if (i > 0) {
          pdf.addPage([1920, 1080], 'landscape');
        }
        
        pdf.addImage(imgData, 'JPEG', 0, 0, 1920, 1080);
      }
      
      const filename = `Proposta_${input.clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'cliente'}.pdf`;
      pdf.save(filename);
      
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      alert("Ocorreu um erro ao gerar o PDF. Verifique o console.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        handleNativePrint();
      }, 1000); // Give fonts some time to load
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const getSafeUrl = (url: string) => {
    if (!url) return '#';
    const cleanUrl = url.trim();
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) return cleanUrl;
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
    <div className={`absolute bottom-16 left-32 right-32 z-50 flex justify-between items-end ${dark ? 'text-white/60' : 'text-stone-400'}`}>
      <div className="leading-tight max-w-lg font-lato uppercase tracking-wider">
        <p className="font-black mb-1 text-sm">GCR Group</p>
        <p className="opacity-90 text-xs mb-1">Av. Conselheiro Nébias, 444 - conj. 1705, Boqueirão, Santos/SP</p>
        <p className="opacity-90 font-bold text-xs">CNPJ: 46.848.899/0001-06 • Proposta válida por 15 dias.</p>
      </div>
      
      <div className="flex gap-4 opacity-50">
        <a href="https://www.instagram.com/gioppoeconti/" target="_blank" rel="noopener noreferrer"><Instagram size={20} /></a>
        <a href="https://www.facebook.com/gioppoitaliana/" target="_blank" rel="noopener noreferrer"><Facebook size={20} /></a>
        <a href="https://www.youtube.com/@gioppoeconti.cidadania" target="_blank" rel="noopener noreferrer"><Youtube size={20} /></a>
        <a href="https://br.linkedin.com/company/gioppo-e-conti" target="_blank" rel="noopener noreferrer"><Linkedin size={20} /></a>
      </div>
    </div>
  );

  return (
    <div className="bg-stone-900 min-h-screen py-8 font-lato text-stone-900 flex flex-col items-center w-full overflow-x-hidden">
      
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap');

          .font-lato { font-family: 'Lato', sans-serif; }

          @media print {
            @page {
                size: 1920px 1080px;
                margin: 0;
            }

            html, body {
                width: 1920px !important;
                min-width: 1920px !important;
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
                width: 1920px !important;
                margin: 0 !important;
                padding: 0 !important;
                transform: none !important;
            }

            .print-slide {
                page-break-after: always !important;
                break-after: page !important;
                margin: 0 !important;
                box-shadow: none !important;
                width: 1920px !important;
                height: 1080px !important;
                border: none !important;
                print-color-adjust: exact !important;
                -webkit-print-color-adjust: exact !important;
            }
            
            .no-print {
                display: none !important;
            }
          }

          .print-slide {
            width: 1920px;
            height: 1080px;
            margin: 0 auto;
            margin-bottom: 24px;
            background: white;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            position: relative;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            flex-shrink: 0;
            transform-origin: top center;
          }
        `}
      </style>

      {/* FIXED TOP BAR */}
      <div className="fixed top-0 left-0 w-full bg-stone-800 text-white p-4 flex justify-between items-center z-50 shadow-lg no-print">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-2 bg-stone-700 hover:bg-stone-600 rounded-lg font-bold transition-colors"
        >
          <ArrowLeft size={18} /> Voltar para Edição
        </button>

        <div className="flex gap-4">
          <button 
            onClick={handleNativePrint}
            disabled={isGeneratingPdf}
            className="flex items-center justify-center gap-2 px-8 py-3 w-64 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white rounded-lg font-black tracking-widest uppercase transition-colors shadow-lg"
          >
            {isGeneratingPdf ? 'Gerando PDF...' : 'Imprimir / Gerar PDF'}
          </button>
        </div>
      </div>

      <div className="pt-24 w-full flex flex-col items-center">
        
        <div 
          id="printable-proposal-container" 
          ref={containerRef}
          style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}
          className="flex flex-col mb-[50vh]"
        >

          {slides.map((slide, idx) => {
            if (slide.type === 'fixed_capa') {
              return (
                <section key={slide.id} className="print-slide bg-[#9e1b22] text-white">
                  <div className="absolute inset-0 z-0 opacity-20">
                    {/* Could be an abstract pattern or large logo outline */}
                  </div>
      
                  <div className="relative z-10 w-full h-full flex flex-col justify-center px-32 pb-24">
                    <div className="max-w-4xl">
                       <h2 className="text-4xl font-black text-red-200 uppercase tracking-widest mb-4">GCR Group</h2>
                       <h1 className="text-8xl font-black leading-none mb-12 uppercase" style={{ fontSize: '110px' }}>
                          Proposta de<br/>Investimento
                       </h1>
      
                       <div className="bg-black/20 backdrop-blur-md p-10 rounded-3xl border border-white/10 inline-block">
                          <p className="text-3xl font-black tracking-widest uppercase mb-4 text-white">
                            Seja bem-vindo(a), {input.clientName || '[Nome do Cliente]'}
                          </p>
                          <p className="text-xl text-red-200 uppercase font-bold tracking-widest">
                            Consultor: {input.consultantName || 'Não Informado'}
                          </p>
                       </div>
                    </div>
                  </div>
                  <UniversalFooter dark={true} />
                </section>
              );
            }
            
            if (slide.type === 'fixed_resumo') {
              return (
                <section key={slide.id} className="print-slide bg-stone-50">
                  {/* Header Red Bar */}
                  <div className="h-64 bg-[#9e1b22] w-full flex items-center justify-between px-32 shrink-0 rounded-b-[60px] shadow-2xl relative z-20">
                      <div>
                        <h2 className="text-7xl font-black text-white m-0 tracking-tight">Investimento</h2>
                        <p className="text-red-200 text-3xl font-bold tracking-widest uppercase m-0 mt-4">Resumo Comercial</p>
                      </div>
                      <div className="text-right flex items-center gap-6">
                        <p className="text-red-200 text-2xl font-black tracking-widest uppercase m-0 mt-4">Requerentes</p>
                        <p className="text-8xl font-black text-white leading-none m-0">{input.numberOfApplicants}</p>
                      </div>
                  </div>
      
                  <div className="flex-1 px-32 py-12 flex gap-12 relative z-10 w-full h-[calc(1080px-256px)]">
                      
                      {/* Left Column: Services included */}
                      <div className="flex-1 bg-white rounded-[40px] p-12 shadow-xl border border-stone-100 flex flex-col justify-start">
                        <h3 className="text-2xl font-black text-stone-400 uppercase tracking-widest mb-10 w-full border-b border-stone-100 pb-6">Serviços inclusos nesta proposta</h3>
                        <div className="grid grid-cols-1 gap-6 w-full">
                          {includedItems.map((svc, i) => (
                            <div key={i} className="flex items-center gap-4 text-2xl font-bold text-stone-700">
                                <CheckCircle className="w-8 h-8 text-[#9e1b22]" />
                                {svc.label}
                                {typeof svc.qty === 'number' && svc.qty > 0 && (
                                  <span className="text-[#9e1b22] ml-auto font-black">x{svc.qty}</span>
                                )}
                            </div>
                          ))}
                        </div>
                      </div>
      
                      {/* Right Column: Values */}
                      <div className="flex-1 flex flex-col gap-10">
                        <div className="bg-white rounded-[40px] p-12 shadow-xl border border-stone-100 text-right flex flex-col justify-center">
                            <p className="text-xl font-black text-stone-400 uppercase tracking-widest mb-2">Valor Bruto</p>
                            <p className="text-4xl text-stone-300 line-through mb-10 font-black">{formatCurrency(totals.displayedGrossTotal)}</p>
                            
                            <p className="text-3xl font-black text-[#9e1b22] uppercase tracking-widest mb-4">Valor Final à Vista</p>
                            <p className="text-7xl font-black text-[#9e1b22] tracking-tighter">{formatCurrency(totals.cashTotal)}</p>
                        </div>
      
                        <div className="bg-stone-900 rounded-[40px] p-12 shadow-2xl flex-1 flex flex-col justify-center text-white relative overflow-hidden">
                            {/* Decorative background element */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-bl-full pointer-events-none"></div>
      
                            <h3 className="text-3xl font-black text-white mb-10 border-b border-white/10 pb-6 uppercase">FORMAS DE PAGAMENTO</h3>
                            
                            <div className="space-y-8 relative z-10 w-full">
                              <div className="flex justify-between items-center border-b border-white/10 pb-8">
                                  <span className="text-3xl font-black text-yellow-500 uppercase tracking-widest">Parcelamento 12x</span>
                                  <span className="text-4xl font-black">{input.payment12x.value}</span>
                              </div>
                              {input.payment24x.active && (
                                <div className="flex justify-between items-center border-b border-white/10 pb-8">
                                    <span className="text-2xl font-bold text-white/70 uppercase tracking-widest">24x Parcelas</span>
                                    <span className="text-3xl font-black">{input.payment24x.value}</span>
                                </div>
                              )}
                              {input.payment36x.active && (
                                <div className="flex justify-between items-center">
                                    <span className="text-2xl font-bold text-white/70 uppercase tracking-widest">36x Parcelas</span>
                                    <span className="text-3xl font-black">{input.payment36x.value}</span>
                                </div>
                              )}
      
                              {input.paymentLink && (
                                <div className="mt-8 pt-6">
                                  <a 
                                    href={getSafeUrl(input.paymentLink)}
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="block w-full bg-green-600/20 border border-green-500/50 text-green-400 text-center py-6 rounded-2xl font-black text-2xl uppercase tracking-widest hover:bg-green-600 hover:text-white transition-colors no-underline"
                                    style={{ textDecoration: 'none' }}
                                  >
                                    PAGAR AGORA
                                  </a>
                                </div>
                              )}
                            </div>
                        </div>
                      </div>
                  </div>
                  
                  <UniversalFooter />
                </section>
              );
            }

            return (
               <section key={slide.id} className="print-slide bg-black">
                  {slide.bgImageUrl && (
                    <img src={slide.bgImageUrl} alt={`Slide ${idx+1}`} className="w-full h-full object-cover" />
                  )}
               </section>
            );
          })}

        </div>
      </div>
    </div>
  );
};

export default ProposalPreview;
