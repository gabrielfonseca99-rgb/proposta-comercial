import React from 'react';
import { ProposalTotals } from '../types';
import { formatCurrency } from '../utils/format';
import { Loader2 } from 'lucide-react';

interface PreviewCardProps {
  totals: ProposalTotals;
  numberOfApplicants: number;
  onGenerate: () => void;
  isGenerating: boolean;
  selectedInstallments?: string[]; // Array of strings (12x is always index 0)
}

const PreviewCard: React.FC<PreviewCardProps> = ({ totals, numberOfApplicants, onGenerate, isGenerating, selectedInstallments }) => {
  
  // 12x is always mandatory and first in the list
  const primaryInstallment = selectedInstallments && selectedInstallments.length > 0 ? selectedInstallments[0] : null;
  const otherInstallments = selectedInstallments && selectedInstallments.length > 1 ? selectedInstallments.slice(1) : [];

  return (
    <div className="w-full max-w-md mx-auto bg-gradient-to-br from-bordeaux-900 to-bordeaux-800 text-white rounded-2xl shadow-2xl overflow-hidden border border-bordeaux-700 sticky top-6">
      
      {/* Header */}
      <div className="bg-bordeaux-950/50 p-4 text-center border-b border-bordeaux-700/50 backdrop-blur-sm">
        <span className="inline-block px-3 py-1 rounded-full bg-yellow-600/20 text-yellow-400 text-xs font-bold tracking-widest uppercase border border-yellow-600/30">
          {numberOfApplicants} {numberOfApplicants === 1 ? 'Requerente' : 'Requerentes'}
        </span>
        <h2 className="mt-2 font-serif text-2xl tracking-wide text-white/90">Investimento</h2>
      </div>

      <div className="p-8 space-y-8">
        
        {/* Cash Price Block */}
        <div className="space-y-1 text-center">
          <p className="text-sm font-medium text-bordeaux-300 uppercase tracking-wider mb-2">Valor à Vista</p>
          <div className="relative inline-block">
            {/* Uses the "displayedGrossTotal" which includes +40% honoraries logic for visual anchor */}
            <span className="block text-bordeaux-400 line-through text-sm">
              De {formatCurrency(totals.displayedGrossTotal)}
            </span>
            <span className="block text-4xl md:text-5xl font-serif font-bold text-white tracking-tight mt-1">
              {formatCurrency(totals.cashTotal)}
            </span>
          </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-bordeaux-500 to-transparent opacity-30"></div>

        {/* Installment Price Block */}
        <div className="space-y-1 text-center">
           <p className="text-sm font-medium text-bordeaux-300 uppercase tracking-wider mb-2">Valor Parcelado</p>
           <div className="relative inline-block w-full">
            
            {/* Logic Change: Don't show total debt. Show the 12x option as the hero. */}
            <span className="block font-serif font-bold text-yellow-500/90 tracking-tight text-xl md:text-2xl mt-1 mb-2">
              {primaryInstallment || "Consulte opções"}
            </span>

            {/* List other options (24x, 36x) below if active */}
            {otherInstallments.length > 0 && (
              <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-bordeaux-700/30">
                {otherInstallments.map((text, index) => (
                  <div key={index} className="pb-1 last:pb-0">
                    <span className="block text-bordeaux-100/90 text-sm font-medium leading-tight">
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="p-6 bg-bordeaux-950/30 border-t border-bordeaux-700/50">
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full group relative flex items-center justify-center py-4 px-6 rounded-xl bg-white text-bordeaux-900 font-bold uppercase tracking-widest text-sm hover:bg-stone-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processando...
            </>
          ) : (
            <>
              Gerar Proposta
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PreviewCard;