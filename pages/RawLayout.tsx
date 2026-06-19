import React from 'react';
import ProposalPreview from '../components/ProposalPreview';
import { ProposalInput, ProposalTotals } from '../types';

const RawLayout: React.FC = () => {
  const dummyInput: ProposalInput = {
    clientName: '[NOME DO CLIENTE]',
    proposalDate: new Date().toISOString().split('T')[0],
    calculationMode: 'auto',
    manualCashValue: 0,
    numberOfApplicants: 1,
    qtyItalianMarriage: 1,
    qtyItalianBirth: 1,
    qtyBrazilianDocs: 0,
    // qtyBrazilianDocsRJ removido
    qtyNotaryAct: 0,
    qtyCNN: 0,
    qtyPOA: 0,
    qtyApostille: 1,
    qtyTranslation: 1,
    qtyShipping: 1,
    discount: 0,
    paymentLink: 'https://seulinkdepagamento.com',
    payment12x: { active: true, value: '12x de R$ 0.000,00' },
    payment24x: { active: true, value: '24x de R$ 0.000,00' },
    payment36x: { active: true, value: '36x de R$ 0.000,00' },
    payment12xDownPayment: 0,
    payment24xDownPayment: 0,
    payment36xDownPayment: 0
  };

  const dummyTotals: ProposalTotals = {
    grossTotal: 30000,
    displayedGrossTotal: 42000,
    cashTotal: 25000,
    installmentTotal: 35000
  };

  return (
    <div className="min-h-screen">
      <ProposalPreview 
        input={dummyInput} 
        totals={dummyTotals} 
        onBack={() => window.history.back()} 
        autoPrint={false}
      />
    </div>
  );
};

export default RawLayout;