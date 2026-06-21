import React, { useState, useEffect } from 'react';
import { Camera, Plus, Trash2, ArrowUp, ArrowDown, LayoutTemplate, Loader2 } from 'lucide-react';
import { CompanyContext, CustomSlide } from '../types';
import { saveSlidesData, getSlidesData } from '../services/slidesService';

const SlidesManager: React.FC = () => {
  const [slides, setSlides] = useState<CustomSlide[]>([]);
  const [activeCompany, setActiveCompany] = useState<CompanyContext>('italia');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSlides = async () => {
      const data = await getSlidesData();
      if (data && data.length > 0) {
        setSlides(data);
      }
      setIsLoading(false);
    };
    fetchSlides();
  }, []);

  // Ensure fixed slides exist for the active company
  useEffect(() => {
    if (isLoading) return;
    const currentCompanySlides = slides.filter(s => s.company === activeCompany);
    const hasCapa = currentCompanySlides.some(s => s.type === 'fixed_capa');
    const hasResumo = currentCompanySlides.some(s => s.type === 'fixed_resumo');
    
    if (!hasCapa || !hasResumo) {
      const newSlides = [...slides];
      if (!hasCapa) {
        newSlides.push({
          id: `fixed-capa-${activeCompany}`,
          order: -1, // Will sort to top
          company: activeCompany,
          type: 'fixed_capa'
        });
      }
      if (!hasResumo) {
        newSlides.push({
          id: `fixed-resumo-${activeCompany}`,
          order: 999, // Will sort to bottom
          company: activeCompany,
          type: 'fixed_resumo'
        });
      }
      
      // Re-normalize orders
      const filtered = newSlides.filter(s => s.company === activeCompany).sort((a,b) => a.order - b.order).map((s, i) => ({ ...s, order: i }));
      const others = newSlides.filter(s => s.company !== activeCompany);
      saveSlides([...others, ...filtered]);
    }
  }, [slides, activeCompany, isLoading]);

  const saveSlides = async (newSlides: CustomSlide[]) => {
    setSlides(newSlides);
    await saveSlidesData(newSlides);
  };

  const handleCreateSlide = () => {
    const currentCompanySlides = slides.filter(s => s.company === activeCompany).sort((a,b) => a.order - b.order);
    // Insert new custom slide before the last slide if it's the fixed_resumo or something
    
    const newSlide: CustomSlide = {
      id: crypto.randomUUID(),
      order: currentCompanySlides.length > 1 ? currentCompanySlides.length - 1 : currentCompanySlides.length,
      bgImageUrl: '',
      company: activeCompany,
      type: 'custom'
    };
    
    // Shift orders of slides after insertion point
    const updatedCompanySlides = currentCompanySlides.map(s => {
      if (s.order >= newSlide.order) {
        return { ...s, order: s.order + 1 };
      }
      return s;
    });
    
    const others = slides.filter(s => s.company !== activeCompany);
    saveSlides([...others, ...updatedCompanySlides, newSlide]);
  };

  const handleDeleteSlide = (id: string) => {
    const newSlides = slides.filter(s => s.id !== id);
    // Reorder remaining
    const filtered = newSlides.filter(s => s.company === activeCompany).map((s, i) => ({ ...s, order: i }));
    const others = newSlides.filter(s => s.company !== activeCompany);
    saveSlides([...others, ...filtered]);
  };

  const handleImageUpload = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
       const newSlides = slides.map(s => s.id === id ? { ...s, bgImageUrl: e.target?.result as string } : s);
       saveSlides(newSlides);
    };
    reader.readAsDataURL(file);
  };

  const moveSlide = (id: string, dir: 'up' | 'down') => {
    const currentCompanySlides = slides.filter(s => s.company === activeCompany).sort((a,b) => a.order - b.order);
    const idx = currentCompanySlides.findIndex(s => s.id === id);
    if (dir === 'up' && idx > 0) {
       const temp = currentCompanySlides[idx].order;
       currentCompanySlides[idx].order = currentCompanySlides[idx-1].order;
       currentCompanySlides[idx-1].order = temp;
    } else if (dir === 'down' && idx < currentCompanySlides.length - 1) {
       const temp = currentCompanySlides[idx].order;
       currentCompanySlides[idx].order = currentCompanySlides[idx+1].order;
       currentCompanySlides[idx+1].order = temp;
    }
    
    // Merge back
    const others = slides.filter(s => s.company !== activeCompany);
    saveSlides([...others, ...currentCompanySlides]);
  };

  const currentCompanySlides = slides.filter(s => s.company === activeCompany).sort((a,b) => a.order - b.order);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-serif text-stone-900 dark:text-white font-bold flex items-center gap-3">
            <LayoutTemplate className="w-8 h-8 text-bordeaux-800 dark:text-bordeaux-400" />
            Layout da Proposta (Slides)
          </h1>
          <p className="mt-2 text-stone-600 dark:text-stone-400">Gerencie e reordene os slides da proposta, incluindo páginas fixas.</p>
        </div>
        
        <div className="flex gap-4">
          <button 
             onClick={() => {
                alert('Layout salvo com sucesso!');
             }}
             className="bg-stone-200 dark:bg-stone-700 hover:bg-stone-300 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-sm"
          >
            Salvar Layout
          </button>
          
          <button 
             onClick={() => {
                window.open(`/#/consultant?company=${activeCompany}&load=true&autoprint=true`, '_blank');
             }}
             className="bg-bordeaux-700 hover:bg-bordeaux-800 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-sm"
          >
            <LayoutTemplate className="w-5 h-5"/>
            Visualizar PDF Completo
          </button>

          <button 
             onClick={handleCreateSlide}
             className="bg-bordeaux-700 hover:bg-bordeaux-800 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5"/>
            Novo Slide
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['italia', 'portugal'] as CompanyContext[]).map(comp => (
          <button 
             key={comp}
             onClick={() => setActiveCompany(comp)}
             className={`px-4 py-2 rounded-full text-sm font-bold capitalize transition-colors ${
               activeCompany === comp ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
             }`}
          >
            {comp.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
         {currentCompanySlides.map((slide, idx) => {
            const isFixedCapa = slide.type === 'fixed_capa';
            const isFixedResumo = slide.type === 'fixed_resumo';
            const isFixed = isFixedCapa || isFixedResumo;
            
            return (
              <div key={slide.id} className="bg-white dark:bg-stone-800 rounded-3xl overflow-hidden shadow-sm border border-stone-200 dark:border-stone-700 flex flex-col group">
                 <div className={`aspect-[16/9] w-full relative ${isFixed ? 'bg-bordeaux-900' : 'bg-stone-100 dark:bg-stone-900'}`}>
                    {slide.bgImageUrl ? (
                      <img src={slide.bgImageUrl} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                    ) : isFixed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center text-white/50 gap-2 p-8 text-center">
                         <LayoutTemplate className="w-16 h-16 opacity-50 mb-2" />
                         <span className="text-xl font-bold uppercase tracking-widest text-white/80">
                           {isFixedCapa ? 'CAPA DA PROPOSTA' : 'RESUMO COMERCIAL'}
                         </span>
                         <span className="text-sm font-medium">Conteúdo gerado automaticamente com os dados do cliente</span>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-2">
                         <Camera className="w-12 h-12 opacity-50" />
                         <span className="text-sm font-medium">Nenhuma imagem (1920x1080)</span>
                      </div>
                    )}
                    
                    {!isFixed && (
                      <>
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center pointer-events-none">
                           <span className="text-white font-bold mb-4 drop-shadow-md">Alterar Imagem</span>
                        </div>
                        
                        <input 
                           type="file" 
                           accept="image/*"
                           className="absolute inset-0 opacity-0 cursor-pointer z-10"
                           onChange={(e) => {
                             if (e.target.files && e.target.files[0]) {
                               handleImageUpload(slide.id, e.target.files[0]);
                             }
                           }}
                        />
                      </>
                    )}
                 </div>
                 
                 <div className="p-4 flex items-center justify-between border-t border-stone-100 dark:border-stone-700">
                    <div className="flex items-center gap-2">
                       <span className="font-bold text-stone-700 dark:text-stone-300">
                         {isFixedCapa ? 'Capa' : isFixedResumo ? 'Resumo Comercial' : `Slide Personalizado`}
                       </span>
                    </div>
                    
                    <div className="flex gap-2">
                       <button 
                         onClick={() => moveSlide(slide.id, 'up')}
                         disabled={idx === 0}
                         className="p-2 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed bg-stone-100 dark:bg-stone-700/50 rounded-lg transition-colors"
                       >
                          <ArrowUp className="w-4 h-4" />
                       </button>
                       <button 
                         onClick={() => moveSlide(slide.id, 'down')}
                         disabled={idx === currentCompanySlides.length - 1}
                         className="p-2 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed bg-stone-100 dark:bg-stone-700/50 rounded-lg transition-colors"
                       >
                          <ArrowDown className="w-4 h-4" />
                       </button>
                       
                       <button 
                         onClick={() => handleDeleteSlide(slide.id)}
                         disabled={isFixed}
                         className={`p-2 rounded-lg transition-colors ml-2 ${isFixed ? 'opacity-30 cursor-not-allowed text-stone-400 bg-stone-100 dark:bg-stone-800' : 'text-red-500 hover:text-white hover:bg-red-500 bg-red-50 dark:bg-red-900/30'}`}
                       >
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                 </div>
              </div>
            );
          })}
         
         {currentCompanySlides.length === 0 && (
           <div className="col-span-full py-16 text-center text-stone-500 flex flex-col items-center justify-center border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-3xl">
              <LayoutTemplate className="w-12 h-12 mb-4 opacity-50" />
              <p className="font-medium text-lg">Nenhum slide cadastrado para esta empresa.</p>
              <p className="text-sm">Clique em "Novo Slide" para adicionar.</p>
           </div>
         )}
      </div>
    </div>
  );
};

export default SlidesManager;
