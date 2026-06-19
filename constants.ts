
import { PricingConfig, UserRole } from './types';

// O base URL para assets internos agora aponta para a pasta assets
export const ASSETS_BASE_URL = './assets/';

// Helper para criar array inicial preenchido até 40 posições
const defaultDiscounts = [
  0, 0, 38.15, 53.10, 60.0, 65.0, 68.0, 70.0, 70.0, 70.0, 70.0
];
while (defaultDiscounts.length <= 40) {
  defaultDiscounts.push(70.0);
}

export const DEFAULT_CONFIG: PricingConfig = {
  baseValue: 25000,
  // adminFee removido
  
  // Novos Preços Padrão
  priceItalianBirth: 2500,
  priceItalianMarriage: 2500,
  priceBrazilianDocs: 250,
  // priceBrazilianDocsRJ removido
  priceNotaryAct: 500,
  priceCNN: 0,
  shippingPrice: 400, // DHL
  pricePOA: 0,
  translationPrice: 220,
  apostillePrice: 100,

  interestRate: 14,
  
  applicantDiscounts: defaultDiscounts,

  labels: {
    sectionClient: 'Dados do Cliente',
    sectionDocs: 'Documentação & Serviços',
    sectionCommercial: 'Condições Comerciais',
    inputClientName: 'Nome Principal (Título)',
    inputDiscount: 'Desconto Comercial (R$)',
    inputPaymentLink: 'Link de Pagamento'
  }
};
