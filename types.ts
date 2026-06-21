
export interface PricingConfig {
  baseValue: number;
  // adminFee removido
  
  // Campos de Preços de Serviços
  priceItalianBirth: number;      // Nascita
  priceItalianMarriage: number;   // Casamento Italiano
  priceBrazilianDocs: number;     // Certidões Brasileiras
  // priceBrazilianDocsRJ removido
  priceNotaryAct: number;         // Ata Notarial
  priceCNN: number;               // CNN
  pricePOA: number;               // Procurações
  
  apostillePrice: number;
  translationPrice: number;
  shippingPrice: number;
  
  interestRate: number; // Percentage
  
  // Discounts per person based on total number of applicants.
  applicantDiscounts: number[]; 

  // Custom Labels (Frontend Display)
  labels: {
    sectionClient: string;
    sectionDocs: string;
    sectionCommercial: string;
    inputClientName: string;
    inputDiscount: string;
    inputPaymentLink: string;
  };
}

export interface PaymentOption {
  active: boolean;
  value: string;
}

export interface ProposalInput {
  clientName: string;
  clientState?: string;
  proposalDate: string;
  consultantName?: string; 
  companyContext?: string;
  
  // Modo de Cálculo
  calculationMode: 'auto' | 'manual';
  manualCashValue: number;

  // Quantidades atualizadas
  qtyItalianBirth: number;
  qtyItalianMarriage: number;
  qtyBrazilianDocs: number;
  // qtyBrazilianDocsRJ removido
  qtyNotaryAct: number;
  qtyCNN: number;
  qtyPOA: number;
  qtyApostille: number;
  qtyTranslation: number;
  qtyShipping: number;
  
  discount: number;
  paymentLink: string;
  numberOfApplicants: number;

  // Payment Options
  payment12x: PaymentOption;
  payment24x: PaymentOption;
  payment36x: PaymentOption;
  
  // Down Payments
  payment12xDownPayment: number;
  payment24xDownPayment: number;
  payment36xDownPayment: number; 
}

export interface ProposalTotals {
  grossTotal: number;
  displayedGrossTotal: number;
  cashTotal: number;
  installmentTotal: number;
}

export enum UserRole {
  DEVELOPER = 'DEVELOPER',
  ADMIN = 'ADMIN',
  DIRETOR = 'DIRETOR',
  CONSULTANT = 'CONSULTANT'
}

export type CompanyContext = 'italia' | 'portugal';

export interface CustomSlide {
  id: string;
  order: number;
  bgImageUrl?: string;
  company: CompanyContext;
  type: 'custom' | 'fixed_capa' | 'fixed_resumo';
}

export interface User {
  id?: string;
  email: string;
  role: UserRole;
  name: string;
  avatarUrl?: string;
  companies?: CompanyContext[];
}

export interface SavedProposal {
  id: string;
  created_at: string;
  client_name: string;
  consultant_name: string;
  consultant_email: string;
  total_value: number;
  input_data: ProposalInput;
  totals_data: ProposalTotals;
}

export interface ElementStyle {
  top?: string | number;
  left?: string | number;
  width?: string | number;
  height?: string | number;
  backgroundColor?: string;
  borderRadius?: string | number;
  zIndex?: number;
  fontSize?: number;
  color?: string;
  textAlign?: string;
  fontWeight?: string;
  margin?: number;
  padding?: number;
}

export interface SlideElement {
  id: string;
  type: string;
  content?: string;
  style: ElementStyle;
}

export interface SlideConfig {
  id: string;
  name: string;
  background?: string;
  elements: SlideElement[];
}

export interface TemplateConfig {
  slides: SlideConfig[];
}
